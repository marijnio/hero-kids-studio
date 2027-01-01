import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { dump as yamlDump, load as yamlLoad } from 'js-yaml';
import {
  CATEGORY_DIRS,
  DOC_CATEGORIES,
  getDocFilePath,
  getMapFilePath,
  resolveCampaignPath,
  slugify,
  toPosixRelative,
  type DocCategory,
} from './paths';
import { ensureCampaignSeeded } from './seed';
import {
  CampaignConfigSchema,
  MapDocumentSchema,
  getDisplayTitle,
  normalizeFrontmatter,
  stripUndefinedDeep,
  type BacklinkRef,
  type CampaignConfig,
  type CampaignDoc,
  type CampaignIndex,
  type MapArtMode,
  type MapDocument,
  type MapGrid,
  type MapKind,
} from './types';
import { extractWikiLinks, resolveWikiLink } from './wikilinks';

function isNodeErrno(err: unknown, code: string): boolean {
  return Boolean(err && typeof err === 'object' && 'code' in err && err.code === code);
}

async function listFilesByExtension(dirPath: string, exts: string[]): Promise<string[]> {
  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) return [];
    throw err;
  }
  const results: string[] = [];
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const nested = await listFilesByExtension(full, exts);
      results.push(...nested);
    } else if (entry.isFile()) {
      const lower = entry.name.toLowerCase();
      if (exts.some((ext) => lower.endsWith(ext))) {
        results.push(full);
      }
    }
  }
  return results.sort();
}

export async function readConfig(): Promise<CampaignConfig> {
  await ensureCampaignSeeded();
  const configPath = resolveCampaignPath('config.yaml');
  try {
    const raw = await fs.readFile(configPath, 'utf-8');
    const parsed = yamlLoad(raw);
    return CampaignConfigSchema.parse(parsed && typeof parsed === 'object' ? parsed : {});
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) {
      return CampaignConfigSchema.parse({});
    }
    throw err;
  }
}

export async function writeConfig(input: CampaignConfig): Promise<CampaignConfig> {
  await ensureCampaignSeeded();
  const validated = CampaignConfigSchema.parse(input);
  const configPath = resolveCampaignPath('config.yaml');
  const serialized = yamlDump(stripUndefinedDeep(validated), { lineWidth: 100 });
  await fs.writeFile(configPath, serialized, 'utf-8');
  return validated;
}

export async function listMaps(): Promise<MapDocument[]> {
  await ensureCampaignSeeded();
  const mapsDir = resolveCampaignPath(CATEGORY_DIRS.maps);
  const files = await listFilesByExtension(mapsDir, ['.yaml', '.yml']);
  const maps: MapDocument[] = [];
  for (const file of files) {
    const slug = path.basename(file).replace(/\.ya?ml$/i, '');
    try {
      const raw = await fs.readFile(file, 'utf-8');
      const parsed = yamlLoad(raw);
      const data = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
      maps.push(
        MapDocumentSchema.parse({
          ...data,
          slug,
          title: typeof data.title === 'string' && data.title.trim() ? data.title : slug,
        })
      );
    } catch {
      // Skip malformed YAML without crashing the whole studio
    }
  }
  return maps.sort((a, b) => a.title.localeCompare(b.title));
}

export async function readMap(slug: string): Promise<MapDocument | null> {
  await ensureCampaignSeeded();
  const filePath = getMapFilePath(slug);
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    const parsed = yamlLoad(raw);
    const data = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    return MapDocumentSchema.parse({
      ...data,
      slug,
      title: typeof data.title === 'string' && data.title.trim() ? data.title : slug,
    });
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) return null;
    throw err;
  }
}

export interface CreateMapInput {
  title: string;
  image?: string;
  slug?: string;
  kind?: MapKind;
  artMode?: MapArtMode;
  description?: string;
  environment?: string;
  parentMapSlug?: string;
  grid?: Partial<MapGrid>;
}

export async function saveMap(
  slug: string,
  payload: Partial<Omit<MapDocument, 'slug'>> & { title: string }
): Promise<MapDocument> {
  await ensureCampaignSeeded();
  const filePath = getMapFilePath(slug);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const validated = MapDocumentSchema.parse({ ...payload, slug });
  const diskData = {
    title: validated.title,
    kind: validated.kind,
    artMode: validated.artMode,
    description: validated.description,
    environment: validated.environment,
    parentMapSlug: validated.parentMapSlug,
    image: validated.image,
    grid: validated.grid,
    pins: validated.pins,
  };
  await fs.writeFile(filePath, yamlDump(stripUndefinedDeep(diskData), { lineWidth: 100 }), 'utf-8');
  return validated;
}

