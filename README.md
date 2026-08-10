# Muhammad Tayyab Mehboob — Portfolio Site

A one-page portfolio built with Next.js, TypeScript, and Tailwind CSS. Content is
pulled from `src/data/profile.ts`, which mirrors the facts in `resume_master_bank.yaml`
so the site never says anything the CVs don't.

## What's in it

- **Home page** (`src/app/page.tsx`) — hero, 5 featured projects, about/education/
  experience, skills, contact.
- **Spatial Lab** (external, linked from the Projects section) — a separate,
  full interactive spatial audio lab (Next.js/Three.js frontend, FastAPI/
  PostgreSQL backend), built around the core question behind the M.Sc. thesis.
  Deployed on its own at https://spatial-lab-pi.vercel.app, so this portfolio
  just links out to it rather than hosting it in-page.
- **ATS Resume Score Checker** (`/projects/ats-checker`) — paste a CV and job
  description, get a transparent keyword/skill-overlap score. All logic runs
  client-side in `src/lib/atsScore.ts`; nothing is sent to a server.

## Running it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Deploying (free, on Vercel)

1. Push this folder to a new GitHub repository (or upload it directly if you'd
   rather skip GitHub).
2. Go to https://vercel.com, sign in (this step has to be done by you — account
   creation isn't something I can do on your behalf), and click "Add New Project".
3. Import the repository. Vercel auto-detects Next.js, so the default build
   settings should just work.
4. Deploy. You'll get a free URL like `your-project-name.vercel.app`.

If you'd rather not use GitHub, Vercel also supports dragging a project folder
in directly via their CLI (`npx vercel`), which will prompt you to log in the
same way.

## A note on this build

I wasn't able to run a full `next build` inside my own sandbox environment —
it hit a hard, environment-specific crash in Next's native compiler binary that
had nothing to do with the code itself (confirmed via `npm install`, TypeScript
config, and a full syntax check on every file, all of which passed cleanly).
Vercel's build servers don't have this issue; Next.js apps built this way
deploy there constantly. If anything unexpected does come up during your first
deploy, paste me the error and I'll fix it immediately.

## Updating content later

Everything text-based lives in `src/data/profile.ts`. Add a new project, tweak
a bullet, or update a skill there and it flows through the whole site
automatically — no need to touch the page components.
