import fs from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { dump as yamlDump, load as yamlLoad } from 'js-yaml';
import {
  CATEGORY_DIRS,
  getCampaignRoot,
  getStudioConfigPath,
  getWorldRoot,
  getWorldsRoot,
  isSafeSlug,
  resolveWorldPath,
  slugify,
} from './paths';
import { WORLD_TEMPLATES } from './seed-templates';
import {
  CampaignConfigSchema,
  StudioConfigSchema,
  type CampaignConfig,
  type WorldTemplateId,
} from './types';

export const DEFAULT_TUTORIAL_WORLD_ID = 'tutorial-kelder-vol-ratten';
export const DEFAULT_SANDBOX_WORLD_ID = 'sandbox';

const IGNORED_ENTRIES = new Set([
  '@eaDir',
  '.DS_Store',
  'Thumbs.db',
  '.gitkeep',
  '#recycle',
  'desktop.ini',
]);

const LEGACY_CAMPAIGN_ENTRIES = [
  'config.yaml',
  'rules',
  'sessions',
  'entities',
  'maps',
  'assets',
];

const initPromises = new Map<string, Promise<void>>();

function listValidWorldDirs(worldsRoot: string): string[] {
  if (!existsSync(worldsRoot)) return [];
  try {
    return readdirSync(worldsRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !IGNORED_ENTRIES.has(entry.name) && isSafeSlug(entry.name))
      .map((entry) => entry.name)
      .sort();
  } catch {
    return [];
  }
}

function detectLegacyEntries(root: string): string[] {
  if (!existsSync(root)) return [];
  try {
    const entries = readdirSync(root);
    return entries.filter((name) => LEGACY_CAMPAIGN_ENTRIES.includes(name));
  } catch {
    return [];
  }
}

async function copySeedAssets(
  seedAssetsSubdir: string | null,
  targetAssetsDir: string
): Promise<void> {
  if (seedAssetsSubdir === null) return;
  const sourceDir = seedAssetsSubdir
    ? path.resolve(process.cwd(), 'public', 'seed-assets', seedAssetsSubdir)
    : path.resolve(process.cwd(), 'public', 'seed-assets');
  if (!existsSync(sourceDir)) return;

  await fs.mkdir(targetAssetsDir, { recursive: true });
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || IGNORED_ENTRIES.has(entry.name)) continue;
    const src = path.join(sourceDir, entry.name);
    const dest = path.join(targetAssetsDir, entry.name);
    if (!existsSync(dest)) {
      await fs.copyFile(src, dest);
    }
  }
}

async function writeStudioConfigFile(defaultWorld: string): Promise<void> {
  const studioPath = getStudioConfigPath();
  await fs.mkdir(path.dirname(studioPath), { recursive: true });
  const validated = StudioConfigSchema.parse({
    schema_version: 2,
    default_world: defaultWorld,
  });
  await fs.writeFile(studioPath, yamlDump(validated, { lineWidth: 100 }), 'utf-8');
}

async function ensureStudioDefaultWorld(validWorlds: string[]): Promise<void> {
  const studioPath = getStudioConfigPath();
  let currentDefault = '';
  if (existsSync(studioPath)) {
    try {
      const raw = await fs.readFile(studioPath, 'utf-8');
      const parsed = yamlLoad(raw);
      const cfg = StudioConfigSchema.parse(parsed && typeof parsed === 'object' ? parsed : {});
      currentDefault = cfg.default_world;
    } catch {
      currentDefault = '';
    }
  }
  if (!currentDefault || !validWorlds.includes(currentDefault)) {
    await writeStudioConfigFile(validWorlds[0]);
  }
}

export async function seedWorldFromTemplate(
  worldId: string,
  templateId: WorldTemplateId,
  overrides?: Partial<CampaignConfig>
): Promise<CampaignConfig> {
  const template = WORLD_TEMPLATES[templateId];
  const worldRoot = getWorldRoot(worldId);

  await fs.mkdir(worldRoot, { recursive: true });
  for (const relDir of Object.values(CATEGORY_DIRS)) {
    await fs.mkdir(resolveWorldPath(worldId, relDir), { recursive: true });
  }

  const mergedConfig = CampaignConfigSchema.parse({
    ...template.config,
    ...(overrides ?? {}),
  });

  await fs.writeFile(
    resolveWorldPath(worldId, 'config.yaml'),
    yamlDump(mergedConfig, { lineWidth: 100 }),
    'utf-8'
  );

  for (const file of template.files) {
    const target = resolveWorldPath(worldId, file.relativePath);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, file.content, 'utf-8');
  }

  for (const map of template.maps) {
    const mapPath = resolveWorldPath(worldId, 'maps', `${map.slug}.yaml`);
    await fs.mkdir(path.dirname(mapPath), { recursive: true });
    await fs.writeFile(mapPath, yamlDump(map.data, { lineWidth: 100 }), 'utf-8');
  }

  await copySeedAssets(
    template.seedAssetsSubdir,
    resolveWorldPath(worldId, CATEGORY_DIRS.assets)
  );

  return mergedConfig;
}

