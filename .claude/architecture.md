# Architecture: website and console

One repo, one Next.js app, two pages, one build.

| App | Page | Component | Built to | Served at |
|---|---|---|---|---|
| Public website | `src/pages/index.tsx`, `src/pages/[page].tsx`, `src/pages/404.tsx` (via `src/website/SitePage.tsx`) | `src/website/Site.tsx` | `dist/index.html`, `dist/<page>/index.html`, `dist/404.html` | `/`, `/howitworks/`, `/officials/`, `/faq/`, `/contact/`, `/privacy/`, `/terms/`, `/delete-account/` (BVTGC-142); any other address gets `404.html` (Nginx `error_page`) |
| Super Admin console | `src/pages/console/index.tsx` (via `src/console/ConsolePage.tsx`) | `src/console/Console.tsx` | `dist/console/index.html` | `/console/` |

## Folder map

```
src/
  pages/                    routes only (Next.js Pages Router); each file just renders a page shell
    index.tsx               /              website home
    [page].tsx              /howitworks/, /officials/, /faq/, /contact/, /privacy/, /terms/, /delete-account/
    console/index.tsx       /console/      Super Admin console
    _document.tsx           <html lang>, no machine translation on the website

  website/                  public website
    Site.tsx                state and logic; render() only picks the sections
    SitePage.tsx            page <head>: titles, descriptions, structured data, page CSS
    sections/               what you see, one file per part
      Header.tsx  Footer.tsx
      Home.tsx              → home/Hero, Missed, Audiences, Evening, DayInVillage, Offers, Points, Download
      HowItWorks.tsx        → how/Levels, PostJourney
      Officials.tsx  Faq.tsx  Contact.tsx  Legal.tsx  DeleteAccount.tsx (BVTGC-142)  NotFound.tsx
    locales/                the words: every text a visitor sees, and nothing else
      te.json               Telugu
      en.json               English (same keys; i18n.ts makes TypeScript fail the build if one misses a key)
    i18n.ts                 loads the two locale files (and documents their sections)
    ui/
      theme.ts              colours, spacing, corners and text styles (rules: design-system.md)
      parts.tsx             pieces several sections use (icons, store buttons, phone frame, tricolour)
      icons.ts              icon names (Material Symbols; the shapes are in icons.svg beside it, put into each page by IconShapes); never emoji
    routes.ts               the pages and their addresses
    api.ts                  server calls (GCApi.get/post)
    motion.ts               scroll animations (GSAP): its own download at the first scroll or touch; elements carry `m-…` classes
    photos.ts               the village photos: place, photographer and licence of each (public/assets/village-*.webp)

  console/                  Super Admin console
    Console.tsx             all the state; sign-in, session, idle sign-out, navigation, dialogs, toasts and helpers
                            shared by the screens; renderVals() spreads in each module's view; render() only
                            picks the screen and panels
    model.ts                the console's own shapes (State, forms, rows) and small shared helpers (pager, ROLE)
    logic/                  one screen's logic per file, called by Console.tsx (audit WEB-ARCH-001):
      host.ts               ConsoleHost: what a module may use of the console (state, setState, api, toast, fail…)
      dashboard.ts          Dashboard
      geography.ts          Geography and the villages CSV import
      users.ts              Users, Add User and the user panel
      posts.ts              Posts and the post panel
      compose.ts            New post (photos or one video)
      reports.ts            Reports
      audit.ts              Audit log
      messages.ts           Contact messages page and its View panel
      requests.ts           Service requests page and its side panel
      services.ts           Services and Bills & Recharges catalogues
      ads.ts                Sponsored banners page and its form
      numbers.ts            Important numbers and contact types
      settings.ts           Settings
      wallet.ts             Citizens & wallet (BVTGC-139/140): accounts, the account panel, the wallet dialogs
      notifications.ts      the bell (the once-a-minute refresh stays in Console.tsx with the idle sign-out)
    AppShell.tsx            the signed-in console's markup (sidebar, top bar, screens, panels, dialogs): its own download,
                            loaded with React.lazy after sign-in (WEB-PERF-003); Console.tsx keeps the logic and state
    ConsolePage.tsx         page <head> (noindex), page CSS; loads Console client-only
    layout/                 AuthLayout (sign-in frame), Sidebar, TopBar, Notifications (the bell's list)
    screens/                one file per screen: Login, ChangePassword, Dashboard, Geography, Users, Posts,
                            Reports, Audit, Messages, Requests, Services (and bills), ServiceTabs, Ads,
                            Numbers, Settings, CitizensWallet, Checking
    panels/                 side panels, forms and dialogs: DetailPanel (PostDetail, UserDetail), UserDrawer,
                            RequestPanel, ServiceForm, AdForm, ComposeForm (New post), NumberForm, TypeForm,
                            ConfirmModal, ImportProgress, Toasts, CitizenAccountPanel and WalletDialog (Citizens & wallet)
    ui/parts.tsx            pieces several screens use (TickBox, SelBar, Pager, DistrictOptions)
    types.ts                the API data the console reads and sends
    walletText.ts           Citizens & wallet's small rules and words, without React (quality-checks/wallet-console.test.mjs)
    api.ts                  server calls (session login, CSRF header, downloads)
    csv-parts.ts            CSV import: checks the file and splits it into parts
    ds.tsx                  Badge and IconBadge from the design system

  shared/                   used by both apps
    PageHead.tsx            <head>: viewport, design-system stylesheets, self-hosted fonts, SEO tags
    dc.tsx                  I(), css(), list(), val(): the rendering rules of the old runtime
    config.ts               { apiBase, siteUrl } from GC_API_BASE / GC_SITE_URL at build time
  types/react-css.d.ts      lets inline styles set CSS custom properties ("--d")
  proxy.dev.ts              `npm run dev` only: forwards /api/ and /media/ to GC_DEV_API
public/
  _ds/grama-connect/        design-system CSS and tokens from the prototype (never edit)
  assets/                   logo, photos, icons, share image (og-image.jpg), fonts/, scenes.css (the website's scroll scenes)
scripts/seo-files.mjs       after the build: dist/robots.txt, sitemap.xml, llms.txt for GC_SITE_URL (pages from routes.ts)
scripts/defer-hydration.mjs after the build: website pages load their scripts after the first paint (scripts/boot.js)
scripts/build-stamp.mjs     last build step: dist/BUILD-STAMP.md, and the committed APK put back if the build dropped it
scripts/check-dist.mjs      `npm run check-dist`: the committed dist/ matches the source and production settings
scripts/build-info.mjs      shared by the two above: settings, source fingerprint
quality-checks/             `npm test`: unit tests (node:test); verify/: checks of the built dist/ (`npm run test:all`)
next.config.ts              static export to dist/, build settings
tsconfig.json               TypeScript, strict
```

