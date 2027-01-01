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

export const WorldKindSchema = z.enum(['campaign', 'sandbox', 'tutorial']);
export type WorldKind = z.infer<typeof WorldKindSchema>;

export const WorldAccentSchema = z.enum(['amber', 'emerald', 'indigo', 'crimson', 'slate']);
export type WorldAccent = z.infer<typeof WorldAccentSchema>;

export const WorldTemplateIdSchema = z.enum([
  'blank',
  'sandbox',
  'tutorial-kelder-vol-ratten',
  'fluistermoeras',
]);
export type WorldTemplateId = z.infer<typeof WorldTemplateIdSchema>;

export const StudioConfigSchema = z.object({
  schema_version: z.number().int().default(2),
  default_world: z.string().default(''),
});

export type StudioConfig = z.infer<typeof StudioConfigSchema>;

export const CampaignConfigSchema = z.object({
  campaign_title: z.string().min(1).default('Hero Kids Campagne'),
  description: z.string().default(''),
  kind: WorldKindSchema.default('campaign'),
  accent: WorldAccentSchema.default('amber'),
  seed_template: z.string().default(''),
  art_style_prompt: z
    .string()
    .default(
      'warm watercolor and ink storybook illustration, clean white background, whimsical fantasy, crisp delicate dark brown ink linework'
    ),
  active_heroes: stringArraySchema,
  tutorial_completed_steps: stringArraySchema,
});

export type CampaignConfig = z.infer<typeof CampaignConfigSchema>;

export interface WorldCounts {
  heroes: number;
  npcs: number;
  creatures: number;
  items: number;
  sessions: number;
  maps: number;
  rules: number;
}

export interface WorldSummary {
  id: string;
  title: string;
  description: string;
  kind: WorldKind;
  accent: WorldAccent;
  seedTemplate: string;
  isDefault: boolean;
  counts: WorldCounts;
  updatedAt: string;
}

export interface WorldTemplateMeta {
  id: WorldTemplateId;
  label: string;
  shortDescription: string;
  defaultKind: WorldKind;
  defaultAccent: WorldAccent;
  defaultTitle: string;
  defaultDescription: string;
}

export const HeroCreatureFrontmatterSchema = z.object({
  name: z.string().default('Naamloos'),
  type: z.enum(['hero', 'creature']).default('creature'),
  melee: nonNegativeInt(1),
  ranged: nonNegativeInt(0),
  magic: nonNegativeInt(0),
  armor: nonNegativeInt(1),
  health: nonNegativeInt(2),
  normal_attack: z.string().default(''),
  special_move: z.string().default(''),
  bonus_ability: z.string().default(''),
  skills: stringArraySchema,
  inventory: stringArraySchema,
  special_traits: stringArraySchema,
  has_3d_mini: clampedBool(false),
  image: z.string().default(''),
  tags: stringArraySchema,
});

export type HeroCreatureFrontmatter = z.infer<typeof HeroCreatureFrontmatterSchema>;

export const ItemFrontmatterSchema = z.object({
  name: z.string().default('Naamloos Voorwerp'),
  type: z.literal('item').default('item'),
  item_kind: z.enum(['uitrusting', 'voorwerp', 'voordeel']).default('voorwerp'),
  effect: z.string().default(''),
  uses: z.string().default('1 gebruik'),
  image: z.string().default(''),
  tags: stringArraySchema,
});

export type ItemFrontmatter = z.infer<typeof ItemFrontmatterSchema>;

export const NpcFrontmatterSchema = z.object({
  name: z.string().default('Naamloos Personage'),
  type: z.literal('npc').default('npc'),
  role: z.string().default('Dorpeling'),
  attitude: z.string().default('Vriendelijk'),
  has_3d_mini: clampedBool(false),
  image: z.string().default(''),
  tags: stringArraySchema,
});

export type NpcFrontmatter = z.infer<typeof NpcFrontmatterSchema>;

export const SessionFrontmatterSchema = z.object({
  title: z.string().default('Naamloze Sessie'),
  session_number: nonNegativeInt(1),
  date: z.string().default(''),
  status: z.enum(['planned', 'played']).default('planned'),
  featured_entities: stringArraySchema,
  tags: stringArraySchema,
});

export type SessionFrontmatter = z.infer<typeof SessionFrontmatterSchema>;

export const RuleFrontmatterSchema = z.object({
  title: z.string().default('Naamloze Regel'),
  category: z.enum(['core', 'house-rule']).default('house-rule'),
  tags: stringArraySchema,
});

export type RuleFrontmatter = z.infer<typeof RuleFrontmatterSchema>;

export const MapKindSchema = z.enum(['overview', 'battlemap']);
export type MapKind = z.infer<typeof MapKindSchema>;

export const MapArtModeSchema = z.enum(['color', 'bw']);
export type MapArtMode = z.infer<typeof MapArtModeSchema>;

export const MapGridStyleSchema = z.enum(['lines', 'dashed', 'corners']);
export type MapGridStyle = z.infer<typeof MapGridStyleSchema>;

