# BVTGramaConnect

The BVT Grama Connect public website (served at `/`) and Super Admin console (served at `/console/`): one Next.js app, exported as static files. Owned by one web developer.

@.claude/design-system.md
@.claude/project.md
@.claude/architecture.md
@.claude/conventions.md
@.claude/api.md

Read when needed: `.claude/operations.md` (build, run, checking the look, deploy), `.claude/backlog.md` (open work) and `.claude/audit-status.md` (every audit finding: fixed, decided, by design or waiting; read it before acting on, or repeating, an audit finding).

## Always

- **Any UI change follows `.claude/design-system.md`**: its colours, sizes, shared parts, simple words, and the list of what the owner refused. Reuse before you write. Record a new design rule there.
- Change the look only where the owner asked; anything else needs the owner's sign-off. `project.md`'s "No redesign" is older than the website redesign of December 2026.
- Keep the Pages Router and `next build --webpack`: the App Router and Turbopack add inline scripts that the production CSP blocks.
- Never edit `public/_ds/`.
- Data enters only through each component's logic class (`state`, `renderVals()`); `render()` reads `v.<key>`. Every website string has a Telugu and an English entry.
- Commit straight to `dev`; no feature branches in this repo. Never commit `.env`.
- `dist/` IS committed: the server deploys the committed build as it is. After any source change, `npm run build`, then `npm run check-dist`, then commit `dist/` (`git add -A dist`) with the source.

## Commands

```
npm ci
npm run build          # dist/ (website) and dist/console/ (console); type-checks first
npm run typecheck      # TypeScript only (strict); must print nothing
npm test               # unit tests in quality-checks/ (Node's own runner; Node 22.18+)
npm run check-dist     # dist/ matches the source and has the production settings; run before every commit
npm run dev            # hot reload at http://localhost:3000/ and /console/, on the live server's API and data
                       # (src/proxy.dev.ts forwards /api/ and /media/; GC_DEV_API points it elsewhere)
```
