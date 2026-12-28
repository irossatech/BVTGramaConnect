# BVTGramaConnect: read this first

Rules for every AI tool and developer working here. The full rules are in `CLAUDE.md` and the files it names in `.claude/`; read `CLAUDE.md` before changing anything.

**Any UI change:** read `.claude/design-system.md` first and follow it. In short:

- Simple, neat and clear: village people on budget phones must understand it at once. Ordinary forms and lists, no puzzles.
- Colours, sizes and spacing only from `src/website/ui/theme.ts` (website) and `src/console/ui/parts.tsx` (console). Reuse the shared parts.
- Every website text in both `src/website/locales/te.json` and `en.json`, in everyday words.
- Material Symbols icons, never emoji. `.webp` pictures. Real data only, never samples.
- Works on phones and computers, by keyboard, and with reduced motion.
- Do not bring back what the owner refused (listed in the design system).

Then run `npm run typecheck` and `npm test`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
