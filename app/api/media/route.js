import { NextResponse } from 'next/server';
import { getMedia, addMedia, updateMedia, deleteMedia } from '@/lib/db';
import { isAuthenticatedAdmin } from '@/lib/auth';

export async function GET() {
  try {
    const media = await getMedia();
    return NextResponse.json({ success: true, data: media });
  } catch (error) {
    console.error('Error fetching media:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch media assets' },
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

    const body = await request.json();
    if (!body.url) {
      return NextResponse.json(
        { success: false, message: 'Media URL is required' },
        { status: 400 }
      );
    }

    const mediaEntry = await addMedia({
      url: body.url,
      name: body.name || body.url.split('/').pop(),
      alt: body.alt || '',
      size: body.size || 0,
      type: body.type || 'image/png',
    });

    return NextResponse.json({ success: true, data: mediaEntry }, { status: 201 });
  } catch (error) {
    console.error('Error adding media:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to add media asset' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    if (!body.id) {
      return NextResponse.json(
        { success: false, message: 'Media ID is required' },
        { status: 400 }
      );
    }

    const updated = await updateMedia(body.id, {
      alt: body.alt,
      name: body.name,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'Media asset not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error updating media:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update media asset' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Media ID is required' },
        { status: 400 }
      );
    }

    const deleted = await deleteMedia(id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Media asset not found or already deleted' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Media ${id} removed successfully`,
    });
  } catch (error) {
    console.error('Error deleting media:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete media asset' },
      { status: 500 }
    );
  }
}
