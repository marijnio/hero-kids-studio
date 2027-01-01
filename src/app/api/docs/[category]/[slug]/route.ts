import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isValidCategory, PathSecurityError } from '@/lib/campaign/paths';
import { appendToDoc, deleteDoc, readDoc, saveDoc } from '@/lib/campaign/store';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UpdateDocSchema = z.union([
  z.object({
    mode: z.literal('append'),
    appendMarkdown: z.string().min(1),
  }),
  z.object({
    mode: z.literal('replace').optional(),
    frontmatter: z.record(z.string(), z.unknown()),
    content: z.string(),
  }),
]);

export async function GET(
  request: Request,
  context: { params: Promise<{ category: string; slug: string }> }
) {
  const { category, slug } = await context.params;
  if (!isValidCategory(category)) {
    return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
  }
  try {
    const worldId = await resolveRequestWorldId(request);
    const doc = await readDoc(category, slug, worldId);
    if (!doc) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }
    return NextResponse.json({ doc });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load document.' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ category: string; slug: string }> }
) {
  const { category, slug } = await context.params;
  if (!isValidCategory(category)) {
    return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
  }
  try {
    const worldId = await resolveRequestWorldId(request);
    const body = await request.json();
    const parsed = UpdateDocSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid update payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    if (parsed.data.mode === 'append') {
      const updated = await appendToDoc(
        category,
        slug,
        parsed.data.appendMarkdown,
        worldId
      );
      if (!updated) {
        return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
      }
      return NextResponse.json({ doc: updated });
    }
    const updated = await saveDoc(
      category,
      slug,
      parsed.data.frontmatter,
      parsed.data.content,
      worldId
    );
    return NextResponse.json({ doc: updated });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save document.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ category: string; slug: string }> }
) {
  const { category, slug } = await context.params;
  if (!isValidCategory(category)) {
    return NextResponse.json({ error: 'Invalid category.' }, { status: 400 });
  }
  try {
    const worldId = await resolveRequestWorldId(request);
    const deleted = await deleteDoc(category, slug, worldId);
    if (!deleted) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete document.' },
      { status: 500 }
    );
  }
}
