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
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const map = await readMap(slug);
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
    const body = await request.json();
    const parsed = UpdateMapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid map data.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const map = await saveMap(slug, parsed.data);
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
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  try {
    const deleted = await deleteMap(slug);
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
