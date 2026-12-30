# Design system: how to build UI here

Read this before any UI change, on the website or in the console. It says what counts **now**; `conventions.md` items 1 to 21 are the history of how it got here. Where they differ, this file wins. When the owner approves a new design rule, change this file in the same piece of work.

## The idea

People in villages, many on budget phones and new to apps, must understand every screen at once.

- **Simple, neat, clean.** Plain and clear beats clever. If someone has to work out how a thing works, it is wrong. (The Contact page was a postcard, then a sentence form with a turning wheel; the owner rejected both for an ordinary form.)
- **Everyday words.** Short sentences village people know: "last date", not "deadline"; "checks", not "verifies". Telugu first, English beside it.
- **Only the truth.** Show what the server sends or what the app really does. No sample notices, invented people, names or numbers, no built-in fallback lists.
- **One look.** Take every colour, size and gap from the shared files. Reuse a part before writing one.

## Steps for any UI change

1. Find the section or screen, and the shared part that already does it (tables below).
2. Take values from `ui/theme.ts` (website) or `ui/parts.tsx` (console). Write no new colour, size, corner or spacing in a section.
3. Website: put every text, labels and alt text too, in **both** `locales/te.json` and `en.json`.
4. Build all states: loading, empty, error, disabled, done.
5. Check phone and computer sizes, both languages, keyboard only, and reduced motion.
6. `npm run typecheck`, `npm test`. Update this file if a rule changed.

## Website (`src/website/`)

### Colours (`ui/theme.ts`)

| Name | Value | Use |
|---|---|---|
| `ink` | #0A2550 | Headings, navy sections |
| `blue` | #0D3B7A | Buttons, links, anything to press |
| `muted` | #4A5868 | Running text |
| `cream` | #F6F8F3 | Page background (white for every other section) |
| `line` | #E3E8DF | Thin lines between rows |
| `greenText`, `orangeText` | #1d7a33, #9a4a08 | Small text, or behind white text |
| `green` | #1F8A3B | Icons and rules only; too light for small text |
| `sun` | #f2dd3d | One word or number on navy or on a photo; never a section background |
| `red` | #b3261e | Errors |
| `CAT` | announce, schemes, news, updates, location | Each kind of news: `color`, pale `bg`, `icon` |

Text needs 4.5:1 contrast. No gradients for decoration (only as shading behind text on a photo). A whole screen of colour uses blue, ink, teal (`CAT.location.color`), `orangeText` or `greenText`; no purple and no bright orange at that size.

### Type and space

- `ui(v)` gives the text styles: `h1`, `h2`, `h3`, `lead`, `body`, `small`, `label`, `kicker`. Titles are Rubik, text Nunito Sans, Telugu the "Telugu UI" face. Titles stay modest: the home opening at most 76 px (Telugu 70), page titles 42 (36), section titles 34 (30). Running text is 16 px; nothing under 13 px.
- `wrap` is the page width (1184 px of content), `gutter` the side space, `sec` the space above a section, `headGap` from a heading to its content, `split` two columns (title left, content right; one column on phones), `radius` the corners (24, 16, 12 px).
- Phone or wide values: `rsp(wide, phone)` in the style, or the classes `gc-wide` / `gc-phone`. Phone is below 820 px. Never choose by JavaScript: the page is built ahead of time.

### Parts to reuse

| Need | Use |
|---|---|
| Main / second button | `className="gc-pill"` with `pillDark` / `pillLight` |
| Text link on its own; in a sentence | `className="gc-link"` with `textBtn` and `arrow`; `link` |
| Form | a label above each box (`label`, `field`), a red star when required, the error under the box, one full-width button. Copy `sections/Contact.tsx` |
| White card (forms), coloured panel | `card`, `panel` |
| Icon; white icon on a round | `Icon`; `IconDot` (`ui/parts.tsx`) |
| App screen in a phone frame | `Phone` |
| Village photo | `Village` (names in `photos.ts`) |
| Download buttons | `StoreButtons` |
| "Done" tick | `doneTick` |

- Going to a page is a link; doing something is a button. Only what can be pressed moves on hover. Touch targets are 44 px or more.
- **Icons:** Google Material Symbols only, from `ui/icons.svg` (add the shape there and its name in `ui/icons.ts`). Never emoji or emoji-style pictures.
- **Pictures:** `.webp` only; at most 50 KB for a `-phone` file, 122 KB for a wide one. Only the home opening's photo may be heavier, with a `-2x` file for sharp screens (owner, 29 Dec 2026: it looked soft; limits in `quality-checks/website-ui.test.mjs`). Real village photos, one place per section, no people's backs in the opening. A new one needs its place, photographer and licence in `photos.ts`. No drawn houses, and no computer-made pictures: the opening shows real villages.

### Sections

- On the home page, neighbouring sections must not look or move alike: change the layout, not only the colour. Do not fill a page with the same card grid.
- Forms, help and contact pages are the opposite: ordinary, still and obvious, every answer open.
- The 404 page says what happened in plain words, gives the way home, and lists the main pages with a line on each. No big "404".
- The home page is one story, in the order of `sections/Home.tsx`. Each part says one thing once: before adding a text, photo or app screen, check that no other part has it (the owner found repeats: the write-check-read steps twice, the same drummers, two orange suns). At most two dark parts in a row, the opening included.
- The home opening: the tree on the left, the message large on the right, a text in each lower corner; no phone picture in it (owner, 29 Dec 2026; `conventions.md` item 25).
- Nothing may leave a gap or be cut off at any size. Test the opening from 320 to 1920 px wide and at low heights (a 1080p laptop at 150 % has only about 540 px).

### Movement

