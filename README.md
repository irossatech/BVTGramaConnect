# BVTGramaConnect

The web side of BVT Grama Connect, in one repo:

| App | Folder | Served at | Prototype |
|---|---|---|---|
| Public website, no login | `src/website/Site.tsx` | `/` | `Public Website.dc.html` |
| Super Admin console | `src/console/Console.tsx` | `/console/` | `Super Admin Console.dc.html` |

Since 22 Oct 2026 both are one Next.js app, exported as static files, with their data from the REST API. The console keeps the look of its approved prototype, with the additions listed below. The website was redesigned at the owner's request in December 2026 (*The website today*).

More detail for developers is in `.claude/`: `design-system.md` (how to build UI: read it before any UI change), `architecture.md` (how it is built), `conventions.md` (rules, and every approved design change), `api.md` (server calls), `operations.md` (build, run, deploy).

## Layout

```
src/
  pages/                    routes only (Next.js Pages Router); each file just renders a page shell
    index.tsx               /              website home
    [page].tsx              /howitworks/, /officials/, /faq/, /contact/, /privacy/, /terms/, /delete-account/
    404.tsx                 any other address
    console/index.tsx       /console/      Super Admin console
    _document.tsx           <html lang>, no machine translation on the website

  website/                  public website
    Site.tsx                state and logic; render() only picks the sections
    SitePage.tsx            page <head> (titles, descriptions, structured data) and page CSS
    sections/               what you see, one file per part
      Header.tsx  Footer.tsx
      Home.tsx              → home/Hero, Missed, Audiences, Evening, DayInVillage, Points, Download
      HowItWorks.tsx        → how/Levels, PostJourney
      Officials.tsx  Faq.tsx  Contact.tsx  Legal.tsx (Privacy, Terms)  DeleteAccount.tsx  NotFound.tsx
    locales/                the words: every text a visitor sees, and nothing else
      te.json               Telugu
      en.json               English (same keys; TypeScript fails the build if one misses a key)
    i18n.ts                 loads the two locale files (and documents their sections)
    ui/
      theme.ts              colours, spacing, corners and text styles: one value per job
      parts.tsx             pieces several sections use (icons, phone frame, village photo, store buttons)
      icons.ts, icons.svg   icon names and shapes (Google Material Symbols); each page carries the shapes in its HTML
    motion.ts               scroll animations (GSAP); downloaded at the visitor's first scroll, touch, key or mouse move
    photos.ts               the village photos: place, photographer and licence of each
    routes.ts               the pages and their addresses
    wallet.ts               referral code from an invite link; the delete-account page's checks
    dates.ts                dates in India time
    api.ts                  server calls (GCApi.get/post)

  console/                  Super Admin console
    Console.tsx             state, sign-in, session, navigation and shared helpers
    AppShell.tsx            the signed-in console's markup, downloaded after sign-in
    ConsolePage.tsx         page <head> (noindex), page CSS; loads Console client-only
    model.ts                the console's own shapes (State, forms, rows) and small shared helpers
    logic/                  one file per screen (its loaders, actions and renderVals() part), plus host.ts
                            (ConsoleHost: what a screen may use of the console)
    layout/                 AuthLayout (sign-in frame), Sidebar, TopBar, Notifications (the bell's list)
    screens/                one file per screen
    panels/                 side panels, forms and dialogs
    ui/parts.tsx            pieces several screens use
    types.ts                the API data the console reads and sends
    api.ts                  server calls (session login, CSRF header, downloads)
    csv-parts.ts            CSV import: checks the file and splits it into parts
    *.ts                    small rules without React, so `npm test` can check them (walletText, reportsMoreText, mask, idle…)
    ds.tsx                  Badge and IconBadge from the design system

  shared/                   used by both apps
    PageHead.tsx            <head>: viewport, design-system stylesheets, fonts, SEO tags
    dc.tsx                  I(), css(), list(), val(): the rendering rules of the old runtime
    http.ts                 the low-level part of both apps' api.ts
    config.ts               { apiBase, siteUrl } from GC_API_BASE / GC_SITE_URL at build time
  types/react-css.d.ts      lets inline styles set CSS custom properties ("--d")
  proxy.dev.ts              `npm run dev` only: forwards /api/ and /media/ to GC_DEV_API
public/
  _ds/grama-connect/        design-system CSS and tokens from the prototype (never edit)
  assets/                   logo, photos, app screens, fonts/, and scenes.css (the website's CSS scroll scenes)
  downloads/                the Android APK's source copy (git-ignored; see "Android APK download")
scripts/                    after the build: seo-files (robots.txt, sitemap.xml, llms.txt), defer-hydration with boot.js
                            (scripts start after the first paint), build-stamp; check-dist (`npm run check-dist`)
quality-checks/             `npm test`: unit tests; quality-checks/verify/: checks of the built dist/ (see "Tests")
dist/                       the build; committed, because the server deploys it as it is
next.config.ts              static export to dist/, build settings
tsconfig.json               TypeScript, strict
.env.example                settings; copy to .env (git-ignored)
```

