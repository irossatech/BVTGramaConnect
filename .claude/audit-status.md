# Audit status: website and console

Where every finding of the web audits stands, so a later audit starts from here instead of finding the same things again. Update a row in the same pull request that changes its status. The reports themselves are not in git (`audit-reports/`, kept by the web developer):

- WEB_01 Discovery and inventory, 2026-11-09 (commit `e8fe663`)
- WEB_02 Technical audit, 2026-11-09 (commit `e8fe663`)
- WEB_03 Console security, performance and personal data, 2026-11-09 (commit `e8fe663`)

**Statuses.** *Fixed*: changed in this repo (or the backend), with the commit or PR. *Decided*: the owner or lead chose an option; what was chosen and what was deliberately left out. *By design*: kept on purpose; the reason is the answer to a repeat finding. *Waiting*: needs the owner's or lead's decision first (do not build without it). *Backend*: lives in BVTGramaConnect_BackEnd; the web repo has nothing to change.

WEB_01 used its own numbers for some findings; they are the same findings as WEB_02's: WEB_01 SEC-002 = WEB-SEC-004, SEC-003 = WEB-SEC-006, I18N-001 = WEB-I18N-002, I18N-002 = WEB-I18N-005, OPS-003 = WEB-SEO-002, REPO-001 is listed below. WEB_03 carried several WEB_02 findings under the same numbers.

## Fixed

