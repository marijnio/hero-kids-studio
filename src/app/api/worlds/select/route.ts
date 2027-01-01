import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PathSecurityError } from '@/lib/campaign/paths';
import { getCampaignIndex } from '@/lib/campaign/store';
import { WORLD_COOKIE_NAME, listWorlds, worldExists } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const SelectWorldSchema = z.object({
  worldId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = SelectWorldSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Ongeldige wereldkeuze.' }, { status: 400 });
    }

    const { worldId } = parsed.data;
    if (!(await worldExists(worldId))) {
      return NextResponse.json({ error: 'Wereld niet gevonden.' }, { status: 404 });
    }

    const [index, worlds] = await Promise.all([
      getCampaignIndex(worldId),
      listWorlds(),
    ]);

    const response = NextResponse.json({
      activeWorldId: worldId,
      index,
      worlds,
    });
    response.cookies.set(WORLD_COOKIE_NAME, worldId, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Kon niet wisselen van wereld.' },
      { status: 500 }
    );
  }
}
