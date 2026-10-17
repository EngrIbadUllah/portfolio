import { NextResponse } from 'next/server';
import { createBackup, getBackups, restoreBackup, getDatabase } from '@/lib/db';
import { isAuthenticatedAdmin } from '@/lib/auth';

export async function GET(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'export') {
      const db = getDatabase();
      return new NextResponse(JSON.stringify(db, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Content-Disposition': `attachment; filename="ibadullah-tech-backup-${Date.now()}.json"`,
        },
      });
    }

    const backups = await getBackups();
    return NextResponse.json({ success: true, data: backups });
  } catch (error) {
    console.error('Error fetching backups:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch backups' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const note = body.note || 'Manual snapshot';

    const backup = await createBackup(note);
    return NextResponse.json({
      success: true,
      message: 'Backup created successfully',
      data: backup,
    });
  } catch (error) {
    console.error('Error creating backup:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create backup snapshot' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    if (!body.backupId) {
      return NextResponse.json(
        { success: false, message: 'backupId is required to restore' },
        { status: 400 }
      );
    }

    const result = await restoreBackup(body.backupId);

    try {
      const { revalidatePath } = await import('next/cache');
      revalidatePath('/', 'layout');
      revalidatePath('/');
      revalidatePath('/admin/dashboard');
    } catch (e) {}

    return NextResponse.json({
      success: true,
      message: 'Backup snapshot restored successfully',
      data: result,
    });
  } catch (error) {
    console.error('Error restoring backup:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to restore backup' },
      { status: 500 }
    );
  }
}
