import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { dump as yamlDump, load as yamlLoad } from 'js-yaml';
import {
  CATEGORY_DIRS,
  DOC_CATEGORIES,
  extractLocalAssetFilename,
  getStudioConfigPath,
  getWorldAssetFilePath,
  getWorldRoot,
  getWorldsRoot,
  isSafeSlug,
  resolveWorldPath,
  slugify,
  type DocCategory,
} from './paths';
import {
  ensureStudioInitialized,
  resetWorldFromTemplate,
  seedWorldFromTemplate,
} from './seed';
import {
  CampaignConfigSchema,
  StudioConfigSchema,
  WorldTemplateIdSchema,
  type CampaignConfig,
  type StudioConfig,
  type WorldAccent,
  type WorldCounts,
  type WorldKind,
  type WorldSummary,
  type WorldTemplateId,
} from './types';

export const WORLD_COOKIE_NAME = 'hks_world';
export const WORLD_HEADER_NAME = 'x-studio-world';

function isNodeErrno(err: unknown, code: string): boolean {
  return Boolean(err && typeof err === 'object' && 'code' in err && err.code === code);
}

export async function readStudioConfig(): Promise<StudioConfig> {
  await ensureStudioInitialized();
  const studioPath = getStudioConfigPath();
  try {
    const raw = await fs.readFile(studioPath, 'utf-8');
    const parsed = yamlLoad(raw);
    return StudioConfigSchema.parse(parsed && typeof parsed === 'object' ? parsed : {});
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) {
      return StudioConfigSchema.parse({});
    }
    throw err;
  }
}

export async function writeStudioConfig(input: StudioConfig): Promise<StudioConfig> {
  await ensureStudioInitialized();
  const validated = StudioConfigSchema.parse(input);
  const studioPath = getStudioConfigPath();
  await fs.mkdir(path.dirname(studioPath), { recursive: true });
  await fs.writeFile(studioPath, yamlDump(validated, { lineWidth: 100 }), 'utf-8');
  return validated;
}

export async function listWorldIds(): Promise<string[]> {
  await ensureStudioInitialized();
  const worldsRoot = getWorldsRoot();
  try {
    const entries = await fs.readdir(worldsRoot, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isDirectory() && isSafeSlug(entry.name))
      .map((entry) => entry.name)
      .sort();
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) return [];
    throw err;
  }
}

export async function worldExists(worldId: string): Promise<boolean> {
  if (!worldId || !isSafeSlug(worldId)) return false;
  await ensureStudioInitialized();
  try {
    const stat = await fs.stat(getWorldRoot(worldId));
    return stat.isDirectory();
  } catch {
    return false;
  }
}

export async function resolveWorldId(preferred?: string | null): Promise<string> {
  await ensureStudioInitialized();
  if (preferred && isSafeSlug(preferred)) {
    try {
      const stat = await fs.stat(getWorldRoot(preferred));
      if (stat.isDirectory()) return preferred;
    } catch {
      // fall through
    }
  }
  const ids = await listWorldIds();
  if (ids.length === 0) {
    throw new Error('Geen werelden gevonden in de campagnemap.');
  }
  const studioCfg = await readStudioConfig();
  if (studioCfg.default_world && ids.includes(studioCfg.default_world)) {
    return studioCfg.default_world;
  }
  return ids[0];
}

export function parseCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx === -1) continue;
    const key = pair.slice(0, eqIdx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(pair.slice(eqIdx + 1).trim());
      } catch {
        return pair.slice(eqIdx + 1).trim();
      }
    }
  }
  return null;
}

export async function resolveRequestWorldId(request: Request): Promise<string> {
  let queryWorld: string | null = null;
  try {
    const url = new URL(request.url);
    queryWorld = url.searchParams.get('world');
  } catch {
    queryWorld = null;
  }
  if (queryWorld && (await worldExists(queryWorld))) {
    return queryWorld;
  }

  const headerWorld = request.headers.get(WORLD_HEADER_NAME)?.trim() || null;
  if (headerWorld && (await worldExists(headerWorld))) {
    return headerWorld;
  }

  const cookieWorld = parseCookieValue(request.headers.get('cookie'), WORLD_COOKIE_NAME);
  if (cookieWorld && (await worldExists(cookieWorld))) {
    return cookieWorld;
  }

  return resolveWorldId(null);
}

