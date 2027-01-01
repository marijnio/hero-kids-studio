import path from 'node:path';

export const DOC_CATEGORIES = [
  'rules',
  'sessions',
  'heroes',
  'npcs',
  'creatures',
  'items',
] as const;

export type DocCategory = (typeof DOC_CATEGORIES)[number];

export const ENTITY_CATEGORIES = ['heroes', 'npcs', 'creatures', 'items'] as const;

export type EntityCategory = (typeof ENTITY_CATEGORIES)[number];

export const CATEGORY_DIRS: Record<DocCategory | 'maps' | 'assets', string> = {
  rules: 'rules',
  sessions: 'sessions',
  heroes: path.join('entities', 'heroes'),
  npcs: path.join('entities', 'npcs'),
  creatures: path.join('entities', 'creatures'),
  items: path.join('entities', 'items'),
  maps: 'maps',
  assets: 'assets',
};

export const CATEGORY_LABELS: Record<DocCategory, string> = {
  rules: 'Spelregels',
  sessions: 'Sessies',
  heroes: 'Helden',
  npcs: 'Personages',
  creatures: 'Monsters',
  items: 'Uitrusting',
};

export const CATEGORY_SINGULAR: Record<DocCategory, string> = {
  rules: 'Regel',
  sessions: 'Sessie',
  heroes: 'Held',
  npcs: 'Personage',
  creatures: 'Monster',
  items: 'Voorwerp',
};

export class PathSecurityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PathSecurityError';
  }
}

/**
 * Returns the resolved campaign root directory.
 * Reads process.env.CAMPAIGN_DIR dynamically so tests can isolate storage per run.
 */
export function getCampaignRoot(): string {
  const override = process.env.CAMPAIGN_DIR?.trim();
  if (override) {
    return path.resolve(override);
  }
  return path.resolve(process.cwd(), 'campaign');
}

/**
 * Strictly confines path segments to the campaign root directory.
 * Throws PathSecurityError on null bytes, absolute segments, or traversal escapes.
 */
export function resolveCampaignPath(...segments: string[]): string {
  const root = getCampaignRoot();
  for (const segment of segments) {
    if (typeof segment !== 'string' || segment.length === 0) {
      throw new PathSecurityError('Invalid empty path segment.');
    }
    if (segment.includes('\0')) {
      throw new PathSecurityError('Null byte detected in path segment.');
    }
    if (path.isAbsolute(segment)) {
      throw new PathSecurityError('Absolute path segments are not allowed.');
    }
    // Block Windows-style drive prefixes or backslashes traversal attempts.
    if (/^[a-zA-Z]:/.test(segment)) {
      throw new PathSecurityError('Drive-prefixed paths are not allowed.');
    }
    const normalizedPieces = segment.replace(/\\/g, '/').split('/');
    if (normalizedPieces.includes('..')) {
      throw new PathSecurityError('Path traversal is not allowed.');
    }
  }

  const sanitized = segments.map((s) => s.replace(/\\/g, '/'));
  const resolved = path.resolve(root, ...sanitized);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    throw new PathSecurityError('Resolved path escapes the campaign directory.');
  }
  return resolved;
}

export function isValidCategory(value: string): value is DocCategory {
  return (DOC_CATEGORIES as readonly string[]).includes(value);
}

export function isEntityCategory(value: string): value is EntityCategory {
  return (ENTITY_CATEGORIES as readonly string[]).includes(value);
}

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/\.md$/i, '')
    .replace(/\.ya?ml$/i, '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
  return base || 'untitled';
}

export function isSafeSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}

export function toPosixRelative(fullPath: string): string {
  const root = getCampaignRoot();
  return path.relative(root, fullPath).split(path.sep).join('/');
}

export function getDocFilePath(category: DocCategory, slug: string): string {
  const cleanSlug = slug.replace(/\.md$/i, '');
  if (!isSafeSlug(cleanSlug)) {
    throw new PathSecurityError(`Invalid slug "${slug}".`);
  }
  return resolveCampaignPath(CATEGORY_DIRS[category], `${cleanSlug}.md`);
}

export function getMapFilePath(slug: string): string {
  const cleanSlug = slug.replace(/\.ya?ml$/i, '');
  if (!isSafeSlug(cleanSlug)) {
    throw new PathSecurityError(`Invalid map slug "${slug}".`);
  }
  return resolveCampaignPath(CATEGORY_DIRS.maps, `${cleanSlug}.yaml`);
}

export function getAssetFilePath(...segments: string[]): string {
  const assetsRoot = resolveCampaignPath(CATEGORY_DIRS.assets);
  const target = resolveCampaignPath(CATEGORY_DIRS.assets, ...segments);
  if (target !== assetsRoot && !target.startsWith(assetsRoot + path.sep)) {
    throw new PathSecurityError('Resolved path escapes campaign assets directory.');
  }
  return target;
}
