import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getWorldAssetFilePath, slugify } from '@/lib/campaign/paths';
import { resolveRequestWorldId } from '@/lib/campaign/worlds';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
};

export async function POST(request: Request) {
  try {
    const worldId = await resolveRequestWorldId(request);
    const formData = await request.formData();
    const file = formData.get('file');
    const preferredSlug = formData.get('slug');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Missing image file.' }, { status: 400 });
    }
    const ext = ALLOWED_MIME[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload a PNG, JPG, or WebP image.' },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds the 10 MB upload limit.' },
        { status: 400 }
      );
    }

    const baseName =
      typeof preferredSlug === 'string' && preferredSlug.trim()
        ? slugify(preferredSlug)
        : slugify(path.basename(file.name, path.extname(file.name)));
    const fileName = `${baseName}${ext}`;
    const targetPath = getWorldAssetFilePath(worldId, fileName);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(targetPath, buffer);

    return NextResponse.json({
      filename: fileName,
      url: `/api/worlds/${encodeURIComponent(worldId)}/assets/${fileName}`,
      diskUrl: `/api/assets/${fileName}`,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed.' },
      { status: 500 }
    );
  }
}