## Tech stack

Next.js 16 (Pages Router, static export, webpack) on React 19.2, in TypeScript (strict mode). Each app is one class component: the prototype's logic class plus its template as JSX. Styles are inline plus the design-system CSS; fonts are served from this site (`public/fonts/`, `public/assets/fonts/`), not Google. The website's scroll animations use CSS and GSAP 3.15. Both apps call the REST API under `/api/v1/` on their own domain. There is no Node server in production: the built files are served as static files.

## Requirements

- **Node 20.9 or newer**, for Next.js; **22.18 or newer** for `npm test` (`.nvmrc` has 24).
- **Git.**

## Run against the live server (everyday work)

```
cd C:\Mohit\BVT\BVTGramaConnect
git checkout dev
git pull
npm ci
copy .env.example .env
npm run dev
```

Open http://localhost:3000/ (website) and http://localhost:3000/console/ (console). Both use the live server's data: `src/proxy.dev.ts` forwards `/api/` and `/media/` to `GC_DEV_API` in `.env` (`https://www.gramaconnect.com`, production), so the pages stay same-origin and the console's session login works as in production. Pages reload as you edit. The development server prepares each page when you open it, so pages, pictures and icons show later than on the real site; judge speed on a build (*Quick look without an API*).

- Log in to the console with your live Super Admin account. **Everything you save changes live data.** `npm run dev` prints a red "LIVE DATA" warning when it starts against the live server, as a reminder.
- To use another server (staging, or a local API on `http://127.0.0.1:8000`), change `GC_DEV_API` in `.env` and restart `npm run dev`.

## Build

```
npm run build
```

This writes `dist/` (website) and `dist/console/` (console) as static files, with the production settings by default.

`dist/` is **committed**, because the server deploys the committed build as it is. With every source change:

```
npm run build
npm run typecheck      # must print nothing
npm run check-dist     # fails if dist/ is older than the source, or not built with the production settings
npm test
git add -A dist        # plus your source changes, in the same commit
```

Nothing runs these checks on push (the GitHub workflow was removed on 18 Dec 2026), so run them before every commit.

### Quick look without an API

To see the pages only:

```
npm run build
python -m http.server 8080 --directory dist
```

Open http://localhost:8080/ (website) or http://localhost:8080/console/ (console login). Without the API the news line shows what the app brings, the points section has no amounts from the server, the Contact form shows "Could not send", and you cannot log in to the console. Press Ctrl+C to stop.

### Troubleshooting

| Problem | Fix |
|---|---|
| Console says "Your session has ended" | Normal after 30 idle minutes or a password change; log in again |
| Console says "This console is for Super Admins only" | The account lacks console access; sign in with a Super Admin account |
| `npm run dev`: every API call says "Set GC_DEV_API in .env" | Copy `.env.example` to `.env`, then restart `npm run dev` |
| `npm run dev`: login works but a save says "CSRF Failed" | Restart `npm run dev` so it reloads `src/proxy.dev.ts` |

## Tests

| Command | Checks |
|---|---|
| `npm test` | Unit tests: locale files, routes, the website's design rules, CSV import, wallet and report rules, dates, masking |
| `npm run test:build`, `test:i18n`, `test:links` | The built `dist/`: files and script size, texts and languages, links |
| `npm run test:csp`, `test:smoke`, `test:console`, `test:a11y` | The built pages in Chromium: content security policy, every page, the console, accessibility (axe) |
| `npm run test:perf` | Loading on a slow connection and a slow phone: `/`, `/faq/` and `/contact/` |
| `npm run test:all` | All of the above except `npm test` |

