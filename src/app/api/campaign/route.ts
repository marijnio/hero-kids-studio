import { NextResponse } from 'next/server';
import { getCampaignIndex } from '@/lib/campaign/store';
import { getAiStatus } from '@/lib/ai';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const index = await getCampaignIndex();
    return NextResponse.json({ index, aiStatus: getAiStatus() });
  } catch (err) {
    console.error('GET /api/campaign failed:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load campaign.' },
      { status: 500 }
    );
  }
}
