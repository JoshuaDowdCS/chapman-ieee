import * as fsStore from './fs-store';
import * as githubStore from './github-store';
import type { CollectionName, ContentEntry, Officer } from './types';

function useGithub() {
  // Prefer GitHub whenever configured so local testing of the prod path works too.
  // Fall back to filesystem for local edits without GitHub credentials.
  if (githubStore.githubConfigured()) return true;
  if (process.env.VERCEL) {
    throw new Error(
      'GITHUB_TOKEN / GITHUB_OWNER / GITHUB_REPO must be set on Vercel for /update-site saves.',
    );
  }
  return false;
}

export async function readOfficers(): Promise<Officer[]> {
  return useGithub() ? githubStore.readOfficers() : fsStore.readOfficers();
}

export async function writeOfficers(officers: Officer[]) {
  return useGithub() ? githubStore.writeOfficers(officers) : fsStore.writeOfficers(officers);
}

export async function listEntries(collection: CollectionName): Promise<ContentEntry[]> {
  return useGithub() ? githubStore.listEntries(collection) : fsStore.listEntries(collection);
}

export async function writeEntry(collection: CollectionName, entry: ContentEntry) {
  return useGithub() ? githubStore.writeEntry(collection, entry) : fsStore.writeEntry(collection, entry);
}

export async function deleteEntry(collection: CollectionName, id: string) {
  return useGithub()
    ? githubStore.deleteEntry(collection, id)
    : fsStore.deleteEntry(collection, id);
}

export async function writeOfficerPhoto(filename: string, bytes: Uint8Array) {
  return useGithub()
    ? githubStore.writeOfficerPhoto(filename, bytes)
    : fsStore.writeOfficerPhoto(filename, bytes);
}

export function storageMode() {
  return githubStore.githubConfigured() ? 'github' : 'filesystem';
}
