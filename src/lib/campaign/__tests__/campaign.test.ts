import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createWorld } from '../worlds';
import {
  PathSecurityError,
  getAssetFilePath,
  getDocFilePath,
  resolveCampaignPath,
  slugify,
} from '../paths';
import {
  appendToDoc,
  createDoc,
  createMap,
  getCampaignIndex,
  readDoc,
  readMap,
  saveDoc,
  saveMap,
  writeConfig,
} from '../store';
import { calculateHeroDiceBudget, getHealthBoxLabels } from '../types';
import {
  extractWikiLinks,
  resolveWikiLink,
  transformWikiLinksForMarkdown,
} from '../wikilinks';
import { AiNotConfiguredError, generateImage, generateText, getAiStatus } from '@/lib/ai';
import { buildRulesetContext, buildStoryContext, composeArtPrompt } from '@/lib/ai-context';
import {
  GLOSSARY_NL,
  OFFICIAL_INVENTORY,
  OFFICIAL_SKILLS,
  RULE_SECTIONS,
  calculateTestSuccessProbability,
} from '@/lib/rules/hero-kids-nl';
import {
  ADVENTURE_TEMPLATES,
  HERO_TEMPLATES,
  MONSTER_TEMPLATES,
} from '@/lib/rules/catalog-nl';

let tempDir: string;
const prevCampaignDir = process.env.CAMPAIGN_DIR;
const prevOpenAi = process.env.OPENAI_API_KEY;
const prevGemini = process.env.GEMINI_API_KEY;

beforeEach(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hero-kids-nl-test-'));
  await fs.rm(tempDir, { recursive: true, force: true });
  process.env.CAMPAIGN_DIR = tempDir;
});

