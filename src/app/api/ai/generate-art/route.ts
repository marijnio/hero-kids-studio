import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AiNotConfiguredError, AiProviderError, generateImage } from '@/lib/ai';
import { composeArtPrompt } from '@/lib/ai-context';
import { getAssetFilePath, isValidCategory, slugify } from '@/lib/campaign/paths';
import { readConfig, readDoc, readMap, saveDoc, saveMap } from '@/lib/campaign/store';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const GenerateArtSchema = z.object({
  targetType: z.enum(['doc', 'map']).default('doc'),
  category: z.string().optional(),
  slug: z.string().min(1),
  name: z.string().optional(),
  description: z.string().optional(),
  customPromptOverride: z.string().optional(),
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

    const config = await readConfig();
    const { targetType, slug, category, customPromptOverride } = parsed.data;
    const isMap = targetType === 'map';

    let entityName = parsed.data.name || slug;
    let description = parsed.data.description || '';

    if (isMap) {
      const map = await readMap(slug);
      if (map) {
        entityName = parsed.data.name || map.title;
      }
    } else if (category && isValidCategory(category)) {
      const doc = await readDoc(category, slug);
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
      });

    const imageBuffer = await generateImage({
      prompt: composedPrompt,
      size: isMap ? 'landscape' : 'square',
    });

    const safeSlug = slugify(slug);
    const filename = `${safeSlug}.png`;
    const assetPath = getAssetFilePath(filename);
    await fs.mkdir(path.dirname(assetPath), { recursive: true });
    await fs.writeFile(assetPath, imageBuffer);

    const imageUrl = `/api/assets/${filename}`;

    // Update frontmatter or map YAML automatically
    if (isMap) {
      const existingMap = await readMap(slug);
      if (existingMap) {
        await saveMap(slug, {
          title: existingMap.title,
          image: imageUrl,
          pins: existingMap.pins,
        });
      }
    } else if (category && isValidCategory(category)) {
      const existingDoc = await readDoc(category, slug);
      if (existingDoc) {
        await saveDoc(
          category,
          existingDoc.slug,
          { ...existingDoc.frontmatter, image: imageUrl },
          existingDoc.content
        );
      }
    }

    return NextResponse.json({
      filename,
      imageUrl: `${imageUrl}?v=${Date.now()}`,
      rawImageUrl: imageUrl,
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
