import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
  getCampaignIndex,
  readDoc,
  saveDoc,
  writeConfig,
} from '../store';
import {
  extractWikiLinks,
  resolveWikiLink,
  transformWikiLinksForMarkdown,
} from '../wikilinks';
import { AiNotConfiguredError, generateImage, generateText, getAiStatus } from '@/lib/ai';
import { buildRulesetContext, buildStoryContext, composeArtPrompt } from '@/lib/ai-context';

let tempDir: string;
const prevCampaignDir = process.env.CAMPAIGN_DIR;
const prevOpenAi = process.env.OPENAI_API_KEY;
const prevGemini = process.env.GEMINI_API_KEY;

beforeEach(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hero-kids-test-'));
  // Remove dir so first-launch auto-seeding runs from scratch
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
    expect(slugify('Snaggle the Goblin!')).toBe('snaggle-the-goblin');
    expect(slugify('frost-boomerang.md')).toBe('frost-boomerang');
    expect(slugify('Café & Tea')).toBe('cafe-tea');
  });
});

describe('First-launch auto-seeding & filesystem store', () => {
  it('auto-seeds complete ./campaign/ tree with entities, rules, sessions, map, and assets', async () => {
    expect(existsSync(tempDir)).toBe(false);
    const index = await getCampaignIndex();

    expect(existsSync(tempDir)).toBe(true);
    expect(index.config.campaign_title).toBe('The Whispering Fen Chronicles');
    expect(index.byCategory.rules.length).toBeGreaterThanOrEqual(2);
    expect(index.byCategory.sessions.length).toBeGreaterThanOrEqual(2);
    expect(index.byCategory.heroes.length).toBeGreaterThanOrEqual(2);
    expect(index.byCategory.npcs.length).toBeGreaterThanOrEqual(2);
    expect(index.byCategory.creatures.length).toBeGreaterThanOrEqual(2);
    expect(index.byCategory.items.length).toBeGreaterThanOrEqual(2);
    expect(index.maps.length).toBe(1);
    expect(index.maps[0].pins.length).toBe(4);
    expect(existsSync(path.join(tempDir, 'assets', 'swamp-golem.png'))).toBe(true);
  });

  it('persists frontmatter/markdown edits and reflects external disk edits immediately', async () => {
    await getCampaignIndex();
    const saved = await saveDoc(
      'creatures',
      'swamp-golem',
      {
        name: 'Swamp Golem',
        type: 'creature',
        melee: 4,
        ranged: 1,
        magic: 0,
        armor: 2,
        health: 5,
        special_move: 'Mega Mud Wave',
        has_3d_mini: true,
        image: '/api/assets/swamp-golem.png',
        tags: ['boss', 'mud'],
      },
      '# Swamp Golem\n\nUpdated via test.\n'
    );
    expect(saved.frontmatter.melee).toBe(4);
    expect(saved.frontmatter.has_3d_mini).toBe(true);

    // Simulate external Obsidian edit on disk
    const filePath = getDocFilePath('creatures', 'swamp-golem');
    const raw = await fs.readFile(filePath, 'utf-8');
    await fs.writeFile(filePath, raw.replace('Updated via test.', 'Edited externally in Obsidian!'), 'utf-8');

    const reloaded = await readDoc('creatures', 'swamp-golem');
    expect(reloaded?.content).toContain('Edited externally in Obsidian!');
  });

  it('creates, appends, and updates config cleanly', async () => {
    await getCampaignIndex();
    const created = await createDoc(
      'npcs',
      'Barnaby Badger',
      { name: 'Barnaby Badger', type: 'npc', role: 'Baker', attitude: 'Grumpy', has_3d_mini: false, tags: ['baker'] },
      '# Barnaby\n\nBakes honey pies.'
    );
    expect(created.slug).toBe('barnaby-badger');

    const appended = await appendToDoc('npcs', created.slug, '## New Secret\nLoves [[glowing-berry-potion]].');
    expect(appended?.content).toContain('Loves [[glowing-berry-potion]].');

    await writeConfig({
      campaign_title: 'Updated Title',
      art_style_prompt: 'ink sketch',
      active_heroes: ['leo-the-knight'],
    });
    const index = await getCampaignIndex();
    expect(index.config.campaign_title).toBe('Updated Title');
    expect(index.config.active_heroes).toEqual(['leo-the-knight']);
  });
});

