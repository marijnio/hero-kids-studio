import type { CampaignIndex } from './campaign/types';

export interface AssembledContext {
  contextText: string;
  sources: string[];
}

export function buildStoryContext(index: CampaignIndex): AssembledContext {
  const sources: string[] = ['config.yaml'];
  const parts: string[] = [
    `# Campaign Config\nTitle: ${index.config.campaign_title}\nActive Heroes: ${
      index.config.active_heroes.join(', ') || 'None specified'
    }\nArt Style: ${index.config.art_style_prompt}`,
  ];

  // Last 3 sessions (already sorted newest-first by session_number)
  const recentSessions = index.byCategory.sessions.slice(0, 3);
  if (recentSessions.length > 0) {
    parts.push('# Recent Sessions (Last 3)');
    for (const s of recentSessions) {
      sources.push(`sessions/${s.slug}.md`);
      parts.push(
        `## Session ${s.frontmatter.session_number ?? '?'}: ${s.displayTitle} (${s.frontmatter.status})\n${s.content.slice(0, 1500)}`
      );
    }
  }

  const activeHeroes = index.byCategory.heroes.filter((h) =>
    index.config.active_heroes.includes(h.slug)
  );
  const heroPool = activeHeroes.length > 0 ? activeHeroes : index.byCategory.heroes;
  if (heroPool.length > 0) {
    parts.push('# Active Heroes');
    for (const h of heroPool) {
      sources.push(`heroes/${h.slug}.md`);
      parts.push(
        `- **${h.displayTitle}** ([[${h.slug}]]): Melee ${h.frontmatter.melee}, Ranged ${h.frontmatter.ranged}, Magic ${h.frontmatter.magic}, Armor ${h.frontmatter.armor}, HP ${h.frontmatter.health}. Special: ${h.frontmatter.special_move || 'None'}`
      );
    }
  }

  if (index.byCategory.npcs.length > 0) {
    parts.push('# Known NPCs');
    for (const n of index.byCategory.npcs) {
      sources.push(`npcs/${n.slug}.md`);
      parts.push(
        `- **${n.displayTitle}** ([[${n.slug}]]): ${n.frontmatter.role} | Attitude: ${n.frontmatter.attitude}`
      );
    }
  }

  return { contextText: parts.join('\n\n'), sources };
}

export function buildRulesetContext(index: CampaignIndex): AssembledContext {
  const sources: string[] = ['config.yaml'];
  const parts: string[] = [
    `# Campaign Config\nTitle: ${index.config.campaign_title}\nTone: Whimsical, kid-friendly Hero Kids tabletop RPG`,
  ];

  // Prioritize house-rules.md and core-overview.md explicitly
  const rules = [...index.byCategory.rules].sort((a, b) => {
    const aScore = a.slug === 'house-rules' ? 0 : a.slug === 'core-overview' ? 1 : 2;
    const bScore = b.slug === 'house-rules' ? 0 : b.slug === 'core-overview' ? 1 : 2;
    return aScore - bScore;
  });

  for (const r of rules) {
    sources.push(`rules/${r.slug}.md`);
    parts.push(`# Rule: ${r.displayTitle} (${r.frontmatter.category})\n${r.content.slice(0, 3500)}`);
  }

  return { contextText: parts.join('\n\n'), sources };
}

export function buildRecapContext(index: CampaignIndex): AssembledContext {
  const sources: string[] = ['config.yaml'];
  const parts: string[] = [
    `# Campaign\nTitle: ${index.config.campaign_title}`,
    '# Existing Entities (reuse exact slug when appending notes to an existing file)',
  ];

  for (const doc of index.docs) {
    if (doc.category === 'rules') continue;
    sources.push(`${doc.category}/${doc.slug}.md`);
    parts.push(`- [${doc.category}] slug: "${doc.slug}" | title: "${doc.displayTitle}"`);
  }

  const houseRules = index.byCategory.rules.find((r) => r.slug === 'house-rules');
  if (houseRules) {
    sources.push('rules/house-rules.md');
    parts.push(`# House Rules\n${houseRules.content.slice(0, 2000)}`);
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

export function composeArtPrompt(params: {
  artStylePrompt: string;
  name: string;
  category: string;
  description: string;
  isMap?: boolean;
}): string {
  const cleaned = stripMarkdownForPrompt(params.description);
  if (params.isMap) {
    return [
      `Top-down bird's-eye tabletop RPG battlemap titled "${params.name}".`,
      cleaned ? `Environment details: ${cleaned}.` : '',
      `Style: ${params.artStylePrompt}.`,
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
