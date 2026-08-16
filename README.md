# Chapman IEEE Student Branch Website

Public home-base site for Chapman University’s IEEE Student Branch. Built with **Astro**, IEEE **white/blue** branding, and **Open Sans** (IEEE’s approved web font).

Most pages are static. Content edits can be done from a hidden admin page at **`/update-site`**.

## Quick start

```bash
cp .env.example .env   # set SITE_ADMIN_PASSWORD
npm install
npm run dev
```

Open the local URL Astro prints (usually `http://localhost:4321`).

```bash
npm run build
npm run preview
```

## Pages

| Route | Content |
|-------|---------|
| `/` | Home / about |
| `/officers` | Leadership (2×3 grid) |
| `/events` | On-campus events |
| `/conferences` | Past & upcoming conferences |
| `/rocket-ride` | Company partnership program |
| `/resources` | Useful links |
| `/contact` | Formspree contact form → club email |
| `/update-site` | **Hidden** password-gated editor (not in nav) |

## Update site admin (`/update-site`)

Use this to create/edit **events**, **conferences**, and **officers** (including photo upload) without hand-editing files.

1. Visit `/update-site` (bookmark it. It is not linked in the header).
2. Sign in with `SITE_ADMIN_PASSWORD`.
3. Edit and save.

### How saves work

| Environment | What happens |
|-------------|--------------|
| Local (`npm run dev`) | Writes directly to `src/data/` and `src/content/` on disk |
| Vercel (production) | Commits changes to GitHub via the Contents API → Vercel redeploys |

### Env vars

Copy [`.env.example`](.env.example):

| Variable | Purpose |
|----------|---------|
| `SITE_ADMIN_PASSWORD` | Password for `/update-site` |
| `GITHUB_TOKEN` | Fine-grained token with **Contents: Read and write** (required on Vercel) |
| `GITHUB_OWNER` | GitHub user/org |
| `GITHUB_REPO` | Repo name (e.g. `chapman-ieee`) |
| `GITHUB_BRANCH` | Usually `main` |

On Vercel, add the same values under **Project → Settings → Environment Variables**.

### Security notes

- The URL is obscure, but **password-protected**. Still share the password only with trusted officers.
- Change `SITE_ADMIN_PASSWORD` from the default before going live.
- Admin APIs require a signed-in session cookie.

## Manual file editing (still works)

| What | Where |
|------|--------|
| Club email, socials, home & Rocket Ride copy | [`src/data/site.json`](src/data/site.json) |
| Officer names, roles, photos, majors | [`src/data/officers.json`](src/data/officers.json) |
| Resource links | [`src/data/resources.json`](src/data/resources.json) |
| Campus events | [`src/content/events/`](src/content/events/) |
| Conferences | [`src/content/conferences/`](src/content/conferences/) |
| Officer photos | [`public/images/officers/`](public/images/officers/) |

### Event / conference frontmatter

```md
---
title: "Workshop title"
date: 2026-10-03
time: "18:00"
location: "Engineering Makerspace"
summary: "One or two sentences."
upcoming: true
---
```

Conferences may also set an inclusive `endDate` for multi-day events (omit it for a single day):

```md
---
title: "Region 6 Conference"
date: 2026-04-10
endDate: 2026-04-12
time: "09:00"
location: "San Jose, CA"
summary: "Annual IEEE Region 6 gathering."
upcoming: true
---
```

### Contact form (Formspree)

1. Create a form at [formspree.io](https://formspree.io) for the club inbox.
2. Set `formspreeEndpoint` in [`src/data/site.json`](src/data/site.json).

## Deploy

### Primary: Vercel + Chapman domain

1. Push this repo to GitHub.
2. Import the project in [Vercel](https://vercel.com) (Astro + `@astrojs/vercel` adapter is already configured).
3. Set env vars (`SITE_ADMIN_PASSWORD`, `GITHUB_*`).
4. Attach your Chapman domain in Vercel → Domains.

### Fallback: Chapman servers

You can still upload a production build for the **public pages**, but **`/update-site` needs the Vercel (or similar) server runtime** for its API. If you host only static files on Chapman servers, use Vercel for the live site + admin, or edit content via GitHub/files instead.

## Brand notes

- Colors: IEEE blue `#00629B`, navy, white / ice blues
- Web font: **Open Sans** (IEEE digital guidance)
- Print fonts Formata / Adobe Caslon Pro are licensed and not embedded here
