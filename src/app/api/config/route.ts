import { NextResponse } from 'next/server';
import { readConfig, writeConfig } from '@/lib/campaign/store';
import { CampaignConfigSchema } from '@/lib/campaign/types';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: Request) {
  try {
    const worldId = await resolveRequestWorldId(request);
    const config = await readConfig(worldId);
    return NextResponse.json({ config });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to read config.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const worldId = await resolveRequestWorldId(request);
    const body = await request.json();
    const parsed = CampaignConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid config data.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const config = await writeConfig(parsed.data, worldId);
    return NextResponse.json({ config });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save config.' },
      { status: 500 }
    );
  }
}
