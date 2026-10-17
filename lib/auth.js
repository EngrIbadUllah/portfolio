import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Bcrypt hash for "Ibadse@0987654" generated with salt factor 10
const STORED_ADMIN_PASSWORD_HASH =
  process.env.ADMIN_PASSWORD_HASH ||
  '$2a$10$EelkRj66SSqDse8SAN6KnuNJE2kIaVUpSdu3wswb1LmXakhEO9H8K';

const JWT_SECRET =
  process.env.JWT_SECRET || 'ibadullah-portfolio-jwt-secret-key-2026-super-secure';

export const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'ibadullahse@gmail.com';

/**
 * Validates provided password against stored bcrypt hash
 */
export async function verifyAdminCredentials(email, password) {
  if (!password) return false;
  // If email is provided, check matching, else allow if password matches
  if (email && email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return false;
  }
  return bcrypt.compare(password, STORED_ADMIN_PASSWORD_HASH);
}

/**
 * Signs a JWT session token for the admin
 */
export function signAdminToken() {
  return jwt.sign(
    {
      role: 'admin',
      email: ADMIN_EMAIL,
      issuedAt: Date.now(),
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Verifies JWT token from request header or cookie
 */
export function verifyAdminToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/**
 * Extracts and verifies token from request (cookies or Authorization header)
 */
export function isAuthenticatedAdmin(request) {
  // Check cookie
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(/admin_token=([^;]+)/);
  let token = match ? match[1] : null;

  // Check Authorization header fallback
  if (!token) {
    const authHeader = request.headers.get('authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  if (!token) return false;
  const decoded = verifyAdminToken(token);
  return Boolean(decoded && decoded.role === 'admin');
}
