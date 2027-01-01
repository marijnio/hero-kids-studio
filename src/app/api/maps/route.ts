import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createMap, listMaps } from '@/lib/campaign/store';
import {
  MapArtModeSchema,
  MapGridSchema,
  MapKindSchema,
} from '@/lib/campaign/types';
import { PathSecurityError } from '@/lib/campaign/paths';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CreateMapSchema = z.object({
  title: z.string().min(1).max(160),
  image: z.string().default(''),
  slug: z.string().optional(),
  kind: MapKindSchema.optional(),
  artMode: MapArtModeSchema.optional(),
  description: z.string().max(4000).optional(),
  environment: z.string().max(120).optional(),
  parentMapSlug: z.string().max(160).optional(),
  grid: MapGridSchema.partial().optional(),
});

export async function GET(request: Request) {
  try {
    const worldId = await resolveRequestWorldId(request);
    const maps = await listMaps(worldId);
    return NextResponse.json({ maps });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to list maps.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const worldId = await resolveRequestWorldId(request);
    const body = await request.json();
    const parsed = CreateMapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid map payload.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const map = await createMap(parsed.data, worldId);
    return NextResponse.json({ map }, { status: 201 });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create map.' },
      { status: 500 }
    );
  }
}