The `test:` commands need `npm run build` first; the ones in Chromium also need `npx playwright install chromium` once. They serve `dist/` on this machine with a made-up API, so they never touch live data. Settings and limits: `quality-checks/config/web-verify.json`; reports: `test-reports/` (git-ignored). Run `test:perf` on a quiet computer on mains power: a busy one gives far slower numbers.

## Settings

Set them in the environment, or copy `.env.example` to `.env`; the defaults are production's, so a release build needs no `.env`. `.env` is git-ignored; never commit it. No secrets are needed: the console logs in with a session cookie, and the apps hold no API keys.

| Variable | Default | Used by | Meaning |
|---|---|---|---|
| `GC_API_BASE` | `/api/v1` | both apps (built in) | Base URL of the API both apps call |
| `GC_SITE_URL` | `https://www.gramaconnect.com` (production) | website (built in) | Public address for canonical links, share previews, structured data, robots.txt, sitemap.xml, llms.txt |
| `GC_DEV_API` | none, required | `npm run dev` only | Server that `/api/` and `/media/` are forwarded to. Not part of the build: on the server both apps call the API on their own domain |
| `GC_PLAY_STORE_URL`, `GC_APP_STORE_URL` | empty | website (built in) | The Google Play and App Store buttons. A store with an empty value has no button; it is named in a "Coming soon" line |
| `GC_ANDROID_APK_URL` | `/downloads/bvt-grama-connect.apk` | website (built in) | The Android download: the main button until `GC_PLAY_STORE_URL` is set, then a small link under the store buttons (the APK is committed in `dist/downloads/`, by decision until the app is on Google Play: audit WEB-OPS-002). Set it empty to hide the link. See *Android APK download* below |

## The website today

Telugu first, English behind the language switch. The rules for its look are in `.claude/design-system.md`; the decisions behind them in `.claude/conventions.md`, items 11 to 20.

| Page | What it shows |
|---|---|
| Home `/` | One story from top to bottom: the opening with the app's home screen and the "Latest news" line; news people used to miss; who writes, checks and reads the news (panels that open one after the other, every 4 seconds); the evening; a day in the village; the wallet and its points; the download |
| How it works `/howitworks/` | The five levels (State, District, Mandal, Village, Panchayat) and who is in charge of each; then a post's way to the phone, step by step as the page scrolls |
| For officials `/officials/` | What officials can do in the app, and how to get a login |
| FAQ `/faq/` | Questions and answers as a chat, with a search box |
| Contact `/contact/` | Phone, email and office; a simple form (name, mobile number, village, message, all required); common problems with their answers |
| Privacy `/privacy/`, Terms `/terms/` | The legal texts (`legal` in the locale files; update `updated` when the wording changes). The village photos' credits are at the end of Terms |
| Delete account `/delete-account/` | Deletes a citizen's wallet account with an emailed code; the address given to Google Play |