export async function createMap(input: CreateMapInput): Promise<MapDocument> {
  await ensureCampaignSeeded();
  const baseSlug = slugify(input.slug || input.title);
  let slug = baseSlug;
  let counter = 2;
  while (existsSync(getMapFilePath(slug))) {
    slug = `${baseSlug}-${counter++}`;
  }
  const kind: MapKind = input.kind ?? 'overview';
  const gridInput: Partial<MapGrid> = {
    ...(input.grid ?? {}),
  };
  if (kind === 'battlemap' && gridInput.enabled === undefined) {
    gridInput.enabled = true;
  }
  return saveMap(slug, {
    title: input.title,
    kind,
    artMode: input.artMode ?? 'color',
    description: input.description ?? '',
    environment: input.environment ?? '',
    parentMapSlug: input.parentMapSlug ?? '',
    image: input.image ?? '',
    grid: gridInput as MapGrid,
    pins: [],
  });
}

export async function deleteMap(slug: string): Promise<boolean> {
  await ensureCampaignSeeded();
  const filePath = getMapFilePath(slug);
  try {
    await fs.unlink(filePath);
    return true;
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) return false;
    throw err;
  }
}

async function scanCategoryDocs(category: DocCategory): Promise<CampaignDoc[]> {
  const dirPath = resolveCampaignPath(CATEGORY_DIRS[category]);
  const files = await listFilesByExtension(dirPath, ['.md']);
  const docs: CampaignDoc[] = [];

  for (const file of files) {
    const slug = path.basename(file).replace(/\.md$/i, '');
    const [raw, stat] = await Promise.all([fs.readFile(file, 'utf-8'), fs.stat(file)]);
    const parsed = matter(raw);
    const rawFm =
      parsed.data && typeof parsed.data === 'object'
        ? (parsed.data as Record<string, unknown>)
        : {};
    const fallbackTitle = slug
      .split('-')
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
      .join(' ');
    const frontmatter = normalizeFrontmatter(category, rawFm, fallbackTitle);
    const displayTitle = getDisplayTitle(category, frontmatter, slug);
    const outgoingLinks = extractWikiLinks(parsed.content).map((m) => m.target);

    docs.push({
      slug,
      category,
      relativePath: toPosixRelative(file),
      displayTitle,
      frontmatter,
      content: parsed.content,
      outgoingLinks,
      backlinks: [],
      updatedAt: stat.mtime.toISOString(),
    });
  }

  return docs;
}

function sortCategoryDocs(category: DocCategory, docs: CampaignDoc[]): CampaignDoc[] {
  if (category === 'sessions') {
    return [...docs].sort((a, b) => {
      const numA = Number(a.frontmatter.session_number ?? 0);
      const numB = Number(b.frontmatter.session_number ?? 0);
      if (numA !== numB) return numB - numA;
      return a.displayTitle.localeCompare(b.displayTitle);
    });
  }
  return [...docs].sort((a, b) => a.displayTitle.localeCompare(b.displayTitle));
}