async function countFilesWithExtensions(dirPath: string, exts: string[]): Promise<number> {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    let count = 0;
    for (const entry of entries) {
      if (entry.isFile()) {
        const lower = entry.name.toLowerCase();
        if (exts.some((ext) => lower.endsWith(ext))) count++;
      }
    }
    return count;
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) return 0;
    throw err;
  }
}

async function readWorldConfigRaw(worldId: string): Promise<{ config: CampaignConfig; updatedAt: string }> {
  const configPath = resolveWorldPath(worldId, 'config.yaml');
  let updatedAt = new Date().toISOString();
  try {
    const [raw, stat] = await Promise.all([
      fs.readFile(configPath, 'utf-8'),
      fs.stat(configPath),
    ]);
    updatedAt = stat.mtime.toISOString();
    const parsed = yamlLoad(raw);
    return {
      config: CampaignConfigSchema.parse(parsed && typeof parsed === 'object' ? parsed : {}),
      updatedAt,
    };
  } catch (err) {
    if (isNodeErrno(err, 'ENOENT')) {
      try {
        const stat = await fs.stat(getWorldRoot(worldId));
        updatedAt = stat.mtime.toISOString();
      } catch {
        // ignore
      }
      return {
        config: CampaignConfigSchema.parse({ campaign_title: worldId }),
        updatedAt,
      };
    }
    throw err;
  }
}

export async function getWorldSummary(worldId: string, defaultWorldId?: string): Promise<WorldSummary> {
  const [studioCfg, { config, updatedAt }, countsArr] = await Promise.all([
    defaultWorldId !== undefined ? Promise.resolve({ default_world: defaultWorldId }) : readStudioConfig(),
    readWorldConfigRaw(worldId),
    Promise.all([
      ...DOC_CATEGORIES.map((cat) =>
        countFilesWithExtensions(resolveWorldPath(worldId, CATEGORY_DIRS[cat]), ['.md'])
      ),
      countFilesWithExtensions(resolveWorldPath(worldId, CATEGORY_DIRS.maps), ['.yaml', '.yml']),
    ]),
  ]);

  const counts: WorldCounts = {
    rules: countsArr[0],
    sessions: countsArr[1],
    heroes: countsArr[2],
    npcs: countsArr[3],
    creatures: countsArr[4],
    items: countsArr[5],
    maps: countsArr[6],
  };

  return {
    id: worldId,
    title: config.campaign_title,
    description: config.description,
    kind: config.kind,
    accent: config.accent,
    seedTemplate: config.seed_template,
    isDefault: studioCfg.default_world === worldId,
    counts,
    updatedAt,
  };
}

const KIND_ORDER: Record<WorldKind, number> = {
  campaign: 0,
  tutorial: 1,
  sandbox: 2,
};

export async function listWorlds(): Promise<WorldSummary[]> {
  await ensureStudioInitialized();
  const [ids, studioCfg] = await Promise.all([listWorldIds(), readStudioConfig()]);
  const summaries = await Promise.all(
    ids.map((id) => getWorldSummary(id, studioCfg.default_world))
  );
  return summaries.sort((a, b) => {
    if (a.isDefault !== b.isDefault) return a.isDefault ? -1 : 1;
    if (KIND_ORDER[a.kind] !== KIND_ORDER[b.kind]) {
      return KIND_ORDER[a.kind] - KIND_ORDER[b.kind];
    }
    return a.title.localeCompare(b.title);
  });
}

export interface CreateWorldInput {
  mode: WorldTemplateId | 'clone';
  title: string;
  slug?: string;
  description?: string;
  kind?: WorldKind;
  accent?: WorldAccent;
  art_style_prompt?: string;
  sourceWorldId?: string;
}