- **Data from the server:** the newest posts for the news line (`GET /public/showcase/`), whether English and the wallet are on and the points amounts (`GET /app-config/`; the points section is hidden while the wallet is off), and the contact form (`POST /public/contact-messages/`, with an invisible honeypot field). The office address, phone, email and hours are in the locale files. Without posts the news line shows what the app brings, never sample notices.
- **Texts:** both languages in `locales/`, in short, everyday words. Never write visible text in the code.
- **Design:** take colours, spacing and text styles from `ui/theme.ts`. Icons are Material Symbols, never emoji. `npm test` checks these rules.
- **Pictures:** `.webp` only, at most 50 KB for phones and 122 KB for wide screens (checked by `npm test`). A new village photo needs its place, photographer and licence in `photos.ts`. The app screens (`public/assets/app-*.webp`) are real screens of the app: take them again when those screens change (`app-videos` and `app-saved` were drawn by the app's own code in a Flutter widget test, with sample posts).
- **Movement:** every page is complete and readable without animations. They are off for visitors who ask for less motion, and GSAP is not downloaded on 2G or with data saver on.
- **Phones and computers:** the phone layout is used below 820 px; the page links move into the menu below 1200 px. The scroll bar is hidden; scrolling works as usual.
- **Language:** a visitor's choice is remembered on their own device. Search results are in Telugu.
- **Addresses:** each page has its own (`src/website/routes.ts`); old `#faq`-style links still work. Other addresses show the site's 404 page, which Nginx must send (`error_page 404 /404.html`).
- **Console:** the website has no link to it; officials open `/console/` directly, and it is `noindex`.

## What changed from the console's prototype

Every mock dataset now comes from the API. Additions, in the prototype's own inline styles: username and password login, a change-password screen (forced at first login, and from the profile menu), server-side paging, loading and empty rows, Add User with username, email and mobile and a temporary password (typed or generated), Reset password and Unlock in the user panel, a dialog that shows a temporary password once with Copy, menus and buttons that follow the signed-in user's permissions, CSV import for villages, and an "Already decided by …" toast for review conflicts. From the owner's decisions: a Contact messages page, second roles and Reset password in the user panel, Urgent and event chips, video and Mark urgent in the post panel, one CSV export per report with no PDF, and readable audit labels. Full list: `.claude/architecture.md`.

Added on 26 Oct 2026:
- **Important numbers** page (contacts API): "For you" and helpline numbers with add/edit drawer, verify, remove and CSV import; a Types tab to add and switch off contact types.
- **Reports:** summary cards (posts, published, pending, rejected, last 30 days); admin "Avg time" from the server.
- **Users:** "Edit details" in the user panel (name, Telugu name, email, mobile). **My profile** changes your own name.
- **Geography:** LGD code; the same checks and help text as the mobile app (required name, no duplicate under one parent, 6-digit PIN, valid coordinates); a "Visible to citizens" switch in the edit form. A village's location is set by pasting a Google Maps link or `lat, lng` numbers, with "Find on Google Maps" and "View on map"; the number boxes open on request.
- **Login:** an eye button shows or hides each password; on reload a short loading screen replaces the login form until the session is checked.
- **Layout:** the sidebar and top bar stay fixed; only the page area scrolls.
- **Geography › Import CSV takes files of any size:** the console checks the file in the browser (UTF-8, required columns), splits it into parts of about 4,000 villages without splitting a mandal, checks every part, then imports part by part with a progress bar. Each part stays well under the 60 s request limit. Code: `src/console/csv-parts.ts`.
- **Services** page (same as the app's Super Admin › Services): the services citizens can request from Home. Add or edit a service (English and Telugu name, icon, colour, with a live tile preview), show or hide it, and set the Home order. Uses `/admin/services/`; until the server has it, the page shows the 8 built-in services read-only with a notice.

Added on 3 Nov 2026 (owner requests):
- **Phones and tablets:** the sidebar is a drawer behind a menu button; splits stack; filters sit two per row. Tables stay tables: pills, headers, dates and numbers stay on one line and a table wider than its card scrolls sideways inside it (scrollbars stay hidden).
- **Sidebar:** the pages in four groups (Dashboard and Reports; Content; Citizens; Admin), filtered by permission. "Posts" carries the pending count.
- **Notifications:** the bell opens the signed-in official's inbox (`GET /notifications/`, read one, read all, "Show older" by cursor), with an unread count that refreshes every minute. A row opens its post or service request. It no longer jumps to the audit log.
- **New post** (Posts page, needs `posts.create_post`): category, Telugu or English, title, message, up to 3 photos or one video, never both, or neither (lead's decision of 2026-11-13: photos JPG, PNG or WebP up to 10 MB; the video MP4 or MOV up to 60 MB and, since the lead's decision of 2026-11-14, up to 60 seconds, its length and first frame read in the browser; a longer video is refused in the form with "… is longer than 60 seconds."), who sees it (everyone, a district, mandal or village) and Urgent; `POST /posts/`, then each file in the order picked (`/posts/{id}/media/`, one per request; the video also sends `duration_s` and a `poster`) and `/submit/`. Once a photo is added only photos can be added, and once a video is added nothing else. A retry after a failed upload continues the same post. The post panel shows every photo and video.
- **Same as the app:** audit log type tabs (`/audit/?type=`, also used by Export), a district filter on Important numbers (`level`/`area_id`), and the Telugu name in My profile.
- **Dashboard:** "Pending by district" lists every district, most pending first, with a search box, and is as tall as the chart beside it. **Reports:** "Posts by area" scrolls inside its card, busiest districts first, zeros in grey.
- **Smaller fixes:** CSV exports say "Exporting…" and ignore repeat clicks; the account menu and the bell list close on an outside click or Escape; the user list shows the Telugu name or username under each name; keyboard focus is visible; drawn icons replace typed ›, + and ‹; Prev/Next are disabled at the ends.

Added on 14 Nov 2026 (decisions on the web audit; every finding's status is in `.claude/audit-status.md`):
- **Images:** the category icons and the logo load as same-size WebP copies (`public/assets/icon-<category>-120.webp`, `logo-mark-192.webp`).
- **Post videos at most 60 seconds:** New post refuses a longer video before sending it, and the server answers `400 video_too_long`. Banner ad videos keep any length, at most 60 MB.

Added in November and December 2026 (details: `.claude/conventions.md`, item 10, and `.claude/api.md`):
- **Citizen accounts, Referral tree and Referrals & points:** citizens' and officials' wallet accounts, referrals, points and wallet entries, with their CSV exports.
- **Distributor role:** when a Distributor leaves a village, the console asks who takes over their citizens.
- **Email and mobile number** are required for officials, and confirmed with a code before the wallet opens; **My wallet** is in the profile menu.
- **Reports:** wallet, referrals by area, top referrers and banners.

## Android APK download

While the app is not in the stores, the website's "Direct download" link downloads the Android APK straight from this site: `GC_ANDROID_APK_URL=/downloads/bvt-grama-connect.apk`. The server deploys only the committed `dist/`, so the APK (about 27 MB) is **committed** at `dist/downloads/bvt-grama-connect.apk`.

**Publishing a new APK:**

1. Build it in the app repo: `flutter build apk --release --split-per-abi`, and take `build/app/outputs/flutter-apk/app-arm64-v8a-release.apk`.
2. Copy it to `public/downloads/bvt-grama-connect.apk` here (same name; it replaces the old one).
3. `npm run build` copies it into `dist/downloads/`. Commit `dist/` and push; the next deploy serves it.

`public/downloads/` is git-ignored (only the copy in `dist/` is committed, so the file is in git once per version). On a machine without `public/downloads/`, `npm run build` puts the committed APK back into `dist/` from git, so a rebuild never drops it. Each new APK adds about 27 MB to the repository's history: fine until the app is on Google Play. Then set `GC_PLAY_STORE_URL` in `.env`, empty `GC_ANDROID_APK_URL`, rebuild, and remove `dist/downloads/`.

## When the designer changes a prototype

The components are now the source; a new prototype export is not copied in. Apply the designer's changes to the markup by hand (the website's `src/website/sections/`, the console's `src/console/screens/`, `panels/` and `layout/`), then check the pages in a browser (`.claude/operations.md`). The website has moved on from its prototype: *The website today* and `.claude/conventions.md` say what counts now.

## Console sign-in and session

- Username and password. The console uses a cookie session: `POST /api/v1/auth/session/login/` sets the HttpOnly `sessionid` cookie, so page scripts never see a token. Only users with the `web_admin.access_web_console` permission get in (today the Super Admin).
- CSRF: `src/console/api.ts` gets the `csrftoken` cookie from `GET /api/v1/auth/csrf/` and sends it as `X-CSRFToken` on every write.
- The session ends after 30 idle minutes, at logout, when the user is blocked, or when their password is changed or reset. The next call answers 401 and the console shows the login screen.
- No email is sent. Add User and Reset password take a temporary password, or generate one, and show it once for the admin to hand over in person. The person must choose their own password at first login.
- Each console page has its own address (`/console/#users`, `#reports`…), so Back and the swipe-back gesture move between console pages and a reload stays on the page. Going back past the first page while signed in keeps the console open and asks "Leave the console?" (Cancel, or Log out and leave), so no one leaves signed in by accident.

## Deploy

The BackEnd repo's `deploy/deploy.sh` publishes the **committed** `dist/` (no build on the server): `dist/` at `/` and `dist/console/` at `/console/`, as static files, including the APK in `dist/downloads/`. So build, run `npm run check-dist` and commit `dist/` before deploying (*Build* above). The pages need a Content-Security-Policy with `script-src 'self'`, `style-src 'self' 'unsafe-inline'` and `font-src 'self'`. They load nothing from Google.
