import { NextResponse } from 'next/server';
import { z } from 'zod';
import { deleteMap, readMap, saveMap } from '@/lib/campaign/store';
import {
  MapArtModeSchema,
  MapGridSchema,
  MapKindSchema,
  MapPinSchema,
} from '@/lib/campaign/types';
import { PathSecurityError } from '@/lib/campaign/paths';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UpdateMapSchema = z.object({
  title: z.string().min(1).max(160),
  kind: MapKindSchema.default('overview'),
  artMode: MapArtModeSchema.default('color'),
  description: z.string().max(4000).default(''),
  environment: z.string().max(120).default(''),
  parentMapSlug: z.string().max(160).default(''),
  image: z.string().default(''),
  grid: z.preprocess((val) => (val && typeof val === 'object' ? val : {}), MapGridSchema),
  pins: z.array(MapPinSchema).default([]),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const worldId = await resolveRequestWorldId(request);
    const map = await readMap(slug, worldId);
    if (!map) {
      return NextResponse.json({ error: 'Map not found.' }, { status: 404 });
    }
    return NextResponse.json({ map });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to read map.' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const worldId = await resolveRequestWorldId(request);
    const body = await request.json();
    const parsed = UpdateMapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid map data.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const map = await saveMap(slug, parsed.data, worldId);
    return NextResponse.json({ map });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save map.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const worldId = await resolveRequestWorldId(request);
    const deleted = await deleteMap(slug, worldId);
    if (!deleted) {
      return NextResponse.json({ error: 'Map not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete map.' },
      { status: 500 }
    );
  }
}
