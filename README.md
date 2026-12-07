# Gift Exchange 🎁

Secret Santa name draws for families and teams. The organizer invites people and sets rules (for example, couples can't draw each other). One click draws the names, and each person privately unwraps who they're buying for. Everyone keeps a wishlist, and the giver can ask the person they drew anonymous questions.

Includes a built-in CMS at `/admin` for editing the site's wording, images, FAQs and email copy without touching code.

**Stack:** Next.js 16 (App Router, `proxy.ts`) · PostgreSQL · Prisma 7 · better-auth (email magic links) · Resend · Cloudinary · Sentry · Tailwind CSS 4 + shadcn/ui · Zod 4 · Zustand 5

## Getting started

```bash
npm install                     # also runs `prisma generate`
cp .env.example .env            # fill in the values (see below)
npx prisma migrate dev --name init
npm run db:seed                 # starter FAQs
npm run dev
```

Open http://localhost:3000, sign in with an email listed in `ADMIN_EMAILS`, and you'll have access to the site editor.

> **No Resend key yet?** In development, emails (sign-in links, invites) are printed to the terminal instead of sent. Click the link from there.

### Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | ✅ | Neon **pooled** connection string (host has `-pooler`) — used by the app |
| `DATABASE_URL_UNPOOLED` | ✅ | Neon **direct** connection string — used by Prisma migrations |
| `BETTER_AUTH_SECRET` | ✅ | `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | ✅ | `http://localhost:3000` locally, your domain in production |
| `ADMIN_EMAILS` | | Comma-separated. These users become admins on their **first** sign-in. Promote others at `/admin/users` |
| `RESEND_API_KEY` | prod | Required in production |
| `EMAIL_FROM` | prod | Must use a domain verified in Resend |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | for image uploads | Used by the CMS hero image |
| `NEXT_PUBLIC_SENTRY_DSN` | | Sentry is disabled when empty |
| `SENTRY_ORG` / `SENTRY_PROJECT` / `SENTRY_AUTH_TOKEN` | | Source-map upload on build |

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | `prisma generate` + production build |
| `npm test` | Unit tests for the draw algorithm (`node:test` via tsx) |
| `npm run typecheck` / `npm run lint` | Type and lint checks |
| `npm run db:migrate` / `db:deploy` / `db:seed` / `db:studio` | Prisma helpers |

## Deploying to Vercel

1. Push to GitHub and import the repo in Vercel.
2. In Vercel, add `DATABASE_URL` (Neon **pooled**) and `DATABASE_URL_UNPOOLED` (Neon **direct**), plus the rest of the environment variables. Set `BETTER_AUTH_URL` to your production URL. Keep Fluid compute on (the default).
3. Apply migrations from your machine before deploying a schema change:
   `DATABASE_URL_UNPOOLED="<neon direct url>" npx prisma migrate deploy`
4. Deploy.

## How it works

```
src/
  proxy.ts                    Next 16 proxy: redirects signed-out visitors away from /exchanges and /admin
  lib/
    draw.ts (+ draw.test.ts)  The draw: random, respects rules, never self, detects impossible rule sets
    auth.ts / auth-client.ts  better-auth with magic links; ADMIN_EMAILS → ADMIN role
    session.ts                requireUser / requireOrganizer / requireParticipant / requireAdmin
    content-registry.ts       Every editable CMS slot and its default text
    email.ts                  Resend emails, with wording pulled from the CMS
  stores/reveal-store.ts      Zustand: remembers your unwrapped match for this browser tab
  app/
    page.tsx                  Home page (CMS-driven)
    exchanges/                Organizer dashboard ([id]) and participant view ([id]/me)
    join/[token]/             Invite links
    admin/                    The CMS: page content, FAQs, exchanges, users
```

### Privacy model

- **Nobody can see the full list of matches.** The organizer only sees whether each person has opened their match. Admins never see matches either.
- People can only load their own match (`assignment.giverId` = their participant row).
- Anonymous questions show the receiver the question only, never who asked.
- Every server action re-checks authorization. `proxy.ts` only does a fast cookie check.
- Session replays in Sentry mask all text.
- The draw can be reset only while nobody has opened their match.

### Adding an editable CMS field

1. Add an entry to `CONTENT_FIELDS` in `src/lib/content-registry.ts` (key, label, type, group, default).
2. Read it in a server component: `const c = await getContent(); c["your.key"]`.

The field appears in `/admin/content` automatically. Clearing a field in the editor restores its default.

### Adding shadcn components

`components.json` is set up, so `npx shadcn@latest add dialog` (etc.) works. The theme colours live in `src/app/globals.css`.
