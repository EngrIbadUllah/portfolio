import { NextResponse } from 'next/server';
import { addMessage, toggleMessageRead, deleteMessage, getDatabase } from '@/lib/db';
import { isAuthenticatedAdmin } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, message, subject, service } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { success: false, message: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    const savedMessage = await addMessage({ name, email, message, subject, service });

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been delivered to Ibad Ullah.',
      data: savedMessage,
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to process contact form submission.' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const db = getDatabase();
    return NextResponse.json({
      success: true,
      messages: db.messages || [],
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to retrieve messages.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Message ID is required.' },
        { status: 400 }
      );
    }

    const updated = await toggleMessageRead(id);
    return NextResponse.json({ success: true, message: updated });
  } catch (error) {
    console.error('Error updating message status:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to toggle message status.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    if (!isAuthenticatedAdmin(request)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Message ID is required.' },
        { status: 400 }
      );
    }

    await deleteMessage(id);
    return NextResponse.json({ success: true, message: 'Message deleted.' });
  } catch (error) {
    console.error('Error deleting message:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete message.' },
      { status: 500 }
    );
  }
}
