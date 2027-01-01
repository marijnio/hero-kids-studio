import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PathSecurityError } from '@/lib/campaign/paths';
import { readConfig } from '@/lib/campaign/store';
import { WorldAccentSchema, WorldKindSchema } from '@/lib/campaign/types';
import {
  WORLD_COOKIE_NAME,
  deleteWorld,
  getWorldSummary,
  listWorlds,
  parseCookieValue,
  updateWorldMeta,
  worldExists,
} from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const UpdateWorldSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  description: z.string().max(400).optional(),
  kind: WorldKindSchema.optional(),
  accent: WorldAccentSchema.optional(),
  setAsDefault: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ worldId: string }> }
) {
  const { worldId } = await context.params;
  try {
    if (!(await worldExists(worldId))) {
      return NextResponse.json({ error: 'Wereld niet gevonden.' }, { status: 404 });
    }
    const [world, config] = await Promise.all([
      getWorldSummary(worldId),
      readConfig(worldId),
    ]);
    return NextResponse.json({ world, config });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Kon wereld niet laden.' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ worldId: string }> }
) {
  const { worldId } = await context.params;
  try {
    if (!(await worldExists(worldId))) {
      return NextResponse.json({ error: 'Wereld niet gevonden.' }, { status: 404 });
    }
    const body = await request.json();
    const parsed = UpdateWorldSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Ongeldige wereldgegevens.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const world = await updateWorldMeta(worldId, parsed.data);
    const worlds = await listWorlds();
    return NextResponse.json({ world, worlds });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Kon wereld niet bijwerken.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ worldId: string }> }
) {
  const { worldId } = await context.params;
  try {
    const result = await deleteWorld(worldId);
    const worlds = await listWorlds();
    const response = NextResponse.json({
      ok: true,
      fallbackWorldId: result.fallbackWorldId,
      worlds,
    });
    const cookieWorld = parseCookieValue(request.headers.get('cookie'), WORLD_COOKIE_NAME);
    if (!cookieWorld || cookieWorld === worldId) {
      response.cookies.set(WORLD_COOKIE_NAME, result.fallbackWorldId, {
        path: '/',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return response;
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : 'Kon wereld niet verwijderen.';
    const status = message.includes('laatst overgebleven') ? 409 : message.includes('niet gevonden') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
