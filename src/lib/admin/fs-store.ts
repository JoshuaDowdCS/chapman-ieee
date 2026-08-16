import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  parseFrontmatterMarkdown,
  toFrontmatterMarkdown,
  type CollectionName,
  type ContentEntry,
  type Officer,
} from './types';

function rootDir() {
  return process.cwd();
}

function officersPath() {
  return path.join(rootDir(), 'src/data/officers.json');
}

function collectionDir(collection: CollectionName) {
  return path.join(rootDir(), 'src/content', collection);
}

function entryPath(collection: CollectionName, id: string) {
  return path.join(collectionDir(collection), `${id}.md`);
}

export async function readOfficers(): Promise<Officer[]> {
  const raw = await readFile(officersPath(), 'utf8');
  return JSON.parse(raw) as Officer[];
}

export async function writeOfficers(officers: Officer[]) {
  const body = `${JSON.stringify(officers, null, 2)}\n`;
  await writeFile(officersPath(), body, 'utf8');
}

export async function listEntries(collection: CollectionName): Promise<ContentEntry[]> {
  const dir = collectionDir(collection);
  const files = await readdir(dir);
  const entries: ContentEntry[] = [];

  for (const file of files) {
    if (!file.endsWith('.md')) continue;
    const id = file.replace(/\.md$/, '');
    const raw = await readFile(path.join(dir, file), 'utf8');
    entries.push(parseFrontmatterMarkdown(id, raw));
  }

  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

export async function writeEntry(collection: CollectionName, entry: ContentEntry) {
  await mkdir(collectionDir(collection), { recursive: true });
  const body = toFrontmatterMarkdown(entry);
  await writeFile(entryPath(collection, entry.id), body, 'utf8');
}

export async function deleteEntry(collection: CollectionName, id: string) {
  await unlink(entryPath(collection, id));
}

export async function writeOfficerPhoto(filename: string, bytes: Uint8Array) {
  const dir = path.join(rootDir(), 'public/images/officers');
  await mkdir(dir, { recursive: true });
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, '-');
  await writeFile(path.join(dir, safe), bytes);
  return `/images/officers/${safe}`;
}