export async function createWorld(input: CreateWorldInput): Promise<WorldSummary> {
  await ensureStudioInitialized();
  const baseSlug = slugify(input.slug || input.title);
  let worldId = baseSlug;
  let counter = 2;
  while (existsSync(getWorldRoot(worldId))) {
    worldId = `${baseSlug}-${counter++}`;
  }

  if (input.mode === 'clone') {
    const sourceId = input.sourceWorldId?.trim() || '';
    if (!sourceId || !(await worldExists(sourceId))) {
      throw new Error('Bronwereld voor dupliceren niet gevonden.');
    }
    await fs.cp(getWorldRoot(sourceId), getWorldRoot(worldId), { recursive: true });
    const { config: sourceConfig } = await readWorldConfigRaw(sourceId);
    const updated = CampaignConfigSchema.parse({
      ...sourceConfig,
      campaign_title: input.title.trim() || `${sourceConfig.campaign_title} (Kopie)`,
      description:
        input.description !== undefined ? input.description.trim() : sourceConfig.description,
      kind: input.kind ?? 'campaign',
      accent: input.accent ?? sourceConfig.accent,
      art_style_prompt:
        input.art_style_prompt?.trim() || sourceConfig.art_style_prompt,
      seed_template: input.kind === 'sandbox' ? sourceConfig.seed_template : '',
      tutorial_completed_steps: [],
    });
    await fs.writeFile(
      resolveWorldPath(worldId, 'config.yaml'),
      yamlDump(updated, { lineWidth: 100 }),
      'utf-8'
    );
  } else {
    const overrides: Partial<CampaignConfig> = {
      campaign_title: input.title.trim(),
    };
    if (input.description !== undefined) overrides.description = input.description.trim();
    if (input.kind) overrides.kind = input.kind;
    if (input.accent) overrides.accent = input.accent;
    if (input.art_style_prompt?.trim()) {
      overrides.art_style_prompt = input.art_style_prompt.trim();
    }
    await seedWorldFromTemplate(worldId, input.mode, overrides);
  }

  return getWorldSummary(worldId);
}

export async function updateWorldMeta(
  worldId: string,
  patch: {
    title?: string;
    description?: string;
    kind?: WorldKind;
    accent?: WorldAccent;
    setAsDefault?: boolean;
  }
): Promise<WorldSummary> {
  if (!(await worldExists(worldId))) {
    throw new Error('Wereld niet gevonden.');
  }
  const { config } = await readWorldConfigRaw(worldId);
  const updated = CampaignConfigSchema.parse({
    ...config,
    ...(patch.title !== undefined && patch.title.trim()
      ? { campaign_title: patch.title.trim() }
      : {}),
    ...(patch.description !== undefined ? { description: patch.description.trim() } : {}),
    ...(patch.kind !== undefined ? { kind: patch.kind } : {}),
    ...(patch.accent !== undefined ? { accent: patch.accent } : {}),
  });
  await fs.writeFile(
    resolveWorldPath(worldId, 'config.yaml'),
    yamlDump(updated, { lineWidth: 100 }),
    'utf-8'
  );

  if (patch.setAsDefault) {
    const studioCfg = await readStudioConfig();
    await writeStudioConfig({ ...studioCfg, default_world: worldId });
  }

  return getWorldSummary(worldId);
}

export async function deleteWorld(
  worldId: string
): Promise<{ deleted: true; fallbackWorldId: string }> {
  if (!(await worldExists(worldId))) {
    throw new Error('Wereld niet gevonden.');
  }
  const ids = await listWorldIds();
  if (ids.length <= 1) {
    throw new Error('Je kunt de laatst overgebleven wereld niet verwijderen.');
  }

  await fs.rm(getWorldRoot(worldId), { recursive: true, force: true });

  const remaining = ids.filter((id) => id !== worldId);
  const studioCfg = await readStudioConfig();
  const fallbackWorldId =
    studioCfg.default_world && remaining.includes(studioCfg.default_world)
      ? studioCfg.default_world
      : remaining[0];

  if (studioCfg.default_world === worldId) {
    await writeStudioConfig({ ...studioCfg, default_world: fallbackWorldId });
  }

  return { deleted: true, fallbackWorldId };
}

export function resolveResetTemplate(config: CampaignConfig): WorldTemplateId | null {
  const parsed = WorldTemplateIdSchema.safeParse(config.seed_template);
  if (parsed.success) return parsed.data;
  if (config.kind === 'tutorial') return 'tutorial-kelder-vol-ratten';
  if (config.kind === 'sandbox') return 'sandbox';
  return null;
}

