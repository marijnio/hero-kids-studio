import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getWorldAssetFilePath, PathSecurityError } from '@/lib/campaign/paths';
import { worldExists } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MIME_TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ worldId: string; path: string[] }> }
) {
  const { worldId, path: segments } = await context.params;
  try {
    if (!(await worldExists(worldId))) {
      return NextResponse.json({ error: 'World not found.' }, { status: 404 });
    }
    const targetPath = getWorldAssetFilePath(worldId, ...segments);
    const data = await fs.readFile(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Cache-Control': 'no-store, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
    };
    if (ext === '.svg') {
      headers['Content-Security-Policy'] =
        "default-src 'none'; style-src 'unsafe-inline'; sandbox";
    }

    return new NextResponse(data, {
      status: 200,
      headers,
    });
  } catch (err) {
    if (err instanceof PathSecurityError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return NextResponse.json({ error: 'Asset not found.' }, { status: 404 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to serve asset.' },
      { status: 500 }
    );
  }
}
