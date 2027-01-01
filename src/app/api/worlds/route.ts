import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PathSecurityError } from '@/lib/campaign/paths';
import { WORLD_TEMPLATES_META } from '@/lib/campaign/seed-templates';
import {
  WorldAccentSchema,
  WorldKindSchema,
  WorldTemplateIdSchema,
} from '@/lib/campaign/types';
import {
  WORLD_COOKIE_NAME,
  createWorld,
  listWorlds,
  readStudioConfig,
  resolveRequestWorldId,
} from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const CreateWorldSchema = z.object({
  mode: z.union([WorldTemplateIdSchema, z.literal('clone')]),
  title: z.string().min(1, 'Vul een naam in.').max(120),
  slug: z.string().optional(),
  description: z.string().max(400).optional(),
  kind: WorldKindSchema.optional(),
  accent: WorldAccentSchema.optional(),
  art_style_prompt: z.string().max(600).optional(),
  sourceWorldId: z.string().optional(),
  selectAfterCreate: z.boolean().optional().default(true),
});

export async function GET(request: Request) {
  try {
    const [worlds, activeWorldId, studioCfg] = await Promise.all([
      listWorlds(),
      resolveRequestWorldId(request),
      readStudioConfig(),
    ]);
    return NextResponse.json({
      worlds,
      activeWorldId,
      defaultWorldId: studioCfg.default_world,
      templates: WORLD_TEMPLATES_META,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Kon werelden niet laden.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateWorldSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Ongeldige wereldgegevens.', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const world = await createWorld(parsed.data);
    const worlds = await listWorlds();
    const activeWorldId = parsed.data.selectAfterCreate
      ? world.id
      : await resolveRequestWorldId(request);

    const response = NextResponse.json(
      { world, worlds, activeWorldId },
      { status: 201 }
    );
    if (parsed.data.selectAfterCreate) {
      response.cookies.set(WORLD_COOKIE_NAME, world.id, {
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
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Kon wereld niet aanmaken.' },
      { status: 500 }
    );
  }
}
