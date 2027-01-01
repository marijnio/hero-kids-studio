import path from 'node:path';

export const WORLDS_DIR = 'worlds';
export const STUDIO_CONFIG_FILE = 'studio.yaml';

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

export function toPosixRelative(fullPath: string, worldId?: string): string {
  const root = worldId ? getWorldRoot(worldId) : getCampaignRoot();
  return path.relative(root, fullPath).split(path.sep).join('/');
}

export function getWorldsRoot(): string {
  return resolveCampaignPath(WORLDS_DIR);
}

export function getStudioConfigPath(): string {
  return resolveCampaignPath(STUDIO_CONFIG_FILE);
}

/**
 * Returns the resolved directory for a specific world inside <CAMPAIGN_DIR>/worlds/<worldId>.
 * Throws PathSecurityError on invalid slugs or traversal attempts.
 */
export function getWorldRoot(worldId: string): string {
  if (!worldId || !isSafeSlug(worldId)) {
    throw new PathSecurityError(`Invalid world id "${worldId}".`);
  }
  const worldsRoot = getWorldsRoot();
  const resolved = path.resolve(worldsRoot, worldId);
  if (resolved === worldsRoot || !resolved.startsWith(worldsRoot + path.sep)) {
    throw new PathSecurityError('Resolved world path escapes the worlds directory.');
  }
  return resolved;
}

/**
 * Strictly confines path segments to the given world's root directory.
 * Throws PathSecurityError on null bytes, absolute segments, or traversal escapes.
 */
export function resolveWorldPath(worldId: string, ...segments: string[]): string {
  const root = getWorldRoot(worldId);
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
    throw new PathSecurityError('Resolved path escapes the world directory.');
  }
  return resolved;
}

export function getWorldDocFilePath(
  worldId: string,
  category: DocCategory,
  slug: string
): string {
  const cleanSlug = slug.replace(/\.md$/i, '');
  if (!isSafeSlug(cleanSlug)) {
    throw new PathSecurityError(`Invalid slug "${slug}".`);
  }
  return resolveWorldPath(worldId, CATEGORY_DIRS[category], `${cleanSlug}.md`);
}

export function getWorldMapFilePath(worldId: string, slug: string): string {
  const cleanSlug = slug.replace(/\.ya?ml$/i, '');
  if (!isSafeSlug(cleanSlug)) {
    throw new PathSecurityError(`Invalid map slug "${slug}".`);
  }
  return resolveWorldPath(worldId, CATEGORY_DIRS.maps, `${cleanSlug}.yaml`);
}

export function getWorldAssetFilePath(worldId: string, ...segments: string[]): string {
  const assetsRoot = resolveWorldPath(worldId, CATEGORY_DIRS.assets);
  const target = resolveWorldPath(worldId, CATEGORY_DIRS.assets, ...segments);
  if (target !== assetsRoot && !target.startsWith(assetsRoot + path.sep)) {
    throw new PathSecurityError('Resolved path escapes world assets directory.');
  }
  return target;
}

/**
 * Rewrites portable /api/assets/<file> URLs (or URLs scoped to another world)
 * to /api/worlds/<worldId>/assets/<file> for cache-safe, multi-tab-safe rendering.
 */
export function toWorldAssetUrl(url: string, worldId: string): string {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  if (trimmed.startsWith('/api/assets/')) {
    return `/api/worlds/${encodeURIComponent(worldId)}/assets/${trimmed.slice('/api/assets/'.length)}`;
  }
  const scopedMatch = trimmed.match(/^\/api\/worlds\/[^/]+\/assets\/(.+)$/);
  if (scopedMatch) {
    return `/api/worlds/${encodeURIComponent(worldId)}/assets/${scopedMatch[1]}`;
  }
  return trimmed;
}

/**
 * Normalizes any world-scoped asset URL back to portable /api/assets/<file>
 * before writing Markdown or YAML to disk (stripping cache-busting query strings).
 */
export function normalizeAssetUrlForDisk(url: string): string {
  if (!url || typeof url !== 'string') return url;
  const trimmed = url.trim();
  if (!trimmed) return trimmed;

  const scopedMatch = trimmed.match(/^\/api\/worlds\/[^/]+\/assets\/([^?#]+)(?:[?#].*)?$/);
  if (scopedMatch) {
    return `/api/assets/${scopedMatch[1]}`;
  }
  const localMatch = trimmed.match(/^\/api\/assets\/([^?#]+)(?:[?#].*)?$/);
  if (localMatch) {
    return `/api/assets/${localMatch[1]}`;
  }
  return trimmed;
}

/**
 * Extracts a validated relative asset path from a local /api/assets/ or
 * /api/worlds/<id>/assets/ URL, or returns null for external/empty URLs.
 */
export function extractLocalAssetFilename(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  const match =
    trimmed.match(/^\/api\/worlds\/[^/]+\/assets\/([^?#]+)/) ||
    trimmed.match(/^\/api\/assets\/([^?#]+)/);
  if (!match) return null;

  const rawRel = decodeURIComponent(match[1]).replace(/\\/g, '/').replace(/^\/+/, '');
  if (!rawRel || rawRel.includes('\0')) return null;
  const parts = rawRel.split('/').filter(Boolean);
  if (parts.length === 0 || parts.some((p) => p === '..' || p === '.')) {
    return null;
  }
  return parts.join('/');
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
