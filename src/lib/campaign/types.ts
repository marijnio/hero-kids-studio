import { z } from 'zod';
import type { DocCategory } from './paths';

const stringArraySchema = z
  .preprocess((val) => {
    if (Array.isArray(val)) return val.map((item) => String(item).trim()).filter(Boolean);
    if (typeof val === 'string') {
      return val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  }, z.array(z.string()))
  .default([]);

const nonNegativeInt = (fallback: number) =>
  z.preprocess((val) => {
    const n = typeof val === 'string' ? Number(val) : val;
    if (typeof n === 'number' && Number.isFinite(n)) {
      return Math.max(0, Math.round(n));
    }
    return fallback;
  }, z.number().int().min(0));

const clampedBool = (fallback: boolean) =>
  z.preprocess((val) => {
    if (typeof val === 'boolean') return val;
    if (val === 'true') return true;
    if (val === 'false') return false;
    return fallback;
  }, z.boolean());

export const CampaignConfigSchema = z.object({
  campaign_title: z.string().min(1).default('Hero Kids Campaign'),
  art_style_prompt: z
    .string()
    .default(
      'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp linework'
    ),
  active_heroes: stringArraySchema,
});

export type CampaignConfig = z.infer<typeof CampaignConfigSchema>;

export const HeroCreatureFrontmatterSchema = z.object({
  name: z.string().default('Unnamed'),
  type: z.enum(['hero', 'creature']).default('creature'),
  melee: nonNegativeInt(1),
  ranged: nonNegativeInt(0),
  magic: nonNegativeInt(0),
  armor: nonNegativeInt(1),
  health: nonNegativeInt(2),
  special_move: z.string().default(''),
  has_3d_mini: clampedBool(false),
  image: z.string().default(''),
  tags: stringArraySchema,
});

export type HeroCreatureFrontmatter = z.infer<typeof HeroCreatureFrontmatterSchema>;

export const ItemFrontmatterSchema = z.object({
  name: z.string().default('Unnamed Item'),
  type: z.literal('item').default('item'),
  effect: z.string().default(''),
  uses: z.string().default('1 use'),
  image: z.string().default(''),
  tags: stringArraySchema,
});

export type ItemFrontmatter = z.infer<typeof ItemFrontmatterSchema>;

export const NpcFrontmatterSchema = z.object({
  name: z.string().default('Unnamed NPC'),
  type: z.literal('npc').default('npc'),
  role: z.string().default('Villager'),
  attitude: z.string().default('Friendly'),
  has_3d_mini: clampedBool(false),
  image: z.string().default(''),
  tags: stringArraySchema,
});

export type NpcFrontmatter = z.infer<typeof NpcFrontmatterSchema>;

export const SessionFrontmatterSchema = z.object({
  title: z.string().default('Untitled Session'),
  session_number: nonNegativeInt(1),
  date: z.string().default(''),
  status: z.enum(['planned', 'played']).default('planned'),
  featured_entities: stringArraySchema,
  tags: stringArraySchema,
});

export type SessionFrontmatter = z.infer<typeof SessionFrontmatterSchema>;

export const RuleFrontmatterSchema = z.object({
  title: z.string().default('Untitled Rule'),
  category: z.enum(['core', 'house-rule']).default('house-rule'),
  tags: stringArraySchema,
});

export type RuleFrontmatter = z.infer<typeof RuleFrontmatterSchema>;

export const MapPinSchema = z.object({
  id: z.string().min(1),
  number: nonNegativeInt(1),
  xPercent: z.number().min(0).max(100),
  yPercent: z.number().min(0).max(100),
  label: z.string().default('New Pin'),
  notes: z.string().default(''),
  linkedEntitySlug: z.string().default(''),
});

export type MapPin = z.infer<typeof MapPinSchema>;

export const MapDocumentSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1).default('Untitled Map'),
  image: z.string().default(''),
  pins: z.array(MapPinSchema).default([]),
});

export type MapDocument = z.infer<typeof MapDocumentSchema>;

export type AnyFrontmatter =
  | HeroCreatureFrontmatter
  | ItemFrontmatter
  | NpcFrontmatter
  | SessionFrontmatter
  | RuleFrontmatter;

export interface BacklinkRef {
  sourceCategory: DocCategory | 'maps';
  sourceSlug: string;
  sourceTitle: string;
  reason: 'wikilink' | 'featured_entity' | 'map_pin';
  detail?: string;
}

