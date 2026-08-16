import {
  parseFrontmatterMarkdown,
  toFrontmatterMarkdown,
  type CollectionName,
  type ContentEntry,
  type Officer,
} from './types';

type GhFile = {
  content: string;
  sha: string;
};

function config() {
  const token = process.env.GITHUB_TOKEN || import.meta.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_OWNER || import.meta.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO || import.meta.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || import.meta.env.GITHUB_BRANCH || 'main';

  if (!token || !owner || !repo) {
    throw new Error(
      'GitHub is not configured. Set GITHUB_TOKEN, GITHUB_OWNER, and GITHUB_REPO on Vercel.',
    );
  }

  return { token, owner, repo, branch };
}

function apiBase(owner: string, repo: string) {
  return `https://api.github.com/repos/${owner}/${repo}/contents`;
}

async function ghFetch(url: string, init: RequestInit = {}) {
  const { token } = config();
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.headers || {}),
    },
  });
  return response;
}

async function getFile(filePath: string): Promise<GhFile> {
  const { owner, repo, branch } = config();
  const response = await ghFetch(`${apiBase(owner, repo)}/${filePath}?ref=${branch}`);
  if (!response.ok) {
    throw new Error(`GitHub read failed for ${filePath}: ${response.status}`);
  }
  const data = (await response.json()) as { content: string; encoding: string; sha: string };
  const content = Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf8');
  return { content, sha: data.sha };
}

async function putFile(filePath: string, content: string, message: string, sha?: string) {
  const { owner, repo, branch } = config();
  const body: Record<string, string> = {
    message,
    content: Buffer.from(content, 'utf8').toString('base64'),
    branch,
  };
  if (sha) body.sha = sha;

  const response = await ghFetch(`${apiBase(owner, repo)}/${filePath}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub write failed for ${filePath}: ${response.status} ${text}`);
  }
}

async function putBinary(filePath: string, bytes: Uint8Array, message: string, sha?: string) {
  const { owner, repo, branch } = config();
  const body: Record<string, string> = {
    message,
    content: Buffer.from(bytes).toString('base64'),
    branch,
  };
  if (sha) body.sha = sha;

  const response = await ghFetch(`${apiBase(owner, repo)}/${filePath}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub binary write failed for ${filePath}: ${response.status} ${text}`);
  }
}

async function deleteFile(filePath: string, message: string) {
  const { owner, repo, branch } = config();
  const existing = await getFile(filePath);
  const response = await ghFetch(`${apiBase(owner, repo)}/${filePath}`, {
    method: 'DELETE',
    body: JSON.stringify({
      message,
      sha: existing.sha,
      branch,
    }),
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub delete failed for ${filePath}: ${response.status} ${text}`);
  }
}

async function listMarkdown(collection: CollectionName) {
  const { owner, repo, branch } = config();
  const response = await ghFetch(
    `${apiBase(owner, repo)}/src/content/${collection}?ref=${branch}`,
  );
  if (!response.ok) {
    throw new Error(`GitHub list failed for ${collection}: ${response.status}`);
  }
  const data = (await response.json()) as Array<{ name: string; type: string }>;
  return data.filter((item) => item.type === 'file' && item.name.endsWith('.md'));
}

export function githubConfigured() {
  return Boolean(
    (process.env.GITHUB_TOKEN || import.meta.env.GITHUB_TOKEN) &&
      (process.env.GITHUB_OWNER || import.meta.env.GITHUB_OWNER) &&
      (process.env.GITHUB_REPO || import.meta.env.GITHUB_REPO),
  );
}

export async function readOfficers(): Promise<Officer[]> {
  const file = await getFile('src/data/officers.json');
  return JSON.parse(file.content) as Officer[];
}

export async function writeOfficers(officers: Officer[]) {
  const path = 'src/data/officers.json';
  const existing = await getFile(path);
  const body = `${JSON.stringify(officers, null, 2)}\n`;
  await putFile(path, body, 'chore(admin): update officers', existing.sha);
}

export async function listEntries(collection: CollectionName): Promise<ContentEntry[]> {
  const files = await listMarkdown(collection);
  const entries: ContentEntry[] = [];

  for (const file of files) {
    const id = file.name.replace(/\.md$/, '');
    const raw = await getFile(`src/content/${collection}/${file.name}`);
    entries.push(parseFrontmatterMarkdown(id, raw.content));
  }

  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

export async function writeEntry(collection: CollectionName, entry: ContentEntry) {
  const path = `src/content/${collection}/${entry.id}.md`;
  const body = toFrontmatterMarkdown(entry);
  let sha: string | undefined;
  try {
    sha = (await getFile(path)).sha;
  } catch {
    sha = undefined;
  }
  await putFile(
    path,
    body,
    sha ? `chore(admin): update ${collection}/${entry.id}` : `chore(admin): add ${collection}/${entry.id}`,
    sha,
  );
}

export async function deleteEntry(collection: CollectionName, id: string) {
  await deleteFile(
    `src/content/${collection}/${id}.md`,
    `chore(admin): delete ${collection}/${id}`,
  );
}

export async function writeOfficerPhoto(filename: string, bytes: Uint8Array) {
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, '-');
  const path = `public/images/officers/${safe}`;
  let sha: string | undefined;
  try {
    sha = (await getFile(path)).sha;
  } catch {
    sha = undefined;
  }
  await putBinary(path, bytes, `chore(admin): upload officer photo ${safe}`, sha);
  return `/images/officers/${safe}`;
}