| Finding | What was done | Where |
|---|---|---|
| WEB-OPS-001 Build committed by hand | `dist/` stays committed (owner decision, 2026-11-12); `npm run check-dist` checks it matches the source and production settings, and CI runs it on every push | `996c81e`; `conventions.md` "Git" |
| WEB-QA-001 No tests or CI | `npm test` (node:test) for csv-parts, routes, locales and masking; `.github/workflows/ci.yml` runs typecheck, tests, check-dist and a fresh build | `996c81e` |
| WEB-SEC-001 CSP allowed `'unsafe-eval'` | Removed in the backend's Nginx template; production's hosting-panel Nginx must send the same header (BackEnd `docs/security-review.md`) | BackEnd PR #86 |
| WEB-SEC-002 Static files lost security headers | Every nested Nginx location re-includes the security headers | BackEnd PR #86 |
| WEB-SEC-006 JSON-LD not escaped | `<` escaped as `<` | `996c81e` |
| WEB-SEC-007 Geography CSV formulas | Cells starting `= + - @` are neutralised, as the server's `csvsafe.py` does | `c74dd61` |
| WEB-SEC-008 Data kept after logout | Logout, 401 and idle sign-out put the whole state back to its initial values | `c74dd61` |
| WEB-SEC-010 Ad links accepted `http://` | `https://` only, in the console and on the server | PR #9; BackEnd PR #95 |
| WEB-SEC-013 Polling kept the session alive | The console signs itself out after 30 minutes without input (`IDLE_MS`) | `c74dd61` |
| WEB-SEC-015 Bulk delete continued after 401 | Stops on 401/403 | `c74dd61` |
| WEB-SEC-017 Villages CSV size | The console refuses files over 20 MB before reading them (server side: Backend) | `c74dd61` |
| WEB-SEC-018 Pages shown for permissions the server refuses | `NAV_PERM` matches the backend's permissions | `c74dd61` |
| WEB-CQ-001 No stale-response guard | Each list and panel load takes a `ticket()`; only the latest may write | `c74dd61` |
| WEB-CQ-002 Silent catches | Failed loads show the existing toast | `c74dd61` |
| WEB-CQ-003 Object URLs not revoked | Previews are revoked when replaced or closed | `c74dd61` |
| WEB-CQ-004 Index keys | Data rows keyed by id: users, posts, toasts, contact messages, service requests, ads, important numbers, contact types. Audit entries have no id; fixed lists (tabs, website sections) never reorder, so index keys are right there | `c74dd61`, branch `fix/web02-no-decision` |
| WEB-CQ-005 Buttons shown without `allowed_actions` | No user buttons when the list is missing | `c74dd61` |
| WEB-ERR-001 Contact form ignored server field errors | The fields the server refuses are marked | `c74dd61` |
| WEB-ERR-002 Raw "Failed to fetch" | Network loss gives a plain message (status 0) | `c74dd61` |
| WEB-A11Y-002 Toasts not announced | Live region | `c74dd61` |
| WEB-A11Y-003 Confirm dialog semantics | `role="dialog"`, `aria-modal`, label | `c74dd61` |
| WEB-A11Y-004 Filters without labels | `aria-label` on every filter and search | `c74dd61` |
| WEB-A11Y-006 Icons, login semantics | Decorative icons `aria-hidden`, labels added | `c74dd61` |
| WEB-I18N-002 Empty locale values | A test fails on empty texts, with an allow-list of the intended ones | `c74dd61` |
| WEB-I18N-004 Console Telugu text without `lang` | Post text carries its language | `c74dd61` |
| WEB-DP-001 Personal data in console lists | Users: last 4 digits of the mobile; Service requests: name only; Contact messages: masked mobile, no message, View panel. Important numbers: shown in full on purpose, see Decided | PRs #6, #7, #8; BackEnd PRs #93, #94 |
| WEB-DP-004 Audit `data` with personal fields | The console does not keep `data`; the server masks personal data in audit entries | `c74dd61`; BackEnd `34e4b80` |
| WEB-DOC-002 Docs behind later decisions (WEB_07) | `api.md` contact-form limit and WEB-DP-003's screen windows follow the 2026-11-20 decision; the Backend list shows what closed each finding | 2026-11-25 docs commit |
| WEB-DOC-001 Docs contradicted the code | `.claude/*.md`, README and comments reconciled | `996c81e`, `c74dd61`, branch `fix/web02-no-decision` |
| WEB-REACT-001 Whole site re-rendered every 3.2 s | The hero word's timer is its own small component (`RotatingWord`, words from `renderVals()`) | branch `fix/web02-no-decision` |
| WEB-SEO-002 Hand-kept page lists; one `lastmod` | Lists come from `routes.ts` and the exported files; the sitemap has no `lastmod` | `996c81e`, branch `fix/web02-no-decision` |
| WEB-ARCH-003 Two fetch wrappers | Shared `src/shared/http.ts` (API address, error object); each client keeps its own policy | branch `fix/web02-no-decision` |
| WEB-DEP-001 Node not pinned, caret ranges | `.nvmrc` (Node 24, as CI); dev dependencies pinned | `996c81e`, `c74dd61` |
| WEB-PERF-005 `404/index.html` not post-processed | `defer-hydration.mjs` processes every exported page | `996c81e` |
| WEB-PERF-001 Buttons inert until scripts load | `scripts/boot.js`: a button tapped before React starts is tapped again once it is ready (15 s at most); Contact form text typed before then is kept; a script that fails to download is fetched again (2 s, 6 s). Checked in Chrome at about 35 KB/s. Native fallbacks (`<details>`, a link list for the phone menu) were not needed | PR #10 |
| WEB-I18N-003 (clipping) Telugu hero word cut off | Measured in headless Chrome on 2026-11-14 at 375 and 1280 px: no Telugu hero word is clipped; the lowest stroke keeps 4.3 px (phone) and 8.3 px (desktop) to spare. No change needed. The small sizes: see Decided | measurement |
| WEB-ARCH-001 `Console.tsx` is one 3,130-line class | Owner, 2026-11-14: split screen by screen, one PR per step, no behaviour change. Every screen's logic is now its own module in `src/console/logic/` (Dashboard, Geography, Users, Posts, New post, Reports, Audit, Contact messages, Service requests, Services and bills, Ads, Important numbers, Settings, the bell), reaching the console only through `ConsoleHost` (`logic/host.ts`); `Console.tsx` keeps the state, sign-in, session, navigation and shared helpers, 3,395 → 873 lines. Each step was checked against the code before it: HTML, server calls, toasts, dialogs and state identical (554 scenarios at the end), with mistakes planted on purpose to prove the checks catch them. Nothing visible changed. A browser click-through is still to do (backlog 26) | PRs #14, #17, #19, #21, #22, #24, #25, #26, #28 |
| WEB_01 REPO-001 `.DS_Store`, no `.gitattributes` | Untracked; `.gitattributes` added | `996c81e` |
| WEB-PERF-003 Console ships every screen before the login form | Owner's option A (14 Nov): the signed-in console (sidebar, top bar, every screen, panel, form and dialog) is its own download, `src/console/AppShell.tsx`, loaded with `React.lazy` after sign-in; the page-load "Checking" screen shows while it arrives. Measured on the production build (gzip, `node` + `zlib`): the console's own code before the login form 85.5 KB → 55.8 KB (+ 30.6 KB after sign-in); everything the page downloads before the login form about 229 KB → 199 KB. The screens' logic (`renderVals()` and the modules in `logic/`) still loads first, since `Console.tsx` runs it; moving that too is a larger refactor not asked for. Markup moved unchanged, nothing visible changed | Jira BVTGC-6, 2026-11-23 |
| WEB-A11Y-101 Small website labels under WCAG AA contrast (Stage 6 suite, axe) | Fixed on request (2026-11-23). Small green text uses `greenText` `#1d7a33` (the badge's existing darker green, 5.3:1 on cream) instead of the brand green (4.1:1): the Contact page's labels (`kicker`) and the "How it works" level names. The Mandal level name is `#077c88` (4.6:1) instead of `#07818e` (4.3:1). The level circles, icons and buttons keep their colours | `src/website/ui/theme.ts`, `Site.tsx` (levels), `sections/HowItWorks.tsx`, Jira BVTGC-7 |
| WEB-A11Y-102/103 Console grey text and sidebar group labels under contrast | Fixed on request (2026-11-23). The console's secondary grey `#6b7a8c` (4.4:1 on white) is `#647182` (4.6:1, also 4.6:1 on the light panels) in all 184 places; the sidebar's group labels (Content, Citizens, Admin) are 50% white instead of 45% (4.8:1 instead of 4.1:1). The app's `AppColors.muted` got the same shade (console and app stay alike) | `src/console/**`, `layout/Sidebar.tsx`; app `lib/core/constants/app_colors.dart` |
| WEB-PERF-101 Home page layout shift on a slow phone (CLS 0.137, then 0.096) | Fixed on request (2026-11-23), two causes. (1) The Telugu font arriving late re-flowed the hero: "Telugu UI" is `font-display: optional`, and the new "Telugu UI Local" (the phone's own Noto Sans Telugu at the same 88% size and line metrics, so it looks the same) stands in until it is cached; the web copy of Noto Sans Telugu (124 KB) left the website's font lists, since a late "Telugu UI" made the browser download it and re-lay the page out. (2) The rotating hero word needing one more line every few seconds: the heading's box keeps the height of its longest word (hidden copies share its grid cell; only the real `h1` is read out). Measured (slow 3G, 4× slower CPU, 390 px, median of 3): CLS 0.137 → 0.015 on `/`, 0 on `/faq/`, 0.001 on `/contact/` | `src/website/SitePage.tsx`, `ui/theme.ts`, `Site.tsx`, `sections/home/Hero.tsx`, `ui/parts.tsx` |
| WEB-PERF-102 Main thread blocked 600–1100 ms while the page starts on a slow phone | Fixed on request (2026-11-23), same measurement: (1) post dates in India time by arithmetic (`src/website/dates.ts`, tested against Intl in `quality-checks/dates.test.mjs`) instead of a new `Intl.DateTimeFormat` per post (about 100 ms); (2) the newest posts are downloaded only for the home page's ticker, not on every page (smoke check: Contact asks for none, opening Home from it loads and shows them); (3) the reveal set-up runs in its own task after React's start-up; (4) `scripts/boot.js` starts the page's scripts one after another, each in its own task, instead of all at once. Blocking time: `/` about 850–1100 → 500–600 ms, `/faq/` → 440–560 ms, `/contact/` → 510–560 ms (budget 600). 28 Dec 2026: (5) React starts the page inside `startTransition`, in small steps (`SitePage.tsx`); (6) the window width is no longer kept in the state, which drew the whole page twice on phones. Home, old and new build in alternating loads: median 607 → 279 ms. Tried and dropped: `content-visibility` on the sections below the fold (556 → 934 ms). What is left is mostly Next.js's own start-up | `src/website/Site.tsx`, `SitePage.tsx`, `dates.ts`, `scripts/boot.js` |

## Decided

| Finding | Decision | Left out on purpose |
|---|---|---|
| WEB-SEO-001 English content has no URL; mixed language signals | 2026-11-14, option B: search results are Telugu like the pages (titles, descriptions, share-image text, structured data); every title ends in the English brand name "Grama Connect" | No English pages (`/en/…`) and no `hreflang`: English is reached only through the language switch. Revisit if English search traffic matters |
| WEB-I18N-001 Language forgotten on reload | 2026-11-14, option A: a switch to English is remembered on the visitor's own device (`localStorage` `gc-lang`, try/catch) and applied when the page starts. A language tap made before the scripts start (replayed by `boot.js`, PR #10) always means English, so it never undoes the saved choice | The exported HTML stays Telugu, so an English reader sees Telugu for a moment while the scripts load. No language in the URL, no cookie |
| WEB-A11Y-001 Moving content can't be paused | 2026-11-14, option B: the ticker pauses on a tap or keyboard focus (focusable, `role="region"`, labelled), as it did on mouse hover | No pause button (it would be visible and need new text). The hero word and the ring text keep moving; "reduce motion" stops all three. So WCAG 2.2.2 is met only in part, knowingly; a pause button needs the owner's sign-off |
| WEB-A11Y-005 No skip link; page changes not announced | 2026-11-14, option A: a "Skip to main content" link (`.gc-skip`, off screen until Tab reaches it; texts `ui.skipLink`) focuses `<main>`; after every page change (a link, Back or Forward) focus moves to the new page's `h1`, so screen readers read it out | Not on the first load (the browser starts at the top). No focus ring around `main` or the heading when they take focus |
| WEB-PERF-002 Console loads heavy images | 2026-11-14, option A: the console's category icons and logo load as same-size WebP copies (`icon-<category>-120.webp`, 2-4 KB instead of 16-28 KB, mean difference about 2/255; `logo-mark-192.webp`, lossless, pixel-identical, 37 KB instead of 48 KB) | The login photo stays `village-landscape.jpg`: as WebP at the same size and quality it is larger (167 KB against 151 KB). `logo-aadhaar.svg` (68 KB) stays as it is. The favicon and the structured-data logo stay PNG |
| WEB-PERF-003 Console ships every screen before the login form | 2026-11-14, option A: load the login and change-password screens first and the signed-in screens after login. Built on 2026-11-23, see Fixed | The screens' logic still loads with the login form (see Fixed) |
| WEB-SEC-004 `npm run dev` points at production | 2026-11-14, option C: `.env.example` keeps the live server, and `npm run dev` prints a red "LIVE DATA" warning when it starts against it (`next.config.ts`, `warnIfLiveData`); the `.env.example` comment says so. `npm run dev` already refuses to run without `GC_DEV_API` | No test server as the default (options A and B). Developers decide per session; the warning is the safeguard |
| WEB-I18N-003 Small Telugu sizes | 2026-11-14, owner approved: the website's two smallest Telugu sizes go from 11.5 px (`xs`: kickers, small labels) and 12 px (`sm`: the ticker label, chips, tags) to 13 px (`ui()` in `src/website/ui/theme.ts`). Checked in headless Chrome on every page at 375 and 1280 px: nothing overflows or is cut off; phone pages grow by 20 to 40 px | English sizes stay the prototype's (12 and 13 px). Telugu body text (14 px) and headings are unchanged. The console is unchanged |
| WEB-SSG-001 Bare 404 page | 2026-11-14, option A: the site's own 404 page (`src/pages/404.tsx`, `sections/NotFound.tsx`): header, footer, a Telugu/English message and a link home; `noindex`. Nginx serves it through `error_page 404 /404.html` | Only for website addresses: `/api/`, `/console/` and `/media/` keep their own 404 answers. Production and qa use the hosting panel's Nginx, which must be set to the same 404 page (backlog 22) |
| WEB-DP-002 Names sent to Google Input Tools | 2026-11-14, lead: Telugu name suggestions stay on Google (`TRANSLITERATION_PROVIDER`) for every name field, people's names included; names are not treated as sensitive like mobile numbers (`.claude/project.md`) | Mobile numbers, emails and addresses are never sent there |
| WEB-DP-003 No retention limit | 2026-11-14, lead: data is kept permanently (contact messages, service requests, citizen phone records, posts, audit log). ~~Screens show only recent ones~~: since 2026-11-20 (owner, "Nothing is hidden by age") every screen lists all records, however old, page by page (`.claude/project.md`) | No scheduled purge of these; only expired sessions and tokens, failed jobs, old failed-login records and read notifications are cleaned up |
| WEB-FUNC-001 New post to one area only | 2026-11-14, owner: keep the single "Who sees it" picker. All districts sends the post to everyone (every district and village); one district sends it to every mandal and village in that district; a mandal or village narrows it further. That covers how the Super Admin posts | No multi-area picker in the console (backlog 17 closed). Posts to several separate areas in one go are made from the mobile app, which already sends several `targets`; the server allows 1 to 200 |
| WEB-OPS-002 27 MB APK in git | 2026-11-14, option A: the APK stays committed in `dist/downloads/` (the server deploys only the committed `dist/`), until the app is on Google Play; then the APK and the "Direct download" link go and the store link takes over | No Git LFS and no separate server folder: each new APK adds about 27 MB to history, accepted while new APKs are rare |
| WEB-DP-001 (Contact messages) | 2026-11-17, owner: the Contact messages table shows each message in full, so a message can be read and handled from the list. The console loads the list without `contact=0`; the mobile stays masked on screen (full only in View) | Table: name, village, masked mobile, message, received, View and Mark handled. Users and Service requests stay as in Fixed |
| WEB-DP-001 (Important numbers) | 2026-11-14, owner: phones and emails in the Important numbers table stay in full. They are published to citizens on purpose so people can call them; masking them protects nothing and could hide a wrong number from the Super Admin (BackEnd `docs/security-review.md`, "Important numbers: public by design") | No masking in that table. Users, Service requests and Contact messages stay masked (see Fixed) |
| WEB-DP-005 Searches put names and mobiles in URLs | 2026-11-14, lead: accepted exception, the same as the backend. Searches stay `GET ?q=`; the server's Nginx log drops query strings (`gc_noquery` log format) | No move of person searches to POST |
| WEB-DP-007 Temporary password left on the clipboard | 2026-11-14, owner: accepted, keep as is. The temporary-password dialog keeps its Copy button, and a copied password stays on the clipboard until something else is copied. The risk is low: the password is temporary (it must be changed at the first login), only Super Admins see the dialog, and someone would need the same computer before that first login | No warning text in the dialog (option A, new text) and no automatic clearing of the clipboard on Done (option C). Revisit if the console is used on shared computers |
| WEB-SEC-003 / WEB-HDR-001 Missing page security headers | 2026-11-16, option A (backend): the pages' Content-Security-Policy allows no `data:` fonts or pictures, and they send `Permissions-Policy` (camera, microphone, location, payment, USB off) and `Cross-Origin-Opener-Policy: same-origin` (BackEnd `deploy/templates/nginx-security.conf`). Checked first in Chrome under the new policy: every website page (375 and 1280 px, Telugu and English, 404) and every console screen with its panels, no violation and no script error | `blob:` stays for the console's photo and video previews. Production and qa use the hosting panel's nginx, which needs the same headers (BackEnd `deploy/RUNBOOK.md`); a new `data:` picture or font in the web build would now be blocked |
| WEB-HDR-002 Private API answers could be cached | 2026-11-16, option A (backend only): every `/api/` answer is `Cache-Control: no-store, private` unless its view marks it public (BackEnd `grama/cache_headers.py`), so a shared computer keeps no copy of users, mobiles, messages, requests, the audit log or CSV exports after logout. No web change | The public feed, banners, numbers, geography, services and bills keep their public caching for 2G/3G |

## By design

| Finding | Why it stays |
|---|---|
| WEB-SEC-005 `style-src 'unsafe-inline'` | The prototype's inline styles are kept as they are (zero visual change); scripts stay `'self'` only |
| WEB-REACT-002 React Strict Mode off | The logic classes mount once, as the prototype runtime did; cleanup was checked by reading |
| WEB-I18N-005 / WEB_01 I18N-002 Console in English, text in code | The console is English only, as designed; only the website is bilingual |
| WEB-ARCH-002, WEB-SSG-002, WEB-SEC-009, WEB-SEC-012, WEB-SEC-020, WEB-DEP-002, WEB-DP-006, WEB_01 SEC-004, PERF-001, TYPE-001 | Found as done well; keep |
| WEB-PERF-004 Console pulls the Noto Telugu subset | One-time, cached; acceptable for desktop admins |

## Waiting for a decision

Do not build these without the owner's or lead's answer. Backlog numbers are in `.claude/backlog.md`.

| Finding | Question |
|---|---|
| — | Nothing is waiting for a decision (all answered on 2026-11-14) |

## Backend

Tracked by the backend team in BVTGramaConnect_BackEnd; nothing to change in this repo. All closed in the backend's Stage 5 (2026-11-25, Ready for Production); WEB_07 (2026-11-25) re-checked the status.

| Finding | What | Closed by |
|---|---|---|
| WEB-SEC-011 | Citizen block/discard checked only the post's first area | BackEnd BVTGC-112 (close-out) |
| WEB-SEC-014 | Admin endpoints also accept the mobile app's JWT | BackEnd BVTGC-110 (decision recorded) |
| WEB-SEC-016 | Removing a role assignment needed no specific permission | BackEnd BVTGC-110 (follows the giving rule, matrix test) |
| WEB-SEC-019 | Lockout per username and IP, so guessing from many IPs was not capped | BackEnd BVTGC-110 (20 an hour per username, from any address) |
| WEB-SEC-017 (server side) | A size limit on the villages CSV import on the server | BackEnd BVTGC-112 |
