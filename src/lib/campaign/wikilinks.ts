import type { CampaignDoc, MapDocument } from './types';

export interface WikiLinkMatch {
  raw: string;
  target: string;
  alias?: string;
}

export type ResolvedWikiLink =
  | {
      kind: 'doc';
      slug: string;
      category: CampaignDoc['category'];
      title: string;
      href: string;
    }
  | {
      kind: 'map';
      slug: string;
      title: string;
      href: string;
    };

export const WIKILINK_PREFIX = '/__wikilink__/';

/**
 * Splits markdown into segments preserving fenced code blocks (``` / ~~~)
 * and inline code spans (`...`) so wiki-links inside code are never transformed.
 */
function mapOutsideCode(markdown: string, transform: (chunk: string) => string): string {
  const codePattern = /(```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]+`)/g;
  const parts = markdown.split(codePattern);
  return parts
    .map((part, index) => (index % 2 === 1 ? part : transform(part)))
    .join('');
}

const WIKILINK_REGEX = /\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g;

export function extractWikiLinks(markdown: string): WikiLinkMatch[] {
  const matches: WikiLinkMatch[] = [];
  mapOutsideCode(markdown, (chunk) => {
    chunk.replace(WIKILINK_REGEX, (raw, targetRaw: string, aliasRaw?: string) => {
      const target = targetRaw.trim();
      const alias = aliasRaw?.trim();
      if (target.length > 0) {
        matches.push({ raw, target, alias });
      }
      return raw;
    });
    return chunk;
  });
  return matches;
}

export function transformWikiLinksForMarkdown(markdown: string): string {
  return mapOutsideCode(markdown, (chunk) =>
    chunk.replace(WIKILINK_REGEX, (_raw, targetRaw: string, aliasRaw?: string) => {
      const target = targetRaw.trim();
      const label = (aliasRaw?.trim() || target).replace(/([\[\]])/g, '\\$1');
      if (!target) return _raw;
      return `[${label}](${WIKILINK_PREFIX}${encodeURIComponent(target)})`;
    })
  );
}

export function resolveWikiLink(
  rawTarget: string,
  docs: CampaignDoc[],
  maps: MapDocument[] = []
): ResolvedWikiLink | null {
  const trimmed = rawTarget.trim();
  if (!trimmed) return null;

  const normalized = trimmed.replace(/\\/g, '/').replace(/^\.\//, '');
  const withoutExt = normalized.replace(/\.md$/i, '').replace(/\.ya?ml$/i, '');
  const lower = withoutExt.toLowerCase();
  const baseName = withoutExt.split('/').pop()?.toLowerCase() ?? lower;

  // 1. Exact slug match
  const bySlug = docs.find((d) => d.slug.toLowerCase() === lower);
  if (bySlug) {
    return {
      kind: 'doc',
      slug: bySlug.slug,
      category: bySlug.category,
      title: bySlug.displayTitle,
      href: `/editor/${bySlug.category}/${bySlug.slug}`,
    };
  }

  // 2. Relative path match (with or without .md)
  const byPath = docs.find(
    (d) =>
      d.relativePath.toLowerCase() === normalized.toLowerCase() ||
      d.relativePath.replace(/\.md$/i, '').toLowerCase() === lower
  );
  if (byPath) {
    return {
      kind: 'doc',
      slug: byPath.slug,
      category: byPath.category,
      title: byPath.displayTitle,
      href: `/editor/${byPath.category}/${byPath.slug}`,
    };
  }

  // 3. Basename slug match (e.g. [[entities/creatures/swamp-golem.md]])
  const byBase = docs.find((d) => d.slug.toLowerCase() === baseName);
  if (byBase) {
    return {
      kind: 'doc',
      slug: byBase.slug,
      category: byBase.category,
      title: byBase.displayTitle,
      href: `/editor/${byBase.category}/${byBase.slug}`,
    };
  }

  // 4. Case-insensitive display title match
  const byTitle = docs.find((d) => d.displayTitle.toLowerCase() === trimmed.toLowerCase());
  if (byTitle) {
    return {
      kind: 'doc',
      slug: byTitle.slug,
      category: byTitle.category,
      title: byTitle.displayTitle,
      href: `/editor/${byTitle.category}/${byTitle.slug}`,
    };
  }

  // 5. Map slug or title match
  const byMap = maps.find(
    (m) =>
      m.slug.toLowerCase() === lower ||
      m.slug.toLowerCase() === baseName ||
      m.title.toLowerCase() === trimmed.toLowerCase()
  );
  if (byMap) {
    return {
      kind: 'map',
      slug: byMap.slug,
      title: byMap.title,
      href: `/maps/${byMap.slug}`,
    };
  }

  return null;
}