export async function getCampaignIndex(): Promise<CampaignIndex> {
  await ensureCampaignSeeded();
  const [config, maps, ...categoryLists] = await Promise.all([
    readConfig(),
    listMaps(),
    ...DOC_CATEGORIES.map((cat) => scanCategoryDocs(cat)),
  ]);

  const byCategory = {} as Record<DocCategory, CampaignDoc[]>;
  const docs: CampaignDoc[] = [];

  DOC_CATEGORIES.forEach((cat, idx) => {
    const sorted = sortCategoryDocs(cat, categoryLists[idx]);
    byCategory[cat] = sorted;
    docs.push(...sorted);
  });

  // Build bidirectional backlink map
  const docByKey = new Map<string, CampaignDoc>();
  for (const doc of docs) {
    docByKey.set(`${doc.category}/${doc.slug}`, doc);
  }

  const pushBacklink = (targetDoc: CampaignDoc, ref: BacklinkRef) => {
    if (
      ref.sourceCategory === targetDoc.category &&
      ref.sourceSlug === targetDoc.slug
    ) {
      return;
    }
    const exists = targetDoc.backlinks.some(
      (b) =>
        b.sourceCategory === ref.sourceCategory &&
        b.sourceSlug === ref.sourceSlug &&
        b.reason === ref.reason &&
        b.detail === ref.detail
    );
    if (!exists) {
      targetDoc.backlinks.push(ref);
    }
  };

  for (const sourceDoc of docs) {
    // 1. Markdown [[wiki-links]]
    for (const rawTarget of sourceDoc.outgoingLinks) {
      const resolved = resolveWikiLink(rawTarget, docs, maps);
      if (resolved?.kind === 'doc') {
        const target = docByKey.get(`${resolved.category}/${resolved.slug}`);
        if (target) {
          pushBacklink(target, {
            sourceCategory: sourceDoc.category,
            sourceSlug: sourceDoc.slug,
            sourceTitle: sourceDoc.displayTitle,
            reason: 'wikilink',
          });
        }
      }
    }

    // 2. Session featured_entities
    if (sourceDoc.category === 'sessions' && Array.isArray(sourceDoc.frontmatter.featured_entities)) {
      for (const slugOrName of sourceDoc.frontmatter.featured_entities) {
        if (typeof slugOrName !== 'string') continue;
        const resolved = resolveWikiLink(slugOrName, docs, maps);
        if (resolved?.kind === 'doc') {
          const target = docByKey.get(`${resolved.category}/${resolved.slug}`);
          if (target) {
            pushBacklink(target, {
              sourceCategory: sourceDoc.category,
              sourceSlug: sourceDoc.slug,
              sourceTitle: sourceDoc.displayTitle,
              reason: 'featured_entity',
            });
          }
        }
      }
    }
  }

  // 3. Map pin links
  for (const map of maps) {
    for (const pin of map.pins) {
      if (!pin.linkedEntitySlug) continue;
      const resolved = resolveWikiLink(pin.linkedEntitySlug, docs, maps);
      if (resolved?.kind === 'doc') {
        const target = docByKey.get(`${resolved.category}/${resolved.slug}`);
        if (target) {
          pushBacklink(target, {
            sourceCategory: 'maps',
            sourceSlug: map.slug,
            sourceTitle: map.title,
            reason: 'map_pin',
            detail: `Pin #${pin.number}: ${pin.label}`,
          });
        }
      }
    }
  }

  const tagSet = new Set<string>();
  for (const doc of docs) {
    const tags = doc.frontmatter.tags;
    if (Array.isArray(tags)) {
      for (const tag of tags) {
        if (typeof tag === 'string' && tag.trim()) {
          tagSet.add(tag.trim());
        }
      }
    }
  }

  return {
    config,
    docs,
    byCategory,
    maps,
    allTags: Array.from(tagSet).sort((a, b) => a.localeCompare(b)),
  };
}

export async function readDoc(
  category: DocCategory,
  slug: string
): Promise<CampaignDoc | null> {
  const index = await getCampaignIndex();
  const cleanSlug = slug.replace(/\.md$/i, '');
  return (
    index.byCategory[category].find((d) => d.slug === cleanSlug) ?? null
  );
}

export async function saveDoc(
  category: DocCategory,
  slug: string,
  frontmatterInput: Record<string, unknown>,
  content: string
): Promise<CampaignDoc> {
  await ensureCampaignSeeded();
  const cleanSlug = slug.replace(/\.md$/i, '');
  const filePath = getDocFilePath(category, cleanSlug);
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const fallbackTitle = cleanSlug
    .split('-')
    .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : p))
    .join(' ');
  const normalized = normalizeFrontmatter(category, frontmatterInput, fallbackTitle);
  const cleanData = stripUndefinedDeep(normalized);
  const serialized = matter.stringify(content.endsWith('\n') ? content : `${content}\n`, cleanData);
  await fs.writeFile(filePath, serialized, 'utf-8');
  const updated = await readDoc(category, cleanSlug);
  if (!updated) {
    throw new Error(`Failed to reload saved document ${category}/${cleanSlug}`);
  }
  return updated;
}

export async function createDoc(
  category: DocCategory,
  title: string,
  frontmatterInput: Record<string, unknown>,
  content: string,
  preferredSlug?: string
): Promise<CampaignDoc> {
  await ensureCampaignSeeded();
  const baseSlug = slugify(preferredSlug || title);
  let slug = baseSlug;
  let counter = 2;
  while (existsSync(getDocFilePath(category, slug))) {
    slug = `${baseSlug}-${counter++}`;
  }
  return saveDoc(category, slug, frontmatterInput, content);
}

export async function appendToDoc(
  category: DocCategory,
  slug: string,
  markdownToAppend: string
): Promise<CampaignDoc | null> {
  const existing = await readDoc(category, slug);
  if (!existing) return null;
  const trimmedExisting = existing.content.trimEnd();
  const trimmedAddition = markdownToAppend.trim();
  const combined = trimmedExisting
    ? `${trimmedExisting}\n\n${trimmedAddition}\n`
    : `${trimmedAddition}\n`;
  return saveDoc(category, existing.slug, existing.frontmatter, combined);
}

export async function deleteDoc(category: DocCategory, slug: string): Promise<boolean> {
  await ensureCampaignSeeded();
  const filePath = getDocFilePath(category, slug);
  try {
    await fs.unlink(filePath);
    return true;
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) return false;
    throw err;
  }
}