- Text and titles stay still. A movement explains something or gives feedback; otherwise leave it out.
- Animate `transform` and `opacity` only (`clip-path` to open a section out to full width). Small feedback 120 to 250 ms with `var(--ease-out)`; `var(--spring)` for things that land.
- In a scroll scene the old line leaves before the next one comes, with no empty screen between them. Moving things never cross a title.
- Nothing loops without end. The FAQ's question marks stay (the owner wants them, moving): they pop up, nod twice, drift apart on scroll and lean to the search box in use.
- Write the still page first. Scroll scenes are CSS in `public/assets/scenes.css`, inside `@supports (animation-timeline:view())` and `prefers-reduced-motion:no-preference`; GSAP (`motion.ts`, `m-…` classes, one movement per section) only for what CSS cannot do.
- A scene that stays fixed uses `position: sticky`, and only where it fits: computers (820 px wide or more) from 480 px of height, phones from 550 to 600 px. Keep the same condition in the CSS and the script. On lower screens the same content simply scrolls. Ancestors use `overflow: clip`, not `hidden`, or sticky stops working.

### Owner said no (do not bring back)

Services or bills on the home page as shop fronts, shutters, coloured tiles, a list of samples or giant words; a progress line on the top edge; "Tap the drum" or play buttons; a yellow background behind the wallet; the "7 Now it's your turn" mark; "Points are not money…" on the home page; any "on hold" wording for points; the steps of asking for a product (say only that we have products people can buy, in the village, from the distributor); the envelope look, sentence form or topic wheel on Contact; a visible scroll bar; real place names in the How it works levels; a zoom icon on pictures, or pictures that enlarge.

## Console (`src/console/`)

A work tool for Super Admins: calm, dense, the same on every screen. Keep its look; no website-style scenes or photos.

| Need | Use (`ui/parts.tsx`) |
|---|---|
| Search, filter | `SearchBox`, `Filter`; `SearchSelect` for a long list |
| Status filter with counts; page sections | `StatusPills`; `SegmentTabs` |
| Table | `TableFrame` with `th`, `td`, `strong`, `sub`; `OpenRow` ending in `GoCell`; `Pager` |
| White panel with a title, note and link; two side by side | `Panel`, `PanelLink`, `Pair`; `ExportCsv` in a report |
| Names with a number each | `Numbers` |
| Place in a table: Guntur › Tenali › **Kolakaluru** | `AreaChain` with `areaChain()` (`model.ts`) |
| Ticked rows and actions on them | `TickBox`, `BulkBar` |
| Empty list or failed load | `EmptyState` |
| Status, small mark | `Tone`, `Tag` |
| Side panel | `SidePanel` with `PanelHeading`, `Facts`, `PointsList`, `Balance` |
| Buttons | `ActButton` (`primary`, `go`, `secondary`, `danger`), `PillButton` |
| Confirm, message | the confirm dialog (`panels/ConfirmModal.tsx`), toasts through the console's `toast` / `fail(e)` |

- Colours: navy #0A2550 titles, blue #0D3B7A actions, #3b4a5c text, #647182 quiet text, #cfd8e3 field edges, #eef2f6 lines, #b3261e danger. Tones: green #e4f4df / #1d7a33, orange #fff0dc / #b35a0e, blue #e3f0fb / #0D3B7A.
- Sizes: text 13 to 14 px, quiet text 12, panel headings 15. Buttons and fields 38 px high; pills fully round, fields 10 px corners, cards 14 px.
- A row opens its panel on a click anywhere, or Enter; an arrow ends it, no View or Open button. At most one short button stays in the row (Block, Mark handled). Details and other actions live in the panel, not in more columns. A zero or "—" is grey. Mobile numbers are masked in lists.
- Danger is red outline and asks first, saying what will happen. Rejecting, blocking and taking down need a reason.
- The page's add button sits at the right of its first row (tabs or status pills), never on a line of its own on a computer.
- Side bar (`layout/Sidebar.tsx`, styles in `ConsolePage.tsx`): the page you are on is the one white row; other rows are light text on navy; an orange count has navy numbers and says what waits ("Posts, 11 to review"). The logo and the note stay, only the list scrolls, with no shadow or light edge (owner, 28 Dec 2026). Rows are 38 px with 18 px between groups at every laptop height: never squeeze them to fit. Logo, group names and icons start on one line, 24 px from the edge, and the logo area is as high as the top bar (64 px). On a phone it is a drawer: 44 px rows, a Close button, Escape and a tap outside close it, and focus goes back to the menu button. The first Tab stop is "Skip to content"; the page title is the `h1`.
- Every column and the arrow must be in sight at 1280 px. Below 900 px the side bar is a drawer; below 1220 px a table with `className="sa-stack"` shows each row as a short block: `sa-main` on the name cell, `data-l="Points"` on a cell that needs its column's name (all the `sa-*` cell classes are explained in `ConsolePage.tsx`). Nothing scrolls sideways on a phone except the status pills. A line with its own buttons uses `sa-line` and `sa-line-acts`.
- Dashboard: few panels, each a plain list. Numbers in one strip, what waits on someone first, two equal columns, orange or red only for what waits or is overdue; no box per number.
- A console feature the app also has must change in the app too, with the same words and flow.
- Products are not a shop (owner, 29 Dec 2026): no icon set, colours or product tiles. A product is a name, a price, who sees it and one optional photo; without a photo, a plain box. Citizens see a plain list, apart from the services' tiles.
- New UI is shown even while the backend is not ready, saying so ("Not available yet"); it is never hidden for that reason. Hiding by permission, or by a setting the owner switched off, stays.

## Never

- `public/_ds/` edits, a new font, a CSS or component library, anything loaded from another site.
- Inline scripts (the production security policy blocks them).
- `color`, `fontSize` or spacing invented inside a section.
- Visible text written in website code.
