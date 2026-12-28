import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
};

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Зургийн файл сонгоно уу.' }, { status: 400 });
    }

    const ext = ALLOWED_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: 'Зөвхөн PNG, JPG, WEBP эсвэл SVG зураг байршуулах боломжтой.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Файлын хэмжээ 8MB-аас бага байх ёстой.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (process.env.VERCEL) {
      if (file.size > 2 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'Cloud орчинд зургийн хэмжээ 2MB-аас бага байх ёстой.' },
          { status: 400 }
        );
      }
      const dataUrl = `data:${file.type};base64,${buffer.toString('base64')}`;
      return NextResponse.json(
        {
          ok: true,
          url: dataUrl,
          filename: file.name,
          sizeBytes: file.size,
        },
        { status: 201 }
      );
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(uploadDir, { recursive: true });

    const filename = `custom-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    const fullPath = path.join(uploadDir, filename);
    await fs.writeFile(fullPath, buffer);

    return NextResponse.json(
      {
        ok: true,
        url: `/uploads/${filename}`,
        filename,
        sizeBytes: file.size,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: `Файл байршуулахад алдаа гарлаа: ${(err as Error).message}` },
      { status: 500 }
    );
  }
}