export async function resetWorldFromTemplate(
  worldId: string,
  templateId: WorldTemplateId
): Promise<CampaignConfig> {
  const worldRoot = getWorldRoot(worldId);
  if (existsSync(worldRoot)) {
    await fs.rm(worldRoot, { recursive: true, force: true });
  }
  return seedWorldFromTemplate(worldId, templateId);
}

async function migrateLegacyCampaign(root: string, legacyEntries: string[]): Promise<string> {
  let legacyRawConfig: Record<string, unknown> = {};
  const legacyConfigPath = path.join(root, 'config.yaml');
  if (existsSync(legacyConfigPath)) {
    try {
      const raw = await fs.readFile(legacyConfigPath, 'utf-8');
      const parsed = yamlLoad(raw);
      if (parsed && typeof parsed === 'object') {
        legacyRawConfig = parsed as Record<string, unknown>;
      }
    } catch {
      legacyRawConfig = {};
    }
  }

  const rawTitle =
    typeof legacyRawConfig.campaign_title === 'string' && legacyRawConfig.campaign_title.trim()
      ? legacyRawConfig.campaign_title.trim()
      : 'mijn-campagne';

  let migratedSlug = slugify(rawTitle);
  if (
    migratedSlug === DEFAULT_TUTORIAL_WORLD_ID ||
    migratedSlug === DEFAULT_SANDBOX_WORLD_ID
  ) {
    migratedSlug = `${migratedSlug}-campagne`;
  }

  const worldsRoot = getWorldsRoot();
  await fs.mkdir(worldsRoot, { recursive: true });
  const targetRoot = getWorldRoot(migratedSlug);
  await fs.mkdir(targetRoot, { recursive: true });

  for (const entryName of legacyEntries) {
    const src = path.join(root, entryName);
    const dest = path.join(targetRoot, entryName);
    if (!existsSync(dest)) {
      await fs.rename(src, dest);
    }
  }

  // Ensure every standard subdirectory exists inside the migrated world
  for (const relDir of Object.values(CATEGORY_DIRS)) {
    await fs.mkdir(resolveWorldPath(migratedSlug, relDir), { recursive: true });
  }

  // Upgrade config.yaml in place with new optional multi-world fields
  const upgradedConfig = CampaignConfigSchema.parse({
    ...legacyRawConfig,
    kind: legacyRawConfig.kind ?? 'campaign',
    accent: legacyRawConfig.accent ?? 'amber',
  });
  await fs.writeFile(
    resolveWorldPath(migratedSlug, 'config.yaml'),
    yamlDump(upgradedConfig, { lineWidth: 100 }),
    'utf-8'
  );

  return migratedSlug;
}

async function runStudioInit(): Promise<void> {
  const root = getCampaignRoot();
  const worldsRoot = path.join(root, 'worlds');

  // Case A: Already multi-world initialized
  const existingWorlds = listValidWorldDirs(worldsRoot);
  if (existingWorlds.length > 0) {
    await ensureStudioDefaultWorld(existingWorlds);
    return;
  }

  await fs.mkdir(root, { recursive: true });

  // Case B: Legacy flat ./campaign/ directory detected -> lossless auto-migration
  const legacyEntries = detectLegacyEntries(root);
  if (legacyEntries.length > 0) {
    const migratedSlug = await migrateLegacyCampaign(root, legacyEntries);

    if (!existsSync(getWorldRoot(DEFAULT_TUTORIAL_WORLD_ID))) {
      await seedWorldFromTemplate(DEFAULT_TUTORIAL_WORLD_ID, 'tutorial-kelder-vol-ratten');
    }
    if (!existsSync(getWorldRoot(DEFAULT_SANDBOX_WORLD_ID))) {
      await seedWorldFromTemplate(DEFAULT_SANDBOX_WORLD_ID, 'sandbox');
    }

    await writeStudioConfigFile(migratedSlug);
    return;
  }

  // Case C: Fresh or empty (or NAS-metadata-only) directory -> seed Tutorial + Sandbox
  await fs.mkdir(worldsRoot, { recursive: true });
  await seedWorldFromTemplate(DEFAULT_TUTORIAL_WORLD_ID, 'tutorial-kelder-vol-ratten');
  await seedWorldFromTemplate(DEFAULT_SANDBOX_WORLD_ID, 'sandbox');
  await writeStudioConfigFile(DEFAULT_TUTORIAL_WORLD_ID);
}

export async function ensureStudioInitialized(): Promise<void> {
  const root = getCampaignRoot();
  const worldsRoot = path.join(root, 'worlds');
  const existingWorlds = listValidWorldDirs(worldsRoot);
  if (existingWorlds.length > 0 && existsSync(path.join(root, 'studio.yaml'))) {
    return;
  }
  let promise = initPromises.get(root);
  if (!promise) {
    promise = runStudioInit().finally(() => {
      initPromises.delete(root);
    });
    initPromises.set(root, promise);
  }
  await promise;
}

/** Backwards-compatible alias for routes/helpers expecting the old name. */
export const ensureCampaignSeeded = ensureStudioInitialized;