describe('Wiki-links & bidirectional backlinks', () => {
  it('ignores wiki-links inside code blocks and rewrites regular links safely', () => {
    const sample = 'Meet [[snaggle-the-goblin]] and `[[ignored-inline]]`.\n```md\n[[ignored-fence]]\n```\nAlso [[swamp-golem|The Big Golem]].';
    const links = extractWikiLinks(sample);
    expect(links.map((l) => l.target)).toEqual(['snaggle-the-goblin', 'swamp-golem']);

    const rewritten = transformWikiLinksForMarkdown(sample);
    expect(rewritten).toContain('[snaggle-the-goblin](/__wikilink__/snaggle-the-goblin)');
    expect(rewritten).toContain('[The Big Golem](/__wikilink__/swamp-golem)');
    expect(rewritten).toContain('`[[ignored-inline]]`');
    expect(rewritten).toContain('[[ignored-fence]]');
  });

  it('resolves slugs, filenames, titles, maps, and computes backlinks from wikilinks, featured_entities, and map pins', async () => {
    const index = await getCampaignIndex();
    expect(resolveWikiLink('swamp-golem', index.docs, index.maps)?.href).toBe('/editor/creatures/swamp-golem');
    expect(resolveWikiLink('entities/creatures/swamp-golem.md', index.docs, index.maps)?.href).toBe('/editor/creatures/swamp-golem');
    expect(resolveWikiLink('Swamp Golem', index.docs, index.maps)?.href).toBe('/editor/creatures/swamp-golem');
    expect(resolveWikiLink('sunken-ruins', index.docs, index.maps)?.href).toBe('/maps/sunken-ruins');

    const golem = index.byCategory.creatures.find((c) => c.slug === 'swamp-golem')!;
    expect(golem.backlinks.some((b) => b.sourceCategory === 'sessions' && b.reason === 'wikilink')).toBe(true);
    expect(golem.backlinks.some((b) => b.sourceCategory === 'sessions' && b.reason === 'featured_entity')).toBe(true);
    expect(golem.backlinks.some((b) => b.sourceCategory === 'maps' && b.reason === 'map_pin')).toBe(true);
  });
});

describe('AI context & graceful degradation without API keys', () => {
  it('injects house-rules.md for ruleset context and last sessions for story context', async () => {
    const index = await getCampaignIndex();
    const rulesCtx = buildRulesetContext(index);
    expect(rulesCtx.sources).toContain('rules/house-rules.md');
    expect(rulesCtx.sources).toContain('rules/core-overview.md');
    expect(rulesCtx.contextText).toContain('Heroic Star Tokens');

    const storyCtx = buildStoryContext(index);
    expect(storyCtx.sources).toContain('config.yaml');
    expect(storyCtx.sources.some((s) => s.startsWith('sessions/'))).toBe(true);

    const artPrompt = composeArtPrompt({
      artStylePrompt: index.config.art_style_prompt,
      name: 'Swamp Golem',
      category: 'creatures',
      description: 'Mossy giant with **lily pads** and [[frost-boomerang]] weakness.',
    });
    expect(artPrompt).toContain(index.config.art_style_prompt);
    expect(artPrompt).toContain('Swamp Golem');
    expect(artPrompt).not.toContain('[[');
  });

  it('reports unconfigured status and throws AiNotConfiguredError when keys are missing', async () => {
    delete process.env.OPENAI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    const status = getAiStatus();
    expect(status.provider).toBeNull();
    expect(status.textConfigured).toBe(false);
    expect(status.imageConfigured).toBe(false);

    await expect(
      generateText({ systemPrompt: 's', userPrompt: 'u' })
    ).rejects.toBeInstanceOf(AiNotConfiguredError);
    await expect(generateImage({ prompt: 'a cat' })).rejects.toBeInstanceOf(
      AiNotConfiguredError
    );
  });
});
