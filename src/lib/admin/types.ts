export type Officer = {
  name: string;
  role: string;
  photo: string;
  major: string;
};

export type ContentEntry = {
  id: string;
  title: string;
  date: string;
  /** Inclusive last day for multi-day conferences; omit for single-day. */
  endDate?: string;
  time: string;
  location: string;
  summary: string;
  food: string;
  upcoming: boolean;
};

export type CollectionName = 'events' | 'conferences';

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function toFrontmatterMarkdown(entry: Omit<ContentEntry, 'id'>) {
  const title = JSON.stringify(entry.title);
  const location = JSON.stringify(entry.location);
  const summary = JSON.stringify(entry.summary);
  const food = JSON.stringify(entry.food || '');
  const endDateLine = entry.endDate ? `endDate: ${entry.endDate}\n` : '';
  return `---
title: ${title}
date: ${entry.date}
${endDateLine}time: "${entry.time}"
location: ${location}
summary: ${summary}
food: ${food}
upcoming: ${entry.upcoming ? 'true' : 'false'}
---
`;
}

export function parseFrontmatterMarkdown(id: string, raw: string): ContentEntry {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    throw new Error(`Invalid markdown frontmatter for ${id}`);
  }

  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }

  return {
    id,
    title: data.title || id,
    date: data.date || '',
    ...(data.endDate ? { endDate: data.endDate } : {}),
    time: data.time || '',
    location: data.location || '',
    summary: data.summary || '',
    food: data.food || '',
    upcoming: data.upcoming !== 'false',
  };
}
