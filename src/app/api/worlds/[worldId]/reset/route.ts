import { NextResponse } from 'next/server';
import { PathSecurityError } from '@/lib/campaign/paths';
import { getCampaignIndex } from '@/lib/campaign/store';
import { listWorlds, resetWorld, worldExists } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(
  _request: Request,
  context: { params: Promise<{ worldId: string }> }
) {
  const { worldId } = await context.params;
  try {
    if (!(await worldExists(worldId))) {
      return NextResponse.json({ error: 'Wereld niet gevonden.' }, { status: 404 });
    }
    const world = await resetWorld(worldId);
    const [index, worlds] = await Promise.all([
      getCampaignIndex(worldId),
      listWorlds(),
    ]);
    return NextResponse.json({ world, index, worlds });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Kon wereld niet resetten.' },
      { status: 400 }
    );
  }
}
