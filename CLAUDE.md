# Repository conventions for Claude Code sessions

## Branch model

This repo uses **two long-lived branches** — no feature branches:

- **`live`** — what's live on production (`dubaiincairo.com`). Vercel auto-deploys every push. It is also the
  repository's default branch.
- **`test`** — the integration branch. All work-in-progress lands here first. Vercel shows it on
  `test.dubaiincairo.com` (asks for a Vercel login).

They were called `main` and `staging` until 25 Dec 2026. Never create branches with the old names again. An older
clone has to be moved over once: `git fetch --prune origin`, then work on `test`.

## Rules for any Claude Code session

**Always work on `test`.** Never create a new feature branch like `claude/something-XYZ`.
Concretely, at the start of every session run:

```bash
git checkout test
git pull origin test
```

…then make changes, commit, and push to `test`. Stop there **unless the owner explicitly asks for the
merge** in the conversation ("merge it", "deploy to production", or equally explicit words). A request to make a
change is not a request to publish it. When the owner asks, Claude may merge (rule granted by the owner, 5 Nov 2026):

1. Check that `test` holds only the intended commits: `git log --oneline origin/live..origin/test`.
   If `test` is behind `live`, fast-forward it to `live` before committing (never force-push over others' work).
2. Confirm the Vercel preview of `test` is READY.
3. Open a PR `test` → `live` and merge it with a **merge commit** (not squash/rebase).
4. Wait for the production deployment, then verify the change on https://dubaiincairo.com and report the result.

If multiple Claude Code sessions run in parallel and the push fails because the
remote moved, `git pull --rebase origin test` then push again. Resolve any
conflicts locally before pushing.

## Ship to production

1. Owner reviews https://test.dubaiincairo.com.
2. When happy, owner clicks **"Sync branch"** or opens a PR from `test` → `live` on GitHub and merges it —
   or tells Claude "merge it" and Claude does steps 1–4 above.
3. Vercel rebuilds `live` → production updates in ~1–2 min.

## CMS / Supabase

`useSiteContent` reads one flat key-value map from the Supabase `site_content`
table. Editors change it via `/admin`; Supabase realtime surfaces edits in
~2 seconds without a refresh. An empty string collapses to the code-level
fallback in `get(key, fallback)`.

Sanity was removed in December 2026: every key the site displayed from it was
copied into `site_content`. Do not reintroduce it.

### Adding a new editable key

1. Add the entry to `src/lib/contentRegistry.ts` (single source of truth for
   the fields `/admin` renders).
2. Editors fill it in via `/admin`.

### Content rules from the owner

- Never mention the company's founding date, start year, or age anywhere on
  the site (copy, FAQ, structured data, stats).
  One exception, asked for by the owner on 25 Dec 2026: "6 years" in business
  (homepage, FAQ and the Zoho page). Still no founding date or start year.
- Never publish bank account numbers. The FAQ says they are on the invoice.

## Pre-rendered pages

`npm run build` runs Vite twice and then `scripts/prerender.mjs`, which writes a
finished HTML file for each public page, the sitemap and `404.html`, with the
CMS text of that moment. Visitors still get CMS edits live; search engines and
link previews see them after the next deployment.

- New public page: add it to `src/pages.tsx`. Pages listed as private are served
  by the empty shell (`app.html`) through a rewrite in `vercel.json`.
- Components also run in Node during the build: touch `window`, `document` or
  storage only in effects and event handlers.
- Photos go through `imageUrl(url, width)` in `src/lib/images.ts`. A new width
  must also be added to `images.sizes` in `vercel.json`.

## Client files (`/portal`, `/proposals`, training videos)

`middleware.ts` asks for an access code before serving them. Codes are stored
only as hashes in `server/portalCodes.ts`; make one with
`npm run portal-code`. Never commit a code itself.

## Stack quick reference

- React 18 + Vite + TypeScript + Tailwind + shadcn/ui
- Framer Motion for animation (respect `prefers-reduced-motion` via `useMotionPref()` in `src/lib/animations.ts`)
- React Router v6 with `AnimatePresence` page transitions and the `PageTransition` wrapper
- Rich-text content rendered via `<RichText html={...} />` from `src/components/ui/rich-text.tsx` (handles HTML entities + plain-text newlines)

## Things to avoid

- Don't push to `live` directly — always go through `test` and a PR (merged only on the owner's explicit words).
- Don't create new long-lived branches.
- Don't introduce magic-number durations/easings in motion code — use the `MOTION` tokens in `src/lib/animations.ts`.
- Don't commit `package-lock.json` changes unless dependencies were intentionally added/removed in the same commit.
