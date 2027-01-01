import type { CampaignIndex, MapArtMode, MapKind } from './campaign/types';
import { getEnvironmentPromptHint } from './maps/grid';
import { HERO_KIDS_CORE_RULES_PROMPT } from './rules/hero-kids-nl';

export interface AssembledContext {
  contextText: string;
  sources: string[];
}

export function buildStoryContext(index: CampaignIndex): AssembledContext {
  const sources: string[] = ['config.yaml', 'Hero Kids Basisregels (NL)'];
  const parts: string[] = [
    `# Campagne-instellingen\nTitel: ${index.config.campaign_title}\nActieve helden: ${
      index.config.active_heroes.join(', ') || 'Geen geselecteerd'
    }\nTekenstijl: ${index.config.art_style_prompt}`,
    HERO_KIDS_CORE_RULES_PROMPT,
  ];

  const recentSessions = index.byCategory.sessions.slice(0, 3);
  if (recentSessions.length > 0) {
    parts.push('# Recente Sessies (laatste 3)');
    for (const s of recentSessions) {
      sources.push(`sessions/${s.slug}.md`);
      parts.push(
        `## Sessie ${s.frontmatter.session_number ?? '?'}: ${s.displayTitle} (${
          s.frontmatter.status === 'played' ? 'gespeeld' : 'gepland'
        })\n${s.content.slice(0, 1500)}`
      );
    }
  }

  const activeHeroes = index.byCategory.heroes.filter((h) =>
    index.config.active_heroes.includes(h.slug)
  );
  const heroPool = activeHeroes.length > 0 ? activeHeroes : index.byCategory.heroes;
  if (heroPool.length > 0) {
    parts.push('# Actieve Helden');
    for (const h of heroPool) {
      sources.push(`heroes/${h.slug}.md`);
      parts.push(
        `- **${h.displayTitle}** ([[${h.slug}]]): Handwapen ${h.frontmatter.melee}, Afstand ${h.frontmatter.ranged}, Magie ${h.frontmatter.magic}, Verdediging ${h.frontmatter.armor}, Levenskracht ${h.frontmatter.health}. Speciaal: ${h.frontmatter.special_move || 'Geen'}`
      );
    }
  }

  if (index.byCategory.npcs.length > 0) {
    parts.push('# Bekende Personages');
    for (const n of index.byCategory.npcs) {
      sources.push(`npcs/${n.slug}.md`);
      parts.push(
        `- **${n.displayTitle}** ([[${n.slug}]]): ${n.frontmatter.role} | Houding: ${n.frontmatter.attitude}`
      );
    }
  }

  return { contextText: parts.join('\n\n'), sources };
}

export function buildRulesetContext(index: CampaignIndex): AssembledContext {
  const sources: string[] = ['config.yaml', 'Hero Kids Basisregels (NL)'];
  const parts: string[] = [
    `# Campagne-instellingen\nTitel: ${index.config.campaign_title}\nToon: Speels, spannend en kindvriendelijk Nederlands Hero Kids rollenspel (4–10 jaar)`,
    HERO_KIDS_CORE_RULES_PROMPT,
  ];

  const rules = [...index.byCategory.rules].sort((a, b) => {
    const aScore = a.slug === 'house-rules' ? 0 : a.slug === 'core-overview' ? 1 : 2;
    const bScore = b.slug === 'house-rules' ? 0 : b.slug === 'core-overview' ? 1 : 2;
    return aScore - bScore;
  });

  for (const r of rules) {
    sources.push(`rules/${r.slug}.md`);
    parts.push(`# Regel: ${r.displayTitle} (${r.frontmatter.category})\n${r.content.slice(0, 3500)}`);
  }

  return { contextText: parts.join('\n\n'), sources };
}

export function buildRecapContext(index: CampaignIndex): AssembledContext {
  const sources: string[] = ['config.yaml', 'Hero Kids Basisregels (NL)'];
  const parts: string[] = [
    `# Campagne\nTitel: ${index.config.campaign_title}`,
    HERO_KIDS_CORE_RULES_PROMPT,
    '# Bestaande Onderdelen (hergebruik exacte slug bij append_to_doc)',
  ];

  for (const doc of index.docs) {
    if (doc.category === 'rules') continue;
    sources.push(`${doc.category}/${doc.slug}.md`);
    parts.push(`- [${doc.category}] slug: "${doc.slug}" | titel: "${doc.displayTitle}"`);
  }

  const houseRules = index.byCategory.rules.find((r) => r.slug === 'house-rules');
  if (houseRules) {
    sources.push('rules/house-rules.md');
    parts.push(`# Huisregels\n${houseRules.content.slice(0, 2000)}`);
  }

  return { contextText: parts.join('\n\n'), sources };
}

