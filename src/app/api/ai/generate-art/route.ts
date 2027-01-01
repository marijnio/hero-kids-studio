import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AiNotConfiguredError, AiProviderError, generateImage } from '@/lib/ai';
import { composeArtPrompt } from '@/lib/ai-context';
import { getWorldAssetFilePath, isValidCategory, slugify } from '@/lib/campaign/paths';
import { readConfig, readDoc, readMap, saveDoc, saveMap } from '@/lib/campaign/store';
import { MapArtModeSchema, MapKindSchema } from '@/lib/campaign/types';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';
import { chooseImageAspectRatio } from '@/lib/maps/grid';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const GenerateArtSchema = z.object({
  targetType: z.enum(['doc', 'map']).default('doc'),
  category: z.string().optional(),
  slug: z.string().min(1),
  name: z.string().optional(),
  description: z.string().optional(),
  customPromptOverride: z.string().optional(),
  mapKind: MapKindSchema.optional(),
  artMode: MapArtModeSchema.optional(),
  environment: z.string().optional(),
  gridColumns: z.number().int().min(3).max(40).optional(),
  gridRows: z.number().int().min(3).max(40).optional(),
});

export async function POST(request: Request) {
  let composedPrompt = '';
  try {
    const body = await request.json();
    const parsed = GenerateArtSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid art generation payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const worldId = await resolveRequestWorldId(request);
    const config = await readConfig(worldId);
    const { targetType, slug, category, customPromptOverride } = parsed.data;
    const isMap = targetType === 'map';

    let entityName = parsed.data.name || slug;
    let description = parsed.data.description || '';
    const existingMap = isMap ? await readMap(slug, worldId) : null;

    const effectiveMapKind = parsed.data.mapKind ?? existingMap?.kind ?? 'overview';
    const effectiveArtMode = parsed.data.artMode ?? existingMap?.artMode ?? 'color';
    const effectiveEnvironment = parsed.data.environment ?? existingMap?.environment ?? '';
    const effectiveGridColumns = parsed.data.gridColumns ?? existingMap?.grid.columns ?? 10;
    const effectiveGridRows = parsed.data.gridRows ?? existingMap?.grid.rows ?? 7;

    if (isMap) {
      if (existingMap) {
        entityName = parsed.data.name || existingMap.title;
        description = parsed.data.description ?? existingMap.description ?? '';
      }
    } else if (category && isValidCategory(category)) {
      const doc = await readDoc(category, slug, worldId);
      if (doc) {
        entityName = parsed.data.name || doc.displayTitle;
        description = parsed.data.description ?? doc.content;
      }
    }

    composedPrompt =
      customPromptOverride?.trim() ||
      composeArtPrompt({
        artStylePrompt: config.art_style_prompt,
        name: entityName,
        category: isMap ? 'maps' : category || 'creatures',
        description,
        isMap,
        mapKind: effectiveMapKind,
        artMode: effectiveArtMode,
        environment: effectiveEnvironment,
        gridColumns: effectiveGridColumns,
        gridRows: effectiveGridRows,
      });

    const imageDims = isMap
      ? effectiveMapKind === 'battlemap'
        ? chooseImageAspectRatio(effectiveGridColumns, effectiveGridRows)
        : { size: 'landscape' as const, aspectRatio: '4:3' as const }
      : { size: 'square' as const, aspectRatio: '1:1' as const };

    const imageBuffer = await generateImage({
      prompt: composedPrompt,
      size: imageDims.size,
      aspectRatio: imageDims.aspectRatio,
    });

    const safeSlug = slugify(slug);
    const filename = `${safeSlug}.png`;
    const assetPath = getWorldAssetFilePath(worldId, filename);
    await fs.mkdir(path.dirname(assetPath), { recursive: true });
    await fs.writeFile(assetPath, imageBuffer);

    const diskImageUrl = `/api/assets/${filename}`;
    const scopedImageUrl = `/api/worlds/${encodeURIComponent(worldId)}/assets/${filename}`;

    // Update frontmatter or map YAML automatically without wiping map metadata
    if (isMap && existingMap) {
      await saveMap(
        slug,
        {
          title: existingMap.title,
          kind: existingMap.kind,
          artMode: existingMap.artMode,
          description: existingMap.description,
          environment: existingMap.environment,
          parentMapSlug: existingMap.parentMapSlug,
          image: diskImageUrl,
          grid: existingMap.grid,
          pins: existingMap.pins,
        },
        worldId
      );
    } else if (category && isValidCategory(category)) {
      const existingDoc = await readDoc(category, slug, worldId);
      if (existingDoc) {
        await saveDoc(
          category,
          existingDoc.slug,
          { ...existingDoc.frontmatter, image: diskImageUrl },
          existingDoc.content,
          worldId
        );
      }
    }

    return NextResponse.json({
      filename,
      imageUrl: `${scopedImageUrl}?v=${Date.now()}`,
      rawImageUrl: scopedImageUrl,
      diskImageUrl,
      composedPrompt,
    });
  } catch (err) {
    if (err instanceof AiNotConfiguredError) {
      return NextResponse.json(
        {
          code: err.code,
          error: err.message,
          composedPrompt,
        },
        { status: 503 }
      );
    }
    if (err instanceof AiProviderError) {
      return NextResponse.json(
        { error: err.message, composedPrompt },
        { status: err.status && err.status >= 400 && err.status < 600 ? err.status : 502 }
      );
    }
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'Image generation failed.',
        composedPrompt,
      },
      { status: 500 }
    );
  }
}
