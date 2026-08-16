export const prerender = false;

import { isAuthenticated, unauthorized } from '../../../lib/admin/auth';
import { readOfficers, writeOfficerPhoto, writeOfficers } from '../../../lib/admin/store';
import type { Officer } from '../../../lib/admin/types';

export async function GET({ request }: { request: Request }) {
  if (!isAuthenticated(request)) return unauthorized();
  const officers = await readOfficers();
  return Response.json({ officers });
}

export async function PUT({ request }: { request: Request }) {
  if (!isAuthenticated(request)) return unauthorized();

  const body = (await request.json()) as { officers?: Officer[] };
  if (!Array.isArray(body.officers)) {
    return Response.json({ error: 'officers array required' }, { status: 400 });
  }

  for (const officer of body.officers) {
    if (!officer.name?.trim() || !officer.role?.trim()) {
      return Response.json({ error: 'Each officer needs a name and role' }, { status: 400 });
    }
  }

  await writeOfficers(body.officers);
  return Response.json({ ok: true, officers: body.officers });
}

export async function POST({ request }: { request: Request }) {
  if (!isAuthenticated(request)) return unauthorized();

  const body = (await request.json()) as {
    filename?: string;
    dataBase64?: string;
  };

  if (!body.filename || !body.dataBase64) {
    return Response.json({ error: 'filename and dataBase64 required' }, { status: 400 });
  }

  const bytes = Buffer.from(body.dataBase64, 'base64');
  if (bytes.byteLength > 2_000_000) {
    return Response.json({ error: 'Photo must be under 2MB' }, { status: 400 });
  }

  const photo = await writeOfficerPhoto(body.filename, bytes);
  return Response.json({ ok: true, photo });
}