export interface CampaignDoc {
  slug: string;
  category: DocCategory;
  relativePath: string;
  displayTitle: string;
  frontmatter: Record<string, unknown>;
  content: string;
  outgoingLinks: string[];
  backlinks: BacklinkRef[];
  updatedAt: string;
}

export interface CampaignIndex {
  config: CampaignConfig;
  docs: CampaignDoc[];
  byCategory: Record<DocCategory, CampaignDoc[]>;
  maps: MapDocument[];
  allTags: string[];
}

export interface AiStatus {
  provider: 'openai' | 'gemini' | null;
  textConfigured: boolean;
  imageConfigured: boolean;
  textModel: string | null;
  imageModel: string | null;
}

export function normalizeFrontmatter(
  category: DocCategory,
  raw: Record<string, unknown>,
  fallbackTitle: string
): Record<string, unknown> {
  switch (category) {
    case 'heroes':
      return HeroCreatureFrontmatterSchema.parse({
        ...raw,
        name: raw.name ?? raw.title ?? fallbackTitle,
        type: 'hero',
      });
    case 'creatures':
      return HeroCreatureFrontmatterSchema.parse({
        ...raw,
        name: raw.name ?? raw.title ?? fallbackTitle,
        type: 'creature',
      });
    case 'items':
      return ItemFrontmatterSchema.parse({
        ...raw,
        name: raw.name ?? raw.title ?? fallbackTitle,
        type: 'item',
      });
    case 'npcs':
      return NpcFrontmatterSchema.parse({
        ...raw,
        name: raw.name ?? raw.title ?? fallbackTitle,
        type: 'npc',
      });
    case 'sessions':
      return SessionFrontmatterSchema.parse({
        ...raw,
        title: raw.title ?? raw.name ?? fallbackTitle,
      });
    case 'rules':
      return RuleFrontmatterSchema.parse({
        ...raw,
        title: raw.title ?? raw.name ?? fallbackTitle,
      });
  }
}

export function getDisplayTitle(
  category: DocCategory,
  fm: Record<string, unknown>,
  slug: string
): string {
  const candidate =
    category === 'sessions' || category === 'rules'
      ? (fm.title ?? fm.name)
      : (fm.name ?? fm.title);
  if (typeof candidate === 'string' && candidate.trim().length > 0) {
    return candidate.trim();
  }
  return slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function createDefaultFrontmatter(
  category: DocCategory,
  title: string,
  extra?: Partial<Record<string, unknown>>
): Record<string, unknown> {
  switch (category) {
    case 'heroes':
      return normalizeFrontmatter(
        category,
        {
          name: title,
          type: 'hero',
          melee: 2,
          ranged: 1,
          magic: 1,
          armor: 2,
          health: 4,
          special_move: '',
          has_3d_mini: false,
          image: '',
          tags: ['hero'],
          ...extra,
        },
        title
      );
    case 'creatures':
      return normalizeFrontmatter(
        category,
        {
          name: title,
          type: 'creature',
          melee: 2,
          ranged: 0,
          magic: 0,
          armor: 1,
          health: 2,
          special_move: '',
          has_3d_mini: false,
          image: '',
          tags: ['monster'],
          ...extra,
        },
        title
      );
    case 'items':
      return normalizeFrontmatter(
        category,
        {
          name: title,
          type: 'item',
          effect: '',
          uses: '1 use',
          image: '',
          tags: ['treasure'],
          ...extra,
        },
        title
      );
    case 'npcs':
      return normalizeFrontmatter(
        category,
        {
          name: title,
          type: 'npc',
          role: 'Ally',
          attitude: 'Friendly',
          has_3d_mini: false,
          image: '',
          tags: ['npc'],
          ...extra,
        },
        title
      );
    case 'sessions':
      return normalizeFrontmatter(
        category,
        {
          title,
          session_number: 1,
          date: new Date().toISOString().slice(0, 10),
          status: 'planned',
          featured_entities: [],
          tags: ['adventure'],
          ...extra,
        },
        title
      );
    case 'rules':
      return normalizeFrontmatter(
        category,
        {
          title,
          category: 'house-rule',
          tags: ['house-rule'],
          ...extra,
        },
        title
      );
  }
}

export function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}
