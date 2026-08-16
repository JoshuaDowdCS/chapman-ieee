export const prerender = false;

import {
  clearSessionCookie,
  createSessionCookie,
  isAdminConfigured,
  isAuthenticated,
  unauthorized,
  verifyPassword,
} from '../../../lib/admin/auth';
import { storageMode } from '../../../lib/admin/store';

export async function GET({ request }: { request: Request }) {
  if (!isAdminConfigured()) {
    return Response.json(
      { authenticated: false, configured: false, error: 'SITE_ADMIN_PASSWORD is not set' },
      { status: 503 },
    );
  }

  return Response.json({
    authenticated: isAuthenticated(request),
    configured: true,
    storage: storageMode(),
  });
}

export async function POST({ request }: { request: Request }) {
  if (!isAdminConfigured()) {
    return Response.json({ error: 'SITE_ADMIN_PASSWORD is not set' }, { status: 503 });
  }

  const body = (await request.json()) as { password?: string; action?: string };

  if (body.action === 'logout') {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': clearSessionCookie(),
      },
    });
  }

  if (!verifyPassword(body.password || '')) {
    return unauthorized();
  }

  return new Response(JSON.stringify({ ok: true, storage: storageMode() }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': createSessionCookie(),
    },
  });
}
