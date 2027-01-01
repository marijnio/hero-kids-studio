import { NextResponse } from 'next/server';
import { getCampaignIndex } from '@/lib/campaign/store';
import { listWorlds, resolveRequestWorldId } from '@/lib/campaign/worlds';
import { getAiStatus } from '@/lib/ai';
import { isAuthEnabled } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const worldId = await resolveRequestWorldId(request);
    const [index, worlds] = await Promise.all([
      getCampaignIndex(worldId),
      listWorlds(),
    ]);
    return NextResponse.json({
      index,
      worlds,
      activeWorldId: worldId,
      aiStatus: getAiStatus(),
      authEnabled: isAuthEnabled(),
    });
  } catch (err) {
    console.error('GET /api/campaign failed:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load campaign.' },
      { status: 500 }
    );
  }
}