export async function resetWorld(worldId: string): Promise<WorldSummary> {
  if (!(await worldExists(worldId))) {
    throw new Error('Wereld niet gevonden.');
  }
  const { config } = await readWorldConfigRaw(worldId);
  const templateId = resolveResetTemplate(config);
  if (!templateId) {
    throw new Error('Alleen tutorial-, zandbak- of sjabloonwerelden kunnen worden gereset.');
  }
  await resetWorldFromTemplate(worldId, templateId);
  return getWorldSummary(worldId);
}

async function copyLocalAssetBetweenWorlds(
  sourceWorldId: string,
  targetWorldId: string,
  imageUrl: string
): Promise<{ diskUrl: string; copiedFilename: string | null }> {
  const relPath = extractLocalAssetFilename(imageUrl);
  if (!relPath) {
    return { diskUrl: imageUrl, copiedFilename: null };
  }

  const sourceAssetPath = getWorldAssetFilePath(sourceWorldId, ...relPath.split('/'));
  if (!existsSync(sourceAssetPath)) {
    return { diskUrl: `/api/assets/${relPath}`, copiedFilename: null };
  }

  const sourceBuf = await fs.readFile(sourceAssetPath);
  const ext = path.extname(relPath);
  const dirPart = path.posix.dirname(relPath);
  const baseName = path.posix.basename(relPath, ext);

  let candidateRel = relPath;
  let counter = 2;
  while (true) {
    const destPath = getWorldAssetFilePath(targetWorldId, ...candidateRel.split('/'));
    if (!existsSync(destPath)) {
      await fs.mkdir(path.dirname(destPath), { recursive: true });
      await fs.writeFile(destPath, sourceBuf);
      return {
        diskUrl: `/api/assets/${candidateRel}`,
        copiedFilename: candidateRel,
      };
    }
    const existingBuf = await fs.readFile(destPath);
    if (Buffer.compare(sourceBuf, existingBuf) === 0) {
      return {
        diskUrl: `/api/assets/${candidateRel}`,
        copiedFilename: null,
      };
    }
    const nextBase = `${baseName}-${counter++}${ext}`;
    candidateRel = dirPart === '.' ? nextBase : `${dirPart}/${nextBase}`;
  }
}

export interface CopyItemResult {
  itemType: 'doc' | 'map';
  category?: DocCategory;
  slug: string;
  title: string;
  targetWorldId: string;
  copiedChildMapSlugs: string[];
  copiedAssets: string[];
}

