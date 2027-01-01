import { NextResponse } from 'next/server';
import { z } from 'zod';
import { DOC_CATEGORIES, PathSecurityError } from '@/lib/campaign/paths';
import { copyItemToWorld, listWorlds } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CopyItemSchema = z.object({
  targetWorldId: z.string().min(1),
  itemType: z.enum(['doc', 'map']),
  category: z.enum(DOC_CATEGORIES).optional(),
  slug: z.string().min(1),
  includeChildMaps: z.boolean().optional().default(true),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ worldId: string }> }
) {
  const { worldId } = await context.params;
  try {
    const body = await request.json();
    const parsed = CopyItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Ongeldige kopieer-aanvraag.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await copyItemToWorld({
      sourceWorldId: worldId,
      targetWorldId: parsed.data.targetWorldId,
      itemType: parsed.data.itemType,
      category: parsed.data.category,
      slug: parsed.data.slug,
      includeChildMaps: parsed.data.includeChildMaps,
    });
    const worlds = await listWorlds();
    return NextResponse.json({ result, worlds }, { status: 201 });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Kopiëren naar wereld mislukt.' },
      { status: 400 }
    );
  }
}
