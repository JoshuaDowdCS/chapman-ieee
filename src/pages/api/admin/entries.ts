export const prerender = false;

import { isAuthenticated, unauthorized } from '../../../lib/admin/auth';
import { deleteEntry, listEntries, writeEntry } from '../../../lib/admin/store';
import { slugify, type CollectionName, type ContentEntry } from '../../../lib/admin/types';

function parseCollection(url: URL): CollectionName | null {
  const value = url.searchParams.get('collection');
  if (value === 'events' || value === 'conferences') return value;
  return null;
}

export async function GET({ request }: { request: Request }) {
  if (!isAuthenticated(request)) return unauthorized();
  const collection = parseCollection(new URL(request.url));
  if (!collection) {
    return Response.json({ error: 'collection=events|conferences required' }, { status: 400 });
  }
  const entries = await listEntries(collection);
  return Response.json({ entries });
}

export async function POST({ request }: { request: Request }) {
  if (!isAuthenticated(request)) return unauthorized();
  const collection = parseCollection(new URL(request.url));
  if (!collection) {
    return Response.json({ error: 'collection=events|conferences required' }, { status: 400 });
  }

  const body = (await request.json()) as Partial<ContentEntry>;
  const time = body.time?.trim() || '';
  if (
    !body.title?.trim() ||
    !body.date ||
    !time ||
    !body.location?.trim() ||
    !body.summary?.trim()
  ) {
    return Response.json(
      { error: 'title, date, time, location, and summary are required' },
      { status: 400 },
    );
  }
  if (!/^\d{2}:\d{2}$/.test(time)) {
    return Response.json({ error: 'time must be HH:mm (24-hour)' }, { status: 400 });
  }

  const endDate = body.endDate?.trim() || undefined;
  if (endDate && endDate < body.date) {
    return Response.json({ error: 'endDate must be on or after date' }, { status: 400 });
  }
  if (collection === 'events' && endDate) {
    return Response.json({ error: 'Campus events cannot have an endDate' }, { status: 400 });
  }

  const id = body.id?.trim() || slugify(body.title);
  if (!id) {
    return Response.json({ error: 'Could not create a slug from the title' }, { status: 400 });
  }

  const entry: ContentEntry = {
    id,
    title: body.title.trim(),
    date: body.date,
    ...(endDate ? { endDate } : {}),
    time,
    location: body.location.trim(),
    summary: body.summary.trim(),
    food: body.food?.trim() || '',
    upcoming: body.upcoming !== false,
  };

  await writeEntry(collection, entry);
  return Response.json({ ok: true, entry });
}

export async function PUT({ request }: { request: Request }) {
  return POST({ request });
}

export async function DELETE({ request }: { request: Request }) {
  if (!isAuthenticated(request)) return unauthorized();
  const url = new URL(request.url);
  const collection = parseCollection(url);
  const id = url.searchParams.get('id');
  if (!collection || !id) {
    return Response.json({ error: 'collection and id required' }, { status: 400 });
  }
  await deleteEntry(collection, id);
  return Response.json({ ok: true });
}