export const MapGridSchema = z.object({
  enabled: z.boolean().default(false),
  columns: z.number().int().min(3).max(40).default(10),
  rows: z.number().int().min(3).max(40).default(7),
  cellSizeMm: z.number().min(15).max(40).default(25),
  style: MapGridStyleSchema.default('lines'),
  color: z.string().default('#1e242b'),
  opacity: z.number().min(0.05).max(1).default(0.35),
  showCoordinates: z.boolean().default(false),
  offsetXPercent: z.number().min(-15).max(15).default(0),
  offsetYPercent: z.number().min(-15).max(15).default(0),
  scalePercent: z.number().min(80).max(120).default(100),
});

export type MapGrid = z.infer<typeof MapGridSchema>;

export const MapPinSchema = z.object({
  id: z.string().min(1),
  number: nonNegativeInt(1),
  xPercent: z.number().min(0).max(100),
  yPercent: z.number().min(0).max(100),
  label: z.string().default('Nieuwe Pin'),
  notes: z.string().default(''),
  linkedEntitySlug: z.string().default(''),
  linkedMapSlug: z.string().default(''),
  gridCell: z.string().default(''),
});

export type MapPin = z.infer<typeof MapPinSchema>;

export const MapDocumentSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1).default('Naamloze Plattegrond'),
  kind: MapKindSchema.default('overview'),
  artMode: MapArtModeSchema.default('color'),
  description: z.string().default(''),
  environment: z.string().default(''),
  parentMapSlug: z.string().default(''),
  image: z.string().default(''),
  grid: z.preprocess((val) => (val && typeof val === 'object' ? val : {}), MapGridSchema),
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
  worldId: string;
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

/**
 * Officiële Hero Kids 4-dobbelstenen-methode:
 * Handwapen en Verdediging kosten 1 punt per dobbelsteen.
 * De EERSTE dobbelsteen in Afstand of Magie kost 2 punten; daarna 1 punt per steen.
 */
export function calculateHeroDiceBudget(stats: {
  melee?: number;
  ranged?: number;
  magic?: number;
  armor?: number;
}): {
  spent: number;
  budget: number;
  status: 'balanced' | 'under' | 'over';
  breakdown: string;
} {
  const melee = Math.max(0, Math.round(Number(stats.melee) || 0));
  const ranged = Math.max(0, Math.round(Number(stats.ranged) || 0));
  const magic = Math.max(0, Math.round(Number(stats.magic) || 0));
  const armor = Math.max(0, Math.round(Number(stats.armor) || 0));

  const rangedCost = ranged > 0 ? ranged + 1 : 0;
  const magicCost = magic > 0 ? magic + 1 : 0;
  const spent = melee + armor + rangedCost + magicCost;
  const budget = 4;

  const parts: string[] = [];
  if (melee > 0) parts.push(`Hand ${melee}`);
  if (ranged > 0) parts.push(`Afstand ${ranged} (${rangedCost} pt)`);
  if (magic > 0) parts.push(`Magie ${magic} (${magicCost} pt)`);
  if (armor > 0) parts.push(`Verdediging ${armor}`);

  return {
    spent,
    budget,
    status: spent === budget ? 'balanced' : spent < budget ? 'under' : 'over',
    breakdown: parts.length > 0 ? parts.join(' + ') : 'Geen stenen toegewezen',
  };
}

/**
 * Geeft de officiële Nederlandse labels voor de Levenskracht-vakken (links naar rechts: KO → ... → Geschaafd).
 * Spelers strepen rechts naar links af richting KO.
 */
export function getHealthBoxLabels(health: number): string[] {
  const n = Math.min(Math.max(Math.round(Number(health) || 1), 1), 10);
  const base = ['KO', 'Gewond', 'Gekneusd', 'Geschaafd'];
  const labels: string[] = [];
  for (let i = 0; i < n; i++) {
    labels.push(base[i] ?? 'Geschaafd');
  }
  return labels;
}

export function normalizeFrontmatter(
  category: DocCategory,
  raw: Record<string, unknown>,
  fallbackTitle: string
): Record<string, unknown> {
  switch (category) {
    case 'heroes':
      return HeroCreatureFrontmatterSchema.parse({
        health: 3,
        ...raw,
        name: raw.name ?? raw.title ?? fallbackTitle,
        type: 'hero',
      });
    case 'creatures':
      return HeroCreatureFrontmatterSchema.parse({
        health: 2,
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
          ranged: 0,
          magic: 0,
          armor: 2,
          health: 3,
          normal_attack: '',
          special_move: '',
          bonus_ability: '',
          skills: [],
          inventory: ['Toverdrank', 'Toverdrank'],
          special_traits: [],
          has_3d_mini: false,
          image: '',
          tags: ['held'],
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
          melee: 1,
          ranged: 0,
          magic: 0,
          armor: 1,
          health: 2,
          normal_attack: '',
          special_move: '',
          bonus_ability: '',
          skills: [],
          inventory: [],
          special_traits: [],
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
          item_kind: 'voorwerp',
          effect: '',
          uses: '1 gebruik',
          image: '',
          tags: ['schat'],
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
          role: 'Bondgenoot',
          attitude: 'Vriendelijk',
          has_3d_mini: false,
          image: '',
          tags: ['personage'],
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
          tags: ['avontuur'],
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
          tags: ['huisregel'],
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
