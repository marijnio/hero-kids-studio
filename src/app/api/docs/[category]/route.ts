import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidCategory, PathSecurityError } from '@/lib/campaign/paths';
import { createDoc, getCampaignIndex } from '@/lib/campaign/store';
import { createDefaultFrontmatter } from '@/lib/campaign/types';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CreateDocSchema = z.object({
  title: z.string().min(1).max(160),
  slug: z.string().optional(),
  frontmatter: z.record(z.string(), z.unknown()).optional(),
  content: z.string().optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ category: string }> }
) {
  const { category } = await context.params;
  if (!isValidCategory(category)) {
    return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
  }
  try {
    const worldId = await resolveRequestWorldId(request);
    const index = await getCampaignIndex(worldId);
    return NextResponse.json({ docs: index.byCategory[category] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to list documents.' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ category: string }> }
) {
  const { category } = await context.params;
  if (!isValidCategory(category)) {
    return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
  }
  try {
    const worldId = await resolveRequestWorldId(request);
    const body = await request.json();
    const parsed = CreateDocSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid document payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const index = await getCampaignIndex(worldId);
    const extraDefaults: Record<string, unknown> = {};
    if (category === 'sessions' && parsed.data.frontmatter?.session_number === undefined) {
      const maxNum = index.byCategory.sessions.reduce(
        (max, s) => Math.max(max, Number(s.frontmatter.session_number ?? 0)),
        0
      );
      extraDefaults.session_number = maxNum + 1;
    }

    const frontmatter = createDefaultFrontmatter(category, parsed.data.title, {
      ...extraDefaults,
      ...(parsed.data.frontmatter ?? {}),
    });
    const defaultBody =
      parsed.data.content ??
      (category === 'sessions'
        ? `# ${parsed.data.title}\n\n## Introductie (Voorlezen)\n\n## Bijzonderheden\n\n## Bekwaamheidstoetsen\n\n## Monsters & Schaling\n\n## Tactieken & Uitkomst\n`
        : `# ${parsed.data.title}\n\nBeschrijf hier uiterlijk, verhaalhaakjes en bijzonderheden.\n`);

    const doc = await createDoc(
      category,
      parsed.data.title,
      frontmatter,
      defaultBody,
      parsed.data.slug,
      worldId
    );
    return NextResponse.json({ doc }, { status: 201 });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create document.' },
      { status: 500 }
    );
  }
}
