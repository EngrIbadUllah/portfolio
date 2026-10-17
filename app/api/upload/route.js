import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAuthenticatedAdmin } from '@/lib/auth';
import { addMedia } from '@/lib/db';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'image/gif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
];

const MAX_FILE_SIZE = 8 * 1024 * 1024; // 8MB

export async function POST(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const customAlt = formData.get('alt') || '';

    if (!file || typeof file === 'string') {
      return NextResponse.json(
        { success: false, message: 'No valid file uploaded' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid file type: ${file.type}. Allowed types: JPEG, PNG, WEBP, SVG, GIF, ICO.`,
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: `File size exceeds 8MB limit (file size: ${(file.size / (1024 * 1024)).toFixed(2)}MB)`,
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Clean filename
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const filename = `${Date.now()}_${safeName}`;
    const filePath = path.join(uploadsDir, filename);

    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${filename}`;

    // Auto-register in Media Library
    const mediaEntry = await addMedia({
      url: publicUrl,
      name: file.name,
      size: file.size,
      type: file.type,
      alt: customAlt || file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
    });

    try {
      const { revalidatePath } = await import('next/cache');
      revalidatePath('/', 'layout');
      revalidatePath('/admin/dashboard');
    } catch (e) {}

    return NextResponse.json({
      success: true,
      url: publicUrl,
      media: mediaEntry,
      message: 'File uploaded and added to Media Library successfully.',
    });
  } catch (error) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to upload image' },
      { status: 500 }
    );
  }
}
