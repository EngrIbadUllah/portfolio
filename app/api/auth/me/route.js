import { NextResponse } from 'next/server';
import { isAuthenticatedAdmin, ADMIN_EMAIL } from '@/lib/auth';

export async function GET(request) {
  const isAuth = isAuthenticatedAdmin(request);

  if (!isAuth) {
    return NextResponse.json(
      { authenticated: false, message: 'Unauthenticated' },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      email: ADMIN_EMAIL,
      role: 'admin',
    },
  });
}