## How the components are built

Both apps were Design Canvas pages (an HTML template plus a logic class, compiled in the browser by a runtime). On 22 Oct 2026, with the owner's approval, they were converted to a Next.js app with no visual change: every page of both apps was compared pixel by pixel against the runtime version at 375, 1280 and 1440 px, in both languages, and matched exactly.

Each component is one React class component, in the prototype's shape:

| Part | What it does |
|---|---|
| Logic class | `state`, `setState`, `componentDidMount` and `renderVals()`, which returns every value the markup uses. Kept exactly as it was in the prototype logic (`extends React.Component` instead of `DCLogic`). |
| `render()` | `const v = this.renderVals(); return (…JSX…)`. The prototype template converted one to one: same elements, same inline styles, same order. |
| `src/shared/dc.tsx` | Keeps the runtime's output identical. `I(x)` renders a value as `<span class="sc-interp">` (null for `undefined`, `null` and booleans). `css(s)` turns an inline style string into a style object. `list(x)` makes a loop over a missing list render nothing. `val(x, d)` gives `value`/`checked` the runtime's default for `undefined`. |
| Design-system components | `<ds.Badge>` and `<ds.IconBadge>` sit inside `<div class="sc-host-x">`, as the runtime placed them. |

Data enters only through the logic class (`state`, `renderVals()`). Markup reads `v.<key>`. Do not compute in the JSX what belongs in `renderVals()`.

The console renders client-only (`next/dynamic` with `ssr: false`), as the prototype did. The website is rendered at build time (for search engines): its HTML is complete and right at every width (phone/wide differences are CSS; see "First paint before React" below), and `Site.tsx` adds `gc-ready` to `<html>` on mount, which switches on the ladder's lines (How it works) and the other effects. Code in `Site.tsx` that runs while rendering must not touch `window` or `document`. Each page's global CSS (`:root`, `body`, links, inputs) sits in its own `<style>`, and each page is its own HTML document, so the two never meet. Animation names differ (`mk-` for the website, `sa-` for the console).

## Website