afterEach(async () => {
  if (prevCampaignDir === undefined) delete process.env.CAMPAIGN_DIR;
  else process.env.CAMPAIGN_DIR = prevCampaignDir;

  if (prevOpenAi === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = prevOpenAi;

  if (prevGemini === undefined) delete process.env.GEMINI_API_KEY;
  else process.env.GEMINI_API_KEY = prevGemini;

  if (existsSync(tempDir)) {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

describe('Path confinement & security', () => {
  it('blocks traversal, absolute paths, and null bytes', () => {
    expect(() => resolveCampaignPath('../etc/passwd')).toThrow(PathSecurityError);
    expect(() => resolveCampaignPath('rules/../../secret.txt')).toThrow(PathSecurityError);
    expect(() => resolveCampaignPath('/etc/passwd')).toThrow(PathSecurityError);
    expect(() => resolveCampaignPath('rules/foo\0.md')).toThrow(PathSecurityError);
    expect(() => getDocFilePath('creatures', '../evil')).toThrow(PathSecurityError);
    expect(() => getAssetFilePath('..', 'config.yaml')).toThrow(PathSecurityError);
  });

  it('produces clean kebab-case slugs', () => {
    expect(slugify('Snaggle de Goblin!')).toBe('snaggle-de-goblin');
    expect(slugify('frost-boomerang.md')).toBe('frost-boomerang');
    expect(slugify('Café & Thee')).toBe('cafe-thee');
  });
});

describe('Official Dutch Hero Kids rules & catalog', () => {
  it('validates the 4-dobbelstenen-methode accurately', () => {
    // Krijger: 2 Handwapen + 2 Verdediging = 4 pt
    expect(calculateHeroDiceBudget({ melee: 2, ranged: 0, magic: 0, armor: 2 }).status).toBe('balanced');
    // Tovenaar: 2 Magie (kost 3) + 1 Verdediging (kost 1) = 4 pt
    expect(calculateHeroDiceBudget({ melee: 0, ranged: 0, magic: 2, armor: 1 }).status).toBe('balanced');
    // Jager: 2 Afstand (kost 3) + 1 Verdediging (kost 1) = 4 pt
    expect(calculateHeroDiceBudget({ melee: 0, ranged: 2, magic: 0, armor: 1 }).status).toBe('balanced');
    // Over budget
    expect(calculateHeroDiceBudget({ melee: 3, ranged: 1, magic: 0, armor: 2 }).status).toBe('over');
    // Under budget
    expect(calculateHeroDiceBudget({ melee: 1, ranged: 0, magic: 0, armor: 1 }).status).toBe('under');
  });

  it('returns official Dutch health box labels (KO → Gewond → Gekneusd → Geschaafd)', () => {
    expect(getHealthBoxLabels(1)).toEqual(['KO']);
    expect(getHealthBoxLabels(2)).toEqual(['KO', 'Gewond']);
    expect(getHealthBoxLabels(3)).toEqual(['KO', 'Gewond', 'Gekneusd']);
    expect(getHealthBoxLabels(4)).toEqual(['KO', 'Gewond', 'Gekneusd', 'Geschaafd']);
  });

  it('computes exact Bekwaamheidstoets success probabilities', () => {
    expect(calculateTestSuccessProbability(1, 4)).toBe(50);
    expect(calculateTestSuccessProbability(2, 4)).toBe(75);
    expect(calculateTestSuccessProbability(1, 6)).toBeCloseTo(16.7, 1);
    expect(calculateTestSuccessProbability(0, 4)).toBe(0);
  });

  it('includes complete official Dutch rules, glossary, hero archetypes, monsters, and Kelder Vol Ratten', () => {
    expect(OFFICIAL_SKILLS.length).toBe(10);
    expect(OFFICIAL_INVENTORY.length).toBe(5);
    expect(RULE_SECTIONS.length).toBe(6);
    expect(GLOSSARY_NL.length).toBeGreaterThanOrEqual(45);
    expect(HERO_TEMPLATES.length).toBe(10);
    expect(MONSTER_TEMPLATES.length).toBe(18);
    expect(ADVENTURE_TEMPLATES[0].slug).toBe('kelder-vol-ratten');

    // Every official hero archetype must be exactly balanced on the 4-dice method
    for (const hero of HERO_TEMPLATES) {
      expect(
        calculateHeroDiceBudget({
          melee: hero.melee,
          ranged: hero.ranged,
          magic: hero.magic,
          armor: hero.armor,
        }).status,
        `Hero ${hero.name} should be 4/4 balanced`
      ).toBe('balanced');
      expect(hero.health).toBe(3);
    }
  });
});

describe('Dutch first-launch auto-seeding & filesystem store', () => {
  it('auto-seeds Fluistermoeras template with official 3-HP 4-dice heroes and new frontmatter fields', async () => {
    expect(existsSync(tempDir)).toBe(false);
    const created = await createWorld({
      mode: 'fluistermoeras',
      title: 'De Kronieken van het Fluistermoeras',
    });
    const index = await getCampaignIndex(created.id);

    expect(index.config.campaign_title).toBe('De Kronieken van het Fluistermoeras');
    const leo = index.byCategory.heroes.find((h) => h.slug === 'leo-the-knight')!;
    expect(leo.displayTitle).toBe('Leo de Ridder');
    expect(leo.frontmatter.health).toBe(3);
    expect(leo.frontmatter.normal_attack).toBeTruthy();
    expect(leo.frontmatter.bonus_ability).toBeTruthy();
    expect(
      calculateHeroDiceBudget({
        melee: Number(leo.frontmatter.melee),
        ranged: Number(leo.frontmatter.ranged),
        magic: Number(leo.frontmatter.magic),
        armor: Number(leo.frontmatter.armor),
      }).status
    ).toBe('balanced');

    const boomerang = index.byCategory.items.find((i) => i.slug === 'frost-boomerang')!;
    expect(boomerang.frontmatter.item_kind).toBe('uitrusting');
    expect(index.maps[0].title).toContain('Verzonken Ruïnes');
    expect(existsSync(path.join(tempDir, 'worlds', created.id, 'assets', 'swamp-golem.png'))).toBe(true);
  });

  it('auto-seeds Tutorial + Sandbox when CAMPAIGN_DIR already exists empty or with NAS metadata only, without overwriting existing config', async () => {
    await fs.mkdir(path.join(tempDir, '@eaDir'), { recursive: true });
    await fs.writeFile(path.join(tempDir, '.DS_Store'), '');

    const seeded = await getCampaignIndex();
    expect(seeded.worldId).toBe('tutorial-kelder-vol-ratten');
    expect(seeded.config.campaign_title).toBe('Kelder Vol Ratten (Tutorial)');
    expect(existsSync(path.join(tempDir, 'studio.yaml'))).toBe(true);
    expect(existsSync(path.join(tempDir, 'worlds', 'sandbox', 'config.yaml'))).toBe(true);

    // Ensure subsequent calls never overwrite an existing config.yaml
    await writeConfig({
      ...seeded.config,
      campaign_title: 'Mijn Eigen NAS Campagne',
      art_style_prompt: 'eigen stijl',
      active_heroes: ['bram-de-krijger'],
    });
    const reloaded = await getCampaignIndex();
    expect(reloaded.config.campaign_title).toBe('Mijn Eigen NAS Campagne');
  });

  it('persists frontmatter/markdown edits and reflects external disk edits immediately', async () => {
    await getCampaignIndex();
    await saveDoc(
      'creatures',
      'grote-rat',
      {
        name: 'Grote Rat',
        type: 'creature',
        melee: 2,
        ranged: 0,
        magic: 0,
        armor: 1,
        health: 1,
        normal_attack: 'Beet',
        special_move: 'Groepsaanval',
        bonus_ability: 'Lafaard',
        skills: [],
        inventory: [],
        special_traits: [],
        has_3d_mini: true,
        image: '/api/worlds/tutorial-kelder-vol-ratten/assets/grote-rat.png',
        tags: ['rat'],
      },
      '# Grote Rat\n\nBijgewerkt via test.\n'
    );

    const filePath = path.join(tempDir, 'worlds', 'tutorial-kelder-vol-ratten', 'entities', 'creatures', 'grote-rat.md');
    const raw = await fs.readFile(filePath, 'utf-8');
    // Verify disk keeps portable /api/assets/ URL
    expect(raw).toContain('image: /api/assets/grote-rat.png');
    await fs.writeFile(filePath, raw.replace('Bijgewerkt via test.', 'Extern bewerkt in Obsidian!'), 'utf-8');

    const reloaded = await readDoc('creatures', 'grote-rat');
    expect(reloaded?.content).toContain('Extern bewerkt in Obsidian!');
    expect(reloaded?.frontmatter.image).toBe('/api/worlds/tutorial-kelder-vol-ratten/assets/grote-rat.png');
  });

  it('creates, appends, and updates config cleanly', async () => {
    const initial = await getCampaignIndex();
    const created = await createDoc(
      'npcs',
      'Bart de Das',
      { name: 'Bart de Das', type: 'npc', role: 'Bakker', attitude: 'Knorrig', has_3d_mini: false, tags: ['bakker'] },
      '# Bart\n\nBakt honingtaarten.'
    );
    expect(created.slug).toBe('bart-de-das');

    const appended = await appendToDoc('npcs', created.slug, '## Geheim\nDol op [[herberg-toverdrank]].');
    expect(appended?.content).toContain('Dol op [[herberg-toverdrank]].');

    await writeConfig({
      ...initial.config,
      campaign_title: 'Nieuwe Titel',
      art_style_prompt: 'inktschets',
      active_heroes: ['bram-de-krijger'],
    });
    const index = await getCampaignIndex();
    expect(index.config.campaign_title).toBe('Nieuwe Titel');
  });
});

describe('Wiki-links & bidirectional backlinks', () => {
  it('ignores wiki-links inside code blocks and rewrites regular links safely', () => {
    const sample = 'Ontmoet [[snaggle-the-goblin]] en `[[negeer-inline]]`.\n```md\n[[negeer-blok]]\n```\nOok [[swamp-golem|De Grote Golem]].';
    const links = extractWikiLinks(sample);
    expect(links.map((l) => l.target)).toEqual(['snaggle-the-goblin', 'swamp-golem']);

    const rewritten = transformWikiLinksForMarkdown(sample);
    expect(rewritten).toContain('[snaggle-the-goblin](/__wikilink__/snaggle-the-goblin)');
    expect(rewritten).toContain('[De Grote Golem](/__wikilink__/swamp-golem)');
    expect(rewritten).toContain('`[[negeer-inline]]`');
    expect(rewritten).toContain('[[negeer-blok]]');
  });

  it('resolves slugs, filenames, Dutch titles, maps, and computes backlinks', async () => {
    const index = await getCampaignIndex();
    expect(resolveWikiLink('Koning Rat', index.docs, index.maps)?.href).toBe('/editor/creatures/koning-rat');
    expect(resolveWikiLink('herbergkelder', index.docs, index.maps)?.href).toBe('/maps/herbergkelder');

    const king = index.byCategory.creatures.find((c) => c.slug === 'koning-rat')!;
    expect(king.backlinks.some((b) => b.sourceCategory === 'sessions' && b.reason === 'wikilink')).toBe(true);
    expect(king.backlinks.some((b) => b.sourceCategory === 'sessions' && b.reason === 'featured_entity')).toBe(true);
    expect(king.backlinks.some((b) => b.sourceCategory === 'maps' && b.reason === 'map_pin')).toBe(true);
  });
});

describe('AI context & graceful degradation without API keys', () => {
  it('injects official Dutch Hero Kids core rules and house-rules.md into ruleset context', async () => {
    const index = await getCampaignIndex();
    const rulesCtx = buildRulesetContext(index);
    expect(rulesCtx.sources).toContain('Hero Kids Basisregels (NL)');
    expect(rulesCtx.sources).toContain('rules/house-rules.md');
    expect(rulesCtx.contextText).toContain('4-dobbelstenen-methode');
    expect(rulesCtx.contextText).toContain('Heldenster-fiches');

    const storyCtx = buildStoryContext(index);
    expect(storyCtx.sources).toContain('config.yaml');
    expect(storyCtx.sources.some((s) => s.startsWith('sessions/'))).toBe(true);

    const artPrompt = composeArtPrompt({
      artStylePrompt: index.config.art_style_prompt,
      name: 'Moerasgolem',
      category: 'creatures',
      description: 'Bemoste reus met **waterlelies** en [[frost-boomerang]] zwakte.',
    });
    expect(artPrompt).toContain(index.config.art_style_prompt);
    expect(artPrompt).toContain('Moerasgolem');
    expect(artPrompt).not.toContain('[[');
  });

  it('builds orthographic battlemap prompts without white background and supports B&W mode', async () => {
    const index = await getCampaignIndex();

    const battlemapColor = composeArtPrompt({
      artStylePrompt: index.config.art_style_prompt,
      name: 'Herbergkelder',
      category: 'maps',
      description: 'Vaten en kratten bij de trap',
      isMap: true,
      mapKind: 'battlemap',
      artMode: 'color',
      environment: 'tavern-cellar',
      gridColumns: 10,
      gridRows: 7,
    });
    expect(battlemapColor).toContain('90-degree straight-down orthographic');
    expect(battlemapColor).toContain('10 by 7');
    expect(battlemapColor).toContain('tavern cellar');
    expect(battlemapColor.toLowerCase()).not.toContain('clean white background');
    expect(battlemapColor).toContain('Strictly no grid lines');

    const battlemapBw = composeArtPrompt({
      artStylePrompt: index.config.art_style_prompt,
      name: 'Kerkerkamer',
      category: 'maps',
      description: 'Stenen pilaren',
      isMap: true,
      mapKind: 'battlemap',
      artMode: 'bw',
      environment: 'dungeon-room',
      gridColumns: 8,
      gridRows: 6,
    });
    expect(battlemapBw).toContain('black-and-white pen-and-ink');
    expect(battlemapBw).toContain('ink-friendly');

    const overviewPrompt = composeArtPrompt({
      artStylePrompt: index.config.art_style_prompt,
      name: 'De Vallei',
      category: 'maps',
      description: 'Rivier en kasteel',
      isMap: true,
      mapKind: 'overview',
    });
    expect(overviewPrompt).toContain('overview map');
    expect(overviewPrompt).toContain('Rivier en kasteel');
  });

  it('loads legacy maps as overview and persists full battlemap metadata', async () => {
    const fm = await createWorld({ mode: 'fluistermoeras', title: 'Fluistermoeras' });
    const legacy = await readMap('sunken-ruins', fm.id);
    expect(legacy?.kind).toBe('overview');
    expect(legacy?.artMode).toBe('color');
    expect(legacy?.grid.enabled).toBe(false);

    const created = await createMap(
      {
        title: 'Kelder vol Ratten',
        kind: 'battlemap',
        artMode: 'bw',
        environment: 'tavern-cellar',
        description: 'Wijnvaten en trap',
        parentMapSlug: 'sunken-ruins',
        grid: { columns: 10, rows: 7, cellSizeMm: 25, showCoordinates: true },
      },
      fm.id
    );
    expect(created.grid.enabled).toBe(true);
    expect(created.artMode).toBe('bw');

    await saveMap(
      created.slug,
      {
        ...created,
        pins: [
          {
            id: 'pin-1',
            number: 1,
            xPercent: 25,
            yPercent: 50,
            label: 'Rattenhol',
            notes: '3 reuzenratten',
            linkedEntitySlug: '',
            linkedMapSlug: 'sunken-ruins',
            gridCell: 'C4',
          },
        ],
      },
      fm.id
    );

    const reloaded = await readMap(created.slug, fm.id);
    expect(reloaded?.kind).toBe('battlemap');
    expect(reloaded?.artMode).toBe('bw');
    expect(reloaded?.environment).toBe('tavern-cellar');
    expect(reloaded?.parentMapSlug).toBe('sunken-ruins');
    expect(reloaded?.grid.columns).toBe(10);
    expect(reloaded?.grid.showCoordinates).toBe(true);
    expect(reloaded?.pins[0].gridCell).toBe('C4');
    expect(reloaded?.pins[0].linkedMapSlug).toBe('sunken-ruins');
  });

  it('reports unconfigured status and throws AiNotConfiguredError when keys are missing', async () => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const status = getAiStatus();
    expect(status.provider).toBeNull();
    await expect(generateText({ systemPrompt: 's', userPrompt: 'u' })).rejects.toBeInstanceOf(
      AiNotConfiguredError
    );
    await expect(generateImage({ prompt: 'een kat' })).rejects.toBeInstanceOf(
      AiNotConfiguredError
    );
  });
});
