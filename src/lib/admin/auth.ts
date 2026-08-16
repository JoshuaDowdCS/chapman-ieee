import { createHmac, timingSafeEqual } from 'node:crypto';

const COOKIE_NAME = 'chapman_ieee_admin';

function requiredPassword() {
  return import.meta.env.SITE_ADMIN_PASSWORD || process.env.SITE_ADMIN_PASSWORD || '';
}

function sessionToken() {
  const password = requiredPassword();
  if (!password) return '';
  return createHmac('sha256', password).update('chapman-ieee-admin-v1').digest('hex');
}

export function isAdminConfigured() {
  return Boolean(requiredPassword());
}

export function verifyPassword(password: string) {
  const expected = requiredPassword();
  if (!expected || !password) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function createSessionCookie() {
  const token = sessionToken();
  const secure = import.meta.env.PROD ? '; Secure' : '';
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secure}`;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function isAuthenticated(request: Request) {
  const token = sessionToken();
  if (!token) return false;
  const cookie = request.headers.get('cookie') || '';
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  const value = match?.[1];
  if (!value) return false;
  try {
    const a = Buffer.from(value);
    const b = Buffer.from(token);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function unauthorized() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}