- `src/website/Site.tsx` is the approved prototype `Public Website.dc.html` with the allowed port changes.
- Pages switch in component state (`state.page`): `home`, `how`, `officials`, `faq`, `contact`, `privacy`, `terms`, `delete` ("Delete my wallet account", BVTGC-142: two calls, an email code, no login; not in the menus; its address is in the privacy policy and given to Google Play). `go()` pushes the page's address (`/faq/`) onto the history, and `popstate` sets the page from the address, so Back and Forward work; old `/#faq` links move to `/faq/`. Below 820 px the layout is the phone one (CSS, `rsp()`); the header's page links move into the menu below 1200 px (`gc-nav-wide`/`gc-nav-phone`).
- The 404 page (`src/pages/404.tsx`, `notFound`) is the same component with `state.missing` set: the header and footer with the not-found message (`sections/NotFound.tsx`) between them, until the visitor goes to a real page. It is `noindex`.
- Keyboard and screen readers: "Skip to main content" (`.gc-skip`, the first element, off screen until focused) focuses `<main id="main">`; after a page change through a link, Back or Forward, `componentDidUpdate` focuses the new page's `h1` (`focusPage`), not on the first load.
- Every Telugu and English text is in `src/website/locales/te.json` and `en.json` (loaded by `i18n.ts`); the code holds no visible text. Telugu is the default; a visitor's switch to English is remembered on their own device (`localStorage` key `gc-lang`, wrapped in try/catch) and applied when the page starts, so the exported HTML stays Telugu. Search results (titles, descriptions) are Telugu, ending in the English brand name.
- Data: the office details are in the locale files and the store links are build settings (`GC_PLAY_STORE_URL`, `GC_APP_STORE_URL`), not fetched; `GET /app-config/` can switch English off; the Contact form posts to `POST /public/contact-messages/`. `GET /public/showcase/` fills the hero's news ticker (`feed`), cached per language; without posts the ticker shows what the app brings. An invite link's `?ref=` shows the friend's referral code in the download panel (BVTGC-141, `wallet.ts`, no server call); the privacy policy and terms describe the citizen wallet (accounts, points, deletion).

## Console