export async function copyItemToWorld(params: {
  sourceWorldId: string;
  targetWorldId: string;
  itemType: 'doc' | 'map';
  category?: DocCategory;
  slug: string;
  includeChildMaps?: boolean;
}): Promise<CopyItemResult> {
  const { sourceWorldId, targetWorldId, itemType, category, slug, includeChildMaps = true } = params;

  if (sourceWorldId === targetWorldId) {
    throw new Error('Bron- en doelwereld mogen niet hetzelfde zijn.');
  }
  if (!(await worldExists(sourceWorldId))) {
    throw new Error('Bronwereld niet gevonden.');
  }
  if (!(await worldExists(targetWorldId))) {
    throw new Error('Doelwereld niet gevonden.');
  }

  // Dynamic import to avoid any circular import ordering issues with store.ts
  const store = await import('./store');
  const copiedAssets: string[] = [];

  if (itemType === 'doc') {
    if (!category) throw new Error('Categorie ontbreekt voor het kopiëren van een bestand.');
    const sourceDoc = await store.readDoc(category, slug, sourceWorldId);
    if (!sourceDoc) throw new Error('Bronbestand niet gevonden.');

    const nextFm: Record<string, unknown> = { ...sourceDoc.frontmatter };
    if (typeof nextFm.image === 'string' && nextFm.image.trim()) {
      const assetRes = await copyLocalAssetBetweenWorlds(
        sourceWorldId,
        targetWorldId,
        nextFm.image
      );
      nextFm.image = assetRes.diskUrl;
      if (assetRes.copiedFilename) copiedAssets.push(assetRes.copiedFilename);
    }

    const created = await store.createDoc(
      category,
      sourceDoc.displayTitle,
      nextFm,
      sourceDoc.content,
      sourceDoc.slug,
      targetWorldId
    );
    return {
      itemType: 'doc',
      category,
      slug: created.slug,
      title: created.displayTitle,
      targetWorldId,
      copiedChildMapSlugs: [],
      copiedAssets,
    };
  }

  // Map copy (optionally with child battlemaps and remapped parent/pin links)
  const sourceMap = await store.readMap(slug, sourceWorldId);
  if (!sourceMap) throw new Error('Bronplattegrond niet gevonden.');

  const allSourceMaps = await store.listMaps(sourceWorldId);
  const childMaps = includeChildMaps
    ? allSourceMaps.filter((m) => m.parentMapSlug === sourceMap.slug)
    : [];

  // Copy main map asset and create shell map first to reserve its final slug
  const mainAsset = await copyLocalAssetBetweenWorlds(
    sourceWorldId,
    targetWorldId,
    sourceMap.image
  );
  if (mainAsset.copiedFilename) copiedAssets.push(mainAsset.copiedFilename);

  const createdMain = await store.createMap(
    {
      title: sourceMap.title,
      slug: sourceMap.slug,
      kind: sourceMap.kind,
      artMode: sourceMap.artMode,
      description: sourceMap.description,
      environment: sourceMap.environment,
      parentMapSlug: sourceMap.parentMapSlug,
      image: mainAsset.diskUrl,
      grid: sourceMap.grid,
    },
    targetWorldId
  );

  const slugRemap = new Map<string, string>();
  slugRemap.set(sourceMap.slug, createdMain.slug);
  const copiedChildMapSlugs: string[] = [];

  for (const child of childMaps) {
    const childAsset = await copyLocalAssetBetweenWorlds(
      sourceWorldId,
      targetWorldId,
      child.image
    );
    if (childAsset.copiedFilename) copiedAssets.push(childAsset.copiedFilename);

    const createdChild = await store.createMap(
      {
        title: child.title,
        slug: child.slug,
        kind: child.kind,
        artMode: child.artMode,
        description: child.description,
        environment: child.environment,
        parentMapSlug: createdMain.slug,
        image: childAsset.diskUrl,
        grid: child.grid,
      },
      targetWorldId
    );
    slugRemap.set(child.slug, createdChild.slug);
    copiedChildMapSlugs.push(createdChild.slug);

    // Save pins on child map (remapping any linkedMapSlug pointing to copied maps)
    const remappedChildPins = child.pins.map((pin) => ({
      ...pin,
      linkedMapSlug: pin.linkedMapSlug ? (slugRemap.get(pin.linkedMapSlug) ?? pin.linkedMapSlug) : '',
    }));
    await store.saveMap(
      createdChild.slug,
      {
        ...createdChild,
        image: childAsset.diskUrl,
        pins: remappedChildPins,
      },
      targetWorldId
    );
  }

  // Remap pins on the main map as well (now that all child slugs are known)
  const remappedMainPins = sourceMap.pins.map((pin) => ({
    ...pin,
    linkedMapSlug: pin.linkedMapSlug ? (slugRemap.get(pin.linkedMapSlug) ?? pin.linkedMapSlug) : '',
  }));
  await store.saveMap(
    createdMain.slug,
    {
      ...createdMain,
      image: mainAsset.diskUrl,
      pins: remappedMainPins,
    },
    targetWorldId
  );

  // Also fix any cross-links between child maps
  for (const child of childMaps) {
    const newChildSlug = slugRemap.get(child.slug);
    if (!newChildSlug) continue;
    const savedChild = await store.readMap(newChildSlug, targetWorldId);
    if (!savedChild) continue;
    const updatedPins = savedChild.pins.map((pin) => ({
      ...pin,
      linkedMapSlug: pin.linkedMapSlug ? (slugRemap.get(pin.linkedMapSlug) ?? pin.linkedMapSlug) : '',
    }));
    await store.saveMap(
      newChildSlug,
      {
        ...savedChild,
        pins: updatedPins,
      },
      targetWorldId
    );
  }

  return {
    itemType: 'map',
    slug: createdMain.slug,
    title: createdMain.title,
    targetWorldId,
    copiedChildMapSlugs,
    copiedAssets,
  };
}
