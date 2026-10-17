import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getDatabase,
  getSection,
  updateSection,
  addItem,
  updateItem,
  deleteItem,
  reorderItems,
} from '@/lib/db';
import { isAuthenticatedAdmin } from '@/lib/auth';

const ARRAY_COLLECTIONS = [
  'skills',
  'projects',
  'experience',
  'services',
  'testimonials',
  'process',
];

function triggerRevalidation() {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/project/[slug]', 'page');
    revalidatePath('/admin/dashboard');
  } catch (err) {
    console.warn('Revalidation warning:', err);
  }
}

export async function GET(request, { params }) {
  try {
    const { section } = params;

    if (section === 'all') {
      const allData = getDatabase();
      return NextResponse.json({ success: true, data: allData });
    }

    const data = await getSection(section);
    if (data === null || data === undefined) {
      return NextResponse.json(
        { success: false, message: `Section '${section}' not found` },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Error in GET /api/content/[section]:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const { section } = params;
    const body = await request.json();

    // Reorder action
    if (body.action === 'reorder' && Array.isArray(body.itemIds) && ARRAY_COLLECTIONS.includes(section)) {
      const reordered = await reorderItems(section, body.itemIds);
      triggerRevalidation();
      return NextResponse.json({ success: true, data: reordered });
    }

    // If an item id is provided, update that item specifically
    if (body.id && ARRAY_COLLECTIONS.includes(section)) {
      const updated = await updateItem(section, body.id, body);
      if (!updated) {
        return NextResponse.json(
          { success: false, message: `Item with id ${body.id} not found in ${section}` },
          { status: 404 }
        );
      }
      triggerRevalidation();
      return NextResponse.json({ success: true, data: updated });
    }

    // Otherwise update the entire section
    const updated = await updateSection(section, body);
    triggerRevalidation();
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error in PUT /api/content/[section]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update section content' },
      { status: 500 }
    );
  }
}

export async function POST(request, { params }) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const { section } = params;
    const body = await request.json();

    const newItem = await addItem(section, body);
    triggerRevalidation();
    return NextResponse.json({ success: true, data: newItem }, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/content/[section]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create item' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin session required.' },
        { status: 401 }
      );
    }

    const { section } = params;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Item ID is required for deletion' },
        { status: 400 }
      );
    }

    const deleted = await deleteItem(section, id);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Item not found or already deleted' },
        { status: 404 }
      );
    }

    triggerRevalidation();
    return NextResponse.json({
      success: true,
      message: `Item ${id} deleted successfully`,
    });
  } catch (error) {
    console.error('Error in DELETE /api/content/[section]:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete item' },
      { status: 500 }
    );
  }
}