- `src/console/Console.tsx` holds all the state and what every screen shares: sign-in and the session, the idle sign-out and the bell's once-a-minute refresh, navigation, the confirm dialog, toasts, the geography tree, row selection, Telugu name suggestions and the profile menu. Each screen's logic lives in its own module in `src/console/logic/` (audit WEB-ARCH-001, split from 14 to 16 Nov 2026, PRs #14 to #28): its loaders, actions and its part of `renderVals()` (a function such as `contactsView(host)` that `renderVals()` spreads in). A module reaches the console only through `ConsoleHost` (`logic/host.ts`), which `Console.tsx` builds as `this.host`; modules may import each other's exported loaders (the Dashboard's cards call `loadPosts` and `loadUsers`). A new screen gets its own module the same way. The split changed no behaviour: `Console.tsx` went from 3,395 to 873 lines, and each step was checked against the code before it (at the end 554 scenarios: HTML, server calls, toasts, dialogs and state identical), with mistakes planted on purpose to prove the checks catch them. Loaders per page call the API through `this.api` (`src/console/api.ts`). Adapters turn API objects into the exact view-model shapes the markup binds to. Static maps translate API enums such as `UNPUBLISHED` into prototype keys such as `TakenDown`. `fail(e)` is the single error handler.
- **Sign-in:** username and password through a Django session. `src/console/api.ts` first calls `GET /auth/csrf/` for the readable `csrftoken` cookie, then `POST /auth/session/login/`; the server sets the HttpOnly `sessionid` cookie, so page scripts never see a token. Every call is same-origin with cookies, and every write sends `X-CSRFToken` (read from the cookie on each request, because Django rotates it at login). On page load the console calls `GET /me/`; a 401 keeps the login screen. Only users with `web_admin.access_web_console` get in. When `must_change_password` is set, the change-password card comes first; the same card opens from "Change password" in the profile menu, with "‹ Back" instead of "‹ Sign out". A 401 from any call (idle timeout, logout elsewhere, block, password reset) returns to the login screen with "Your session has ended". The bell's once-a-minute poll keeps the server session fresh, so the console also signs itself out (same message, and `POST /auth/session/logout/`) after 30 minutes without a key press, click, scroll or pointer move (`IDLE_MS`). Every sign-out puts the whole state back to `INITIAL` (lists, panels, forms, timers), and answers still on their way are dropped: each list and panel load takes a `ticket()`, and only the latest one may write its result.
- **Permissions:** `GET /me/` returns `permissions` as `app_label.codename` strings. The console hides sidebar pages (`NAV_PERM`), Add User and its role choices (`accounts.manage_*`), Settings in the menu, Audit Export CSV and the user panel's buttons (the user's `allowed_actions`). A missing list means no permissions. The server still enforces every action.
- **Additions to the prototype**, all in the prototype's own inline styles: username and password fields; the change-password card; a pager under Users, Posts and Audit (server-side, 20 per page); empty and loading rows; "Reset password" in the user panel; a Roles list with Remove and "+ Add role" in the user panel; a Contact messages page after Audit Log, built like the Audit Log page, with a masked mobile, no message column and a View panel built from the service request panel (`panels/ContactPanel.tsx`; audit WEB-DP-001, 13 Nov 2026); Urgent and event chips, a video player and Mark urgent in the post panel; one Export CSV handler per report and no Export PDF; labels for every audit action key; Username, optional Email and Mobile, and "Temporary password (optional)" with Generate in Add User; "Import CSV"; "Change password" in the profile menu; Reset password (a dialog with Generate) and Unlock in the user panel; a dialog that shows a temporary password once, with Copy and no Cancel; bindings for the signed-in name, state name, category filter and real photos. A `409 already_decided` review answer shows in the existing toast. **Citizens & wallet** (BVTGC-139/140, approved mockup BackEnd `docs/features/citizen-wallet/mockups/console.html`, Admin's approval of 2026-11-25): a page in the Citizens group of the side bar, built from the Users and Contact messages screens (search, filters, table, pager), an account panel built from the Contact message panel, and its own dialog built from the confirm dialog (a call-back tick, an email, a reason, the server's field errors under each field).
- The console is a fixed 1440 px canvas, as designed. The login screen fills the window (`frameW`/`frameH`).

## Build and serving

- **First paint before React (website):** the exported HTML is complete and right at every width (phone/wide differences are CSS: `rsp()` in `src/website/ui/theme.ts`), so `scripts/defer-hydration.mjs` swaps Next.js's `<script defer>` tags for `scripts/boot.js` (published as `/_next/static/boot-<hash>.js`), which loads them in order once the browser reports its first contentful paint (3 s at most), with `<link rel=preload fetchpriority=low>` so they download meanwhile. The page shows at once; the effects switch on when React starts (`.gc-ready`). Until then the buttons have no handlers (several seconds on 2G, audit WEB-PERF-001), so `boot.js` holds a button tapped before `.gc-ready` (only the last one, at most 15 s old) and taps it again once React is ready; links are left alone, as they work without scripts. Text typed into the Contact form before then, which React empties when it starts, is given back to the form's onChange (as typing does), before an early Send is replayed. A script that fails to download is fetched again twice (after 2 s and 6 s). If the page is still not ready 10 s after every script has loaded, `boot.js` stops holding taps. Nothing on screen changes. The console is unchanged.

- `npm run build` runs `next build --webpack` with `output: "export"`: it writes `dist/index.html`, `dist/console/index.html`, `dist/_next/` (scripts and chunks) and copies `public/` into `dist/`. The `GC_*` settings (environment first, then `.env`, then production defaults) are built into the scripts. `dist/` is committed, with `dist/BUILD-STAMP.md` recording the source fingerprint and settings it was built from (`conventions.md`, "Git").
- **Webpack and the Pages Router on purpose:** their pages carry only external `<script src="/_next/…">` tags plus a JSON data block, so the production Content-Security-Policy works without `'unsafe-inline'`. The App Router and Turbopack add inline scripts that the CSP would block.
- All paths are absolute (`/_next/`, `/_ds/`, `/assets/`): the console page loads its scripts from the site root, so `/` and `/console/` must be served from the same `dist/` build.
- **Development:** the BackEnd repo serves `dist/` at `/` (`web_public` app, `WEB_PUBLIC_DIR`, default `../BVTGramaConnect/dist`) and `dist/console/` at `/console/` (`web_admin` app, `WEB_ADMIN_DIR`, default `../BVTGramaConnect/dist/console`) while DEBUG is on.
- **Production:** the BackEnd repo's `deploy/deploy.sh` clones this repo to `/srv/gramaconnect/web` (setting `REPO_WEB`), uses the committed `dist/` as it is (its `WEB_API_BASE` is then ignored; it runs `npm ci` and `npm run build` only when `dist/` is not committed), and copies `dist/` (without `console/`) to the web root's `public` folder and `dist/console/` to its `console` folder. Nginx serves `/` and `/console/` from those two folders and proxies `/api/` to Gunicorn. Everything is on one domain, so both apps call the API with relative URLs and need no CORS.