export function stripMarkdownForPrompt(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]]+)\]\]/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_>`~-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 500);
}

export function sanitizeStyleForBattlemap(artStylePrompt: string): string {
  return artStylePrompt
    .replace(/\b(?:clean|pure|plain|solid|isolated\s+on(?:\s+a)?)\s+white\s+background\b/gi, '')
    .replace(/\bwhite\s+background\b/gi, '')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/^[\s,;]+|[\s,;]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function composeArtPrompt(params: {
  artStylePrompt: string;
  name: string;
  category: string;
  description: string;
  isMap?: boolean;
  mapKind?: MapKind;
  artMode?: MapArtMode;
  environment?: string;
  gridColumns?: number;
  gridRows?: number;
}): string {
  const cleaned = stripMarkdownForPrompt(params.description);
  if (params.isMap) {
    const mapKind: MapKind = params.mapKind ?? 'overview';
    const artMode: MapArtMode = params.artMode ?? 'color';

    if (mapKind === 'battlemap') {
      const cols = Math.max(3, Math.round(params.gridColumns ?? 10));
      const rows = Math.max(3, Math.round(params.gridRows ?? 7));
      const envHint = getEnvironmentPromptHint(params.environment ?? '');
      const styleClause =
        artMode === 'bw'
          ? 'Style: crisp black-and-white pen-and-ink line art tabletop RPG floorplan on a bright white floor, high-contrast dark ink outlines for walls, doors, and furniture, minimal light crosshatching for depth, zero heavy dark fills, ink-friendly for black-and-white printing.'
          : `Style: ${
              sanitizeStyleForBattlemap(params.artStylePrompt) ||
              'warm watercolor and ink storybook illustration, crisp dark brown ink linework'
            }. Full-bleed edge-to-edge terrain with high-contrast readable outlines.`;

      return [
        `Strictly 90-degree straight-down orthographic top-down tabletop RPG battlemap floorplan titled "${params.name}".`,
        "Flat 2D bird's-eye architectural projection with zero camera tilt, zero perspective distortion, no isometric view, no angled walls, edge-to-edge full-bleed floor filling the entire canvas with no margins or white border.",
        `Sized for a ${cols} by ${rows} square Hero Kids tactical encounter grid (1 square = 1.5m / 1 inch miniature base): doorways 1-2 squares wide, crates/barrels/tables about 1 square wide, generous open walkable floor spaces between distinct cover obstacles.`,
        envHint ? `Environment: ${envHint}.` : '',
        cleaned ? `Room layout and obstacle details: ${cleaned}.` : '',
        styleClause,
        'Strictly no grid lines, no squares drawn on the floor, no text, no numbers, no labels, no compass rose, no characters, no miniatures, no tokens, no frame.',
      ]
        .filter(Boolean)
        .join(' ');
    }

    const overviewStyle =
      artMode === 'bw'
        ? 'Style: crisp black-and-white storybook pen-and-ink fantasy cartography on bright white paper, clean readable outlines, minimal light shading, ink-friendly for black-and-white printing.'
        : `Style: ${params.artStylePrompt}.`;

    return [
      `Top-down bird's-eye storybook tabletop RPG overview map titled "${params.name}".`,
      cleaned ? `Environment and landmarks: ${cleaned}.` : '',
      overviewStyle,
      'Strictly no text, no labels, no numbers, no grid lines, no icons.',
    ]
      .filter(Boolean)
      .join(' ');
  }

  const subjectHint =
    params.category === 'items'
      ? 'single centered magical tabletop RPG item'
      : params.category === 'heroes'
        ? 'full body standing young hero character'
        : params.category === 'npcs'
          ? 'full body standing friendly storybook NPC character'
          : 'full body standing whimsical fantasy RPG creature';

  return [
    `${params.name} (${subjectHint}).`,
    cleaned ? `Visual description: ${cleaned}.` : '',
    `Style: ${params.artStylePrompt}.`,
    'Centered composition, clean pure white background, no text, no labels, no border, no frame.',
  ]
    .filter(Boolean)
    .join(' ');
}
