import { NextResponse } from 'next/server';
import { verifyAdminCredentials, signAdminToken, ADMIN_EMAIL } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!password) {
      return NextResponse.json(
        { success: false, message: 'Password is required' },
        { status: 400 }
      );
    }

    const isValid = await verifyAdminCredentials(email, password);

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Invalid credentials. Access denied.' },
        { status: 401 }
      );
    }

    const token = signAdminToken();

    const response = NextResponse.json({
      success: true,
      message: 'Authentication successful',
      user: {
        email: ADMIN_EMAIL,
        role: 'admin',
      },
    });

    // Set secure httpOnly cookie
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error during login' },
      { status: 500 }
    );
  }
}
