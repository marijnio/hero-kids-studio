import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  PathSecurityError,
  extractLocalAssetFilename,
  getWorldAssetFilePath,
  getWorldRoot,
  normalizeAssetUrlForDisk,
  resolveWorldPath,
  toWorldAssetUrl,
} from '../paths';
import {
  createDoc,
  deleteDoc,
  getCampaignIndex,
  readDoc,
  readMap,
} from '../store';
import { calculateHeroDiceBudget } from '../types';
import {
  copyItemToWorld,
  createWorld,
  deleteWorld,
  listWorlds,
  readStudioConfig,
  resetWorld,
  updateWorldMeta,
} from '../worlds';

let tempDir: string;
const prevCampaignDir = process.env.CAMPAIGN_DIR;

beforeEach(async () => {
  tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hero-kids-worlds-test-'));
  await fs.rm(tempDir, { recursive: true, force: true });
  process.env.CAMPAIGN_DIR = tempDir;
});

afterEach(async () => {
  if (prevCampaignDir === undefined) delete process.env.CAMPAIGN_DIR;
  else process.env.CAMPAIGN_DIR = prevCampaignDir;
  if (existsSync(tempDir)) {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});

describe('Multi-world path security & asset URL helpers', () => {
  it('blocks traversal, invalid world IDs, absolute segments, and null bytes', () => {
    expect(() => getWorldRoot('../escape')).toThrow(PathSecurityError);
    expect(() => getWorldRoot('UPPERCASE')).toThrow(PathSecurityError);
    expect(() => getWorldRoot('')).toThrow(PathSecurityError);
    expect(() => resolveWorldPath('sandbox', '../other/config.yaml')).toThrow(PathSecurityError);
    expect(() => resolveWorldPath('sandbox', '/etc/passwd')).toThrow(PathSecurityError);
    expect(() => resolveWorldPath('sandbox', 'assets/a\0b.png')).toThrow(PathSecurityError);
    expect(() => getWorldAssetFilePath('sandbox', '..', 'config.yaml')).toThrow(PathSecurityError);
  });

  it('projects portable /api/assets URLs to world-scoped URLs and normalizes back for disk', () => {
    expect(toWorldAssetUrl('/api/assets/grote-rat.png', 'tutorial-kelder-vol-ratten')).toBe(
      '/api/worlds/tutorial-kelder-vol-ratten/assets/grote-rat.png'
    );
    expect(toWorldAssetUrl('/api/worlds/other/assets/foo.png', 'sandbox')).toBe(
      '/api/worlds/sandbox/assets/foo.png'
    );
    expect(toWorldAssetUrl('https://example.com/img.png', 'sandbox')).toBe(
      'https://example.com/img.png'
    );

    expect(normalizeAssetUrlForDisk('/api/worlds/sandbox/assets/foo.png?v=123')).toBe(
      '/api/assets/foo.png'
    );
    expect(normalizeAssetUrlForDisk('/api/assets/bar.svg?v=99')).toBe('/api/assets/bar.svg');

    expect(extractLocalAssetFilename('/api/worlds/sandbox/assets/dir/img.png?v=1')).toBe('dir/img.png');
    expect(extractLocalAssetFilename('/api/assets/grote-rat.png')).toBe('grote-rat.png');
    expect(extractLocalAssetFilename('https://example.com/a.png')).toBeNull();
  });
});

describe('Fresh dual-world seeding & Kelder Vol Ratten tutorial integrity', () => {
  it('seeds Tutorial (default) and Sandbox with 4/4 balanced heroes, 4 linked maps, 3 item kinds, and bundled artwork', async () => {
    const worlds = await listWorlds();
    expect(worlds.map((w) => w.id)).toContain('tutorial-kelder-vol-ratten');
    expect(worlds.map((w) => w.id)).toContain('sandbox');

    const studio = await readStudioConfig();
    expect(studio.default_world).toBe('tutorial-kelder-vol-ratten');

    const tutorial = await getCampaignIndex('tutorial-kelder-vol-ratten');
    expect(tutorial.config.kind).toBe('tutorial');
    expect(tutorial.byCategory.heroes).toHaveLength(4);
    expect(tutorial.byCategory.npcs).toHaveLength(3);
    expect(tutorial.byCategory.creatures).toHaveLength(3);
    expect(tutorial.byCategory.items).toHaveLength(3);
    expect(tutorial.byCategory.sessions).toHaveLength(3);
    expect(tutorial.maps).toHaveLength(4);

    // Every hero is 4/4 balanced and 3 HP
    for (const hero of tutorial.byCategory.heroes) {
      expect(hero.frontmatter.health).toBe(3);
      expect(
        calculateHeroDiceBudget({
          melee: Number(hero.frontmatter.melee),
          ranged: Number(hero.frontmatter.ranged),
          magic: Number(hero.frontmatter.magic),
          armor: Number(hero.frontmatter.armor),
        }).status
      ).toBe('balanced');
    }

    // All 3 official item kinds present
    const itemKinds = new Set(tutorial.byCategory.items.map((i) => String(i.frontmatter.item_kind)));
    expect(itemKinds).toEqual(new Set(['voorwerp', 'uitrusting', 'voordeel']));

    // Mix of overview, color battlemap, and B&W battlemap linked via parentMapSlug
    const overview = tutorial.maps.find((m) => m.slug === 'rivenshore-en-herberg')!;
    const cellar = tutorial.maps.find((m) => m.slug === 'herbergkelder')!;
    const cave = tutorial.maps.find((m) => m.slug === 'geheimzinnige-grot')!;
    const nest = tutorial.maps.find((m) => m.slug === 'rattennest')!;
    expect(overview.kind).toBe('overview');
    expect(cellar.kind).toBe('battlemap');
    expect(cellar.parentMapSlug).toBe('rivenshore-en-herberg');
    expect(cave.kind).toBe('battlemap');
    expect(cave.artMode).toBe('bw');
    expect(cave.parentMapSlug).toBe('rivenshore-en-herberg');
    expect(nest.kind).toBe('battlemap');
    expect(nest.parentMapSlug).toBe('rivenshore-en-herberg');

    // Verify every entity and map local asset actually exists inside the seeded world's assets/ dir
    for (const doc of tutorial.docs) {
      const img = doc.frontmatter.image;
      if (typeof img === 'string' && img) {
        const rel = extractLocalAssetFilename(img);
        expect(rel, `Expected local asset for ${doc.slug}`).toBeTruthy();
        expect(existsSync(getWorldAssetFilePath('tutorial-kelder-vol-ratten', rel!))).toBe(true);
      }
    }
    for (const map of tutorial.maps) {
      const rel = extractLocalAssetFilename(map.image);
      expect(rel, `Expected local asset for map ${map.slug}`).toBeTruthy();
      expect(existsSync(getWorldAssetFilePath('tutorial-kelder-vol-ratten', rel!))).toBe(true);
    }

    // Verify Sandbox also exists and has starter practice battlemap
    const sandbox = await getCampaignIndex('sandbox');
    expect(sandbox.config.kind).toBe('sandbox');
    expect(sandbox.maps.some((m) => m.slug === 'oefenarena' && m.grid.enabled)).toBe(true);
  });
});

describe('Lossless legacy flat ./campaign/ auto-migration', () => {
  it('migrates legacy files into worlds/<slug>/, preserves custom bytes & NAS metadata, and adds tutorial + sandbox', async () => {
    await fs.mkdir(path.join(tempDir, 'entities', 'creatures'), { recursive: true });
    await fs.mkdir(path.join(tempDir, 'maps'), { recursive: true });
    await fs.mkdir(path.join(tempDir, 'assets'), { recursive: true });
    await fs.mkdir(path.join(tempDir, '@eaDir'), { recursive: true });
    await fs.writeFile(path.join(tempDir, '.DS_Store'), 'mac-meta');
    await fs.writeFile(
      path.join(tempDir, 'config.yaml'),
      'campaign_title: The Whispering Fen Chronicles\nart_style_prompt: watercolor\nactive_heroes: []\n'
    );
    await fs.writeFile(
      path.join(tempDir, 'entities', 'creatures', 'honey-bear.md'),
      '---\nname: Honey Bear\ntype: creature\nmelee: 2\narmor: 1\nhealth: 2\nimage: /api/assets/honey-bear.png\n---\n# Honey Bear\n\nCustom bear!\n'
    );
    const fakePng = Buffer.from('FAKE_PNG_CUSTOM_BYTES_12345');
    await fs.writeFile(path.join(tempDir, 'assets', 'honey-bear.png'), fakePng);

    const worlds = await listWorlds();
    expect(worlds.map((w) => w.id)).toContain('the-whispering-fen-chronicles');
    expect(worlds.map((w) => w.id)).toContain('tutorial-kelder-vol-ratten');
    expect(worlds.map((w) => w.id)).toContain('sandbox');

    const studio = await readStudioConfig();
    expect(studio.default_world).toBe('the-whispering-fen-chronicles');

    // Original NAS metadata stayed untouched at root
    expect(existsSync(path.join(tempDir, '@eaDir'))).toBe(true);
    expect(existsSync(path.join(tempDir, '.DS_Store'))).toBe(true);
    // Flat files moved cleanly into worlds/
    expect(existsSync(path.join(tempDir, 'config.yaml'))).toBe(false);
    expect(existsSync(path.join(tempDir, 'assets'))).toBe(false);

    const migratedBear = await readDoc('creatures', 'honey-bear', 'the-whispering-fen-chronicles');
    expect(migratedBear?.content).toContain('Custom bear!');
    expect(migratedBear?.frontmatter.image).toBe(
      '/api/worlds/the-whispering-fen-chronicles/assets/honey-bear.png'
    );
    const migratedBytes = await fs.readFile(
      getWorldAssetFilePath('the-whispering-fen-chronicles', 'honey-bear.png')
    );
    expect(Buffer.compare(migratedBytes, fakePng)).toBe(0);
  });
});

describe('World lifecycle, isolation, reset & cross-world copying', () => {
  it('supports create, clone, metadata update, reset, delete, and last-world protection', async () => {
    await listWorlds();

    const blank = await createWorld({
      mode: 'blank',
      title: 'Zaterdag Campagne',
      description: 'Groep 1',
      kind: 'campaign',
      accent: 'crimson',
    });
    expect(blank.id).toBe('zaterdag-campagne');

    // Write in blank world; ensure tutorial & sandbox stay completely isolated
    await createDoc(
      'creatures',
      'snoep-slijm',
      { name: 'Snoep Slijm', type: 'creature', melee: 1, armor: 1, health: 1, tags: ['test'] },
      '# Snoep Slijm',
      'snoep-slijm',
      blank.id
    );
    expect(await readDoc('creatures', 'snoep-slijm', blank.id)).not.toBeNull();
    expect(await readDoc('creatures', 'snoep-slijm', 'sandbox')).toBeNull();

    // Clone blank world into a second game instance
    const cloned = await createWorld({
      mode: 'clone',
      sourceWorldId: blank.id,
      title: 'Zondag Campagne',
    });
    expect(await readDoc('creatures', 'snoep-slijm', cloned.id)).not.toBeNull();

    // Update metadata & set default
    const updated = await updateWorldMeta(cloned.id, {
      title: 'Zondag Groep B',
      setAsDefault: true,
    });
    expect(updated.title).toBe('Zondag Groep B');
    expect((await readStudioConfig()).default_world).toBe(cloned.id);

    // Modify & reset tutorial world
    await deleteDoc('creatures', 'koning-rat', 'tutorial-kelder-vol-ratten');
    expect(await readDoc('creatures', 'koning-rat', 'tutorial-kelder-vol-ratten')).toBeNull();
    await resetWorld('tutorial-kelder-vol-ratten');
    expect(await readDoc('creatures', 'koning-rat', 'tutorial-kelder-vol-ratten')).not.toBeNull();

    // Delete worlds down to 1, verify last-world guard
    await deleteWorld(cloned.id);
    await deleteWorld(blank.id);
    await deleteWorld('sandbox');
    await expect(deleteWorld('tutorial-kelder-vol-ratten')).rejects.toThrow(/laatst overgebleven/);
  });

  it('copies docs & assets safely with collision renaming, and copies overview maps with linked child battlemaps', async () => {
    const dest = await createWorld({
      mode: 'blank',
      title: 'Doel Campagne',
    });

    // Seed a conflicting filename with DIFFERENT bytes in destination assets/
    const destAssetPath = getWorldAssetFilePath(dest.id, 'grote-rat.png');
    await fs.mkdir(path.dirname(destAssetPath), { recursive: true });
    await fs.writeFile(destAssetPath, Buffer.from('DIFFERENT_IMAGE_BYTES'));

    // Copy Grote Rat from tutorial -> dest (asset should rename to grote-rat-2.png without clobbering!)
    const docCopy = await copyItemToWorld({
      sourceWorldId: 'tutorial-kelder-vol-ratten',
      targetWorldId: dest.id,
      itemType: 'doc',
      category: 'creatures',
      slug: 'grote-rat',
    });
    expect(docCopy.slug).toBe('grote-rat');
    expect(docCopy.copiedAssets).toEqual(['grote-rat-2.png']);
    const copiedRat = await readDoc('creatures', 'grote-rat', dest.id);
    expect(copiedRat?.frontmatter.image).toBe(`/api/worlds/${dest.id}/assets/grote-rat-2.png`);
    expect(await fs.readFile(destAssetPath, 'utf-8')).toBe('DIFFERENT_IMAGE_BYTES');

    // Copy Rivenshore overview map with child battlemaps
    const mapCopy = await copyItemToWorld({
      sourceWorldId: 'tutorial-kelder-vol-ratten',
      targetWorldId: dest.id,
      itemType: 'map',
      slug: 'rivenshore-en-herberg',
      includeChildMaps: true,
    });
    expect(mapCopy.copiedChildMapSlugs).toHaveLength(3);
    const copiedCellar = await readMap('herbergkelder', dest.id);
    expect(copiedCellar?.parentMapSlug).toBe(mapCopy.slug);
    const copiedCave = await readMap('geheimzinnige-grot', dest.id);
    expect(copiedCave?.parentMapSlug).toBe(mapCopy.slug);
    expect(copiedCave?.artMode).toBe('bw');
  });
});
