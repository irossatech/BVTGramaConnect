// One website page: its <head> (title, description, share preview, canonical address, structured data), a
// summary for browsers without JavaScript, and the site itself. The site is rendered at build time, so the
// exported HTML already holds the page's text for search engines, link previews and AI assistants.
import { startTransition } from "react";
import PageHead from "../shared/PageHead";
import config from "../shared/config";
import Site from "./Site";
import LOCALES, { FAQS } from "./i18n";
import { pathOf, type Page } from "./routes";
import { IconShapes } from "./ui/parts";

// React starts the page in small steps, with room for a tap in between. The Pages Router starts it in one block (about
// 300 ms on a slow phone); React's own advice, and what the App Router does, is to start it inside startTransition.
// This file runs before Next.js calls hydrateRoot.
if (typeof window !== "undefined") {
  const client: { hydrateRoot: typeof import("react-dom/client").hydrateRoot } = require("react-dom/client");
  const start = client.hydrateRoot;
  client.hydrateRoot = (...args) => {
    let root!: ReturnType<typeof start>;
    startTransition(() => {
      root = start(...args);
    });
    return root;
  };
}

const CSS = `
/* "Telugu UI": the mobile app's Telugu face (Noto Sans Telugu scaled to 88% with tighter line metrics), so Telugu sits
   at the same size as the Latin text. Telugu characters only, so English pages never download it.
   "optional": a font that arrives late is not swapped in mid-view, which moved the page on slow phones (layout shift
   0.137 on the home page, audit WEB-PERF-101, 2026-11-23); it is cached and used from the next page load.
   "Telugu UI Local": until then, the phone's own Noto Sans Telugu (every Android phone has it) with the same 88% size
   and line metrics, so the page looks the same either way. The web copy of Noto Sans Telugu (124 KB) is no longer in
   the website's font lists: as the fallback of a late "Telugu UI" it was downloaded and swapped in, a second
   download and a 0.7 s re-layout on a slow phone. */
@font-face{font-family:"Telugu UI";src:url(/assets/fonts/telugu-ui-400.woff2) format("woff2");font-weight:400 500;font-display:optional;unicode-range:U+0C00-0C7F,U+0964-0965,U+200C-200D,U+25CC}
@font-face{font-family:"Telugu UI";src:url(/assets/fonts/telugu-ui-600.woff2) format("woff2");font-weight:600;font-display:optional;unicode-range:U+0C00-0C7F,U+0964-0965,U+200C-200D,U+25CC}
@font-face{font-family:"Telugu UI";src:url(/assets/fonts/telugu-ui-700.woff2) format("woff2");font-weight:700 900;font-display:optional;unicode-range:U+0C00-0C7F,U+0964-0965,U+200C-200D,U+25CC}
@font-face{font-family:"Telugu UI Local";src:local("Noto Sans Telugu"),local("NotoSansTelugu-Regular");font-weight:400 600;size-adjust:88%;ascent-override:95%;descent-override:30%;line-gap-override:0%;unicode-range:U+0C00-0C7F,U+0964-0965,U+200C-200D,U+25CC}
@font-face{font-family:"Telugu UI Local";src:local("Noto Sans Telugu Bold"),local("NotoSansTelugu-Bold");font-weight:700 900;size-adjust:88%;ascent-override:95%;descent-override:30%;line-gap-override:0%;unicode-range:U+0C00-0C7F,U+0964-0965,U+200C-200D,U+25CC}
:root{--blue-900:#0D3B7A;--green-600:#1F8A3B;--orange-500:#E9791E;--text-heading:#0A2550;--font-latin:"Rubik","Noto Sans Telugu",sans-serif;--font-telugu:"Nunito Sans","Noto Sans Telugu",sans-serif}
body{margin:0;background:#F6F8F3;-webkit-tap-highlight-color:rgba(13,59,122,.12);font-family:"Nunito Sans","Telugu UI","Telugu UI Local",sans-serif;color:#17212e;-webkit-font-smoothing:antialiased}
a{color:#0D3B7A}a:hover{color:#0A2550}
a,button{touch-action:manipulation}
::selection{background:#cfe0f5;color:#0A2550}
input,textarea,select,button{font-family:inherit}
/* Cursor: the arrow everywhere; the hand on links and buttons; the text cursor only where you type. */
body{cursor:default}
a[href],button:not(:disabled),[role=button],summary,label[for],select{cursor:pointer}
input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]),textarea,[contenteditable=true]{cursor:text}
button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible,[role=region]:focus-visible{outline:2px solid #0D3B7A;outline-offset:2px}
/* On the navy, blue and green panels the ring is white, or it could not be seen. */
.gc-dark :focus-visible{outline-color:#fff!important}
.gc-ticker:focus-visible{outline-color:#fff!important;outline-offset:-4px!important}
/* "Skip to main content": off screen until Tab reaches it (audit WEB-A11Y-005). main and the page heading take focus
   from it and after a page change (tabindex -1) without a ring around the whole block. */
.gc-skip{position:absolute;left:12px;top:-64px;z-index:100;padding:12px 18px;border-radius:999px;background:#0D3B7A;color:#fff;font-weight:700;text-decoration:none}
.gc-skip:focus{top:12px}
.gc-site main:focus,.gc-site h1:focus{outline:none}
@keyframes mk-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
/* Micro-interactions: quick (120-250 ms), ease-out, small distances. Hover effects only on devices that hover, and only
   on what can be pressed: a row that moves under the pointer looks like a link (owner's UI clean-up, 2026-12-23). */
:root{--ease-out:cubic-bezier(.16,1,.3,1)}
.gc-site button,.gc-pill{transition:transform .12s var(--ease-out),background-color .15s ease,border-color .15s ease,color .15s ease,box-shadow .2s ease}
.gc-site button:not(:disabled):active,a.gc-pill:active{transform:scale(.97)}
.gc-site input,.gc-site textarea{transition:border-color .15s ease,box-shadow .15s ease}
.gc-site input:focus,.gc-site textarea:focus{border-color:#0D3B7A!important;box-shadow:0 0 0 3px rgba(13,59,122,.14);outline:none}
/* The menu button's three lines turn into the X that closes it, and back. */
.gc-burger path{transform-origin:12px 12px;transition:transform .22s var(--ease-out),opacity .12s ease}
[aria-expanded=true]>.gc-burger path:nth-child(1){transform:rotate(45deg) translateY(5px)}
[aria-expanded=true]>.gc-burger path:nth-child(2){opacity:0}
[aria-expanded=true]>.gc-burger path:nth-child(3){transform:rotate(-45deg) translateY(-5px)}
.gc-arrow{display:inline-block;transition:transform .18s var(--ease-out)}
.gc-globe,.gc-logo img{transition:transform .35s var(--ease-out)}
.gc-link{text-decoration:none;text-underline-offset:4px}
/* Nav links: a short underline grows from the centre on hover; the current page keeps its soft pill. */
.gc-nav{position:relative;white-space:nowrap}
.gc-nav::after{content:"";position:absolute;left:14px;right:14px;bottom:8px;height:2px;border-radius:2px;background:#0D3B7A;transform:scaleX(0);transition:transform .25s var(--ease-out)}
.gc-nav[aria-current]::after{display:none}
@media (hover:hover){
.gc-pill:not(:disabled):hover{transform:translateY(-2px);box-shadow:0 10px 22px -10px rgba(10,37,80,.5)}
.gc-nav:not([aria-current]):hover{color:#0D3B7A!important}
.gc-nav:hover::after{transform:scaleX(1)}
.gc-logo:hover img{transform:rotate(-6deg) scale(1.05)}
.gc-link:hover{text-decoration:underline}
.gc-nf a:hover b{text-decoration:underline;text-underline-offset:4px}
.gc-link:hover .gc-arrow,.gc-pill:hover .gc-arrow,.gc-nf a:hover .gc-arrow{transform:translateX(4px)}
.gc-foot a:hover{color:#fff!important;text-decoration:underline!important;text-underline-offset:4px}
.gc-lang:hover{background:#eef4fb!important}
.gc-lang:hover .gc-globe{transform:rotate(-20deg)}
.gc-faq:hover{box-shadow:0 10px 24px -12px rgba(10,37,80,.45)}
.gc-tilt a:hover{background:#eef4fb}
}
/* Hero entrance: plain CSS, so it plays as the page paints instead of waiting for the script. A slide only, no fade:
   the hero stays visible from the first paint, so the browser counts it as shown at once (Largest Contentful Paint). */
@keyframes gc-in{from{transform:translateY(16px)}}
.gc-in{animation:gc-in .7s var(--ease-out) both;animation-delay:var(--d,0ms)}
/* Phone (under 820 px) and wide layouts in CSS (ui/theme.ts rsp()), so the built page is right at every width. */
:root{--gc-m:initial;--gc-d: }
@media (max-width:819.98px){:root{--gc-m: ;--gc-d:initial}.gc-wide{display:none!important}}
@media (min-width:820px){.gc-phone{display:none!important}.gc-stick{position:sticky;top:112px}}
/* A day in the village: the dot of the moment being read fills. */
.gc-tl-dot{transition:background-color .3s ease,transform .3s var(--ease-out)}
.is-now>div>.gc-tl-dot{background:currentColor!important;transform:scale(1.2)}
/* Privacy and Terms: the list of parts. */
.gc-toc{max-height:calc(100vh - 400px);overflow:auto;border-left:2px solid #E3E8DF}
.gc-toc a{display:block;padding:5px 12px;margin-left:-2px;border-left:2px solid transparent;font-size:14px;line-height:1.45;color:#4A5868;text-decoration:none}
.gc-toc a:hover{color:#0D3B7A}
.gc-toc a.is-now{border-color:#0D3B7A;color:#0D3B7A;font-weight:700}
/* The opening fills the screen, header and ticker included (min-height twice: older browsers have no svh). */
.gc-hero{min-height:min(100vh,1000px);min-height:min(100svh,1000px)}
/* The header while it lies on the opening photo. */
.gc-over .gc-nav:hover{color:#fff!important}
.gc-over .gc-nav::after{background:#fff}
.gc-over .gc-lang:hover{background:rgba(255,255,255,.16)!important}
.gc-over :focus-visible{outline-color:#fff!important}
/* Announcement waves behind the opening's phone. */
.gc-waves i{position:absolute;left:50%;top:30%;width:120%;aspect-ratio:1;margin-left:-60%;margin-top:-60%;border-radius:50%;border:2px solid #fff;opacity:0;animation:gc-wave 6s cubic-bezier(.2,.6,.4,1) infinite}
.gc-waves i:nth-child(2){animation-delay:2s}.gc-waves i:nth-child(3){animation-delay:4s}
@keyframes gc-wave{0%{opacity:0;transform:scale(.55)}15%{opacity:.5}100%{opacity:0;transform:scale(1.5)}}
/* One app, three roles: panels side by side, the open one wide; on phones all open, swiped sideways. */
.gc-roles{display:flex;gap:16px;height:440px}
.gc-role{position:relative;overflow:hidden;flex:1 1 0;min-width:0;border-radius:24px;background:#0A2550;color:#fff;transition:flex-grow .6s var(--ease-out)}
.gc-role:focus{outline:none}
.gc-role img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:75% 100%}
.gc-role-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,37,80,.62),rgba(10,37,80,.22) 30%,rgba(10,37,80,.84) 56%,rgba(10,37,80,.94))}
.gc-role-head{position:absolute;left:24px;right:16px;top:24px;display:flex;align-items:center;gap:12px;line-height:1.3}
.gc-role-head>span{flex-shrink:0;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;background:#fff;color:#0A2550}
.gc-role-body{position:absolute;left:24px;right:24px;bottom:28px;display:flex;flex-direction:column;gap:8px}
.gc-role-open{display:none}
@media (min-width:820px){.gc-role.is-open{flex-grow:3.4}
.gc-role.is-open .gc-role-body{animation:mk-fade .35s ease-out .15s both}
.gc-role:not(.is-open) .gc-role-body{display:none}
.gc-role:not(.is-open) .gc-role-head{top:auto;bottom:24px;flex-direction:column;align-items:flex-start}
.gc-role:not(.is-open) .gc-role-open{display:block;position:absolute;inset:0;border:0;border-radius:24px;background:none;cursor:pointer}
.gc-role-open:focus-visible{outline-offset:-6px!important}}
@media (max-width:819.98px){.gc-roles{height:auto;margin:0 calc(-1*clamp(16px,4vw,48px));padding:0 clamp(16px,4vw,48px);overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 clamp(16px,4vw,48px);gap:12px}
.gc-role{flex:0 0 min(84%,340px);display:flex;flex-direction:column;justify-content:flex-end;min-height:400px;scroll-snap-align:start;border-radius:16px}
.gc-role-body{position:relative;left:auto;right:auto;bottom:auto;padding:96px 20px 24px}.gc-role-head{left:20px;top:20px}}
/* Invite friends: a ticket, its stub torn along a dotted line between two notches. */
/* A day in the village: one scene per moment, stacked; the current one shows. */
.gc-stage{height:min(540px,calc(100vh - 150px));min-height:400px}
.gc-scene{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .45s ease,visibility 0s .45s}
.gc-scene.is-now{opacity:1;visibility:visible;transition:opacity .45s ease}
.gc-scene>picture{position:absolute;inset:0;transform:scale(1.12);transition:transform 1.6s var(--ease-out)}
.gc-scene.is-now>picture{transform:none}
.gc-place{position:absolute;top:24px;right:20px;display:flex;align-items:center;gap:4px;max-width:calc(100% - 170px);padding:5px 12px 5px 8px;border-radius:999px;background:rgba(10,37,80,.78);color:#fff;font-weight:700;line-height:1.35}
/* The opening's other village: it shows for 8 of 16 seconds, over the first one. */
.gc-slides picture{position:absolute;inset:0;opacity:0;animation:gc-slide 16s 6s linear infinite}
@keyframes gc-slide{8%,50%{opacity:1}58%,to{opacity:0}}
.gc-scene-phone{position:absolute;left:50%;bottom:0;width:min(72%,290px);transform:translate(-50%,40px);transition:transform .7s var(--ease-out)}
.gc-scene.is-now .gc-scene-phone{transform:translate(-50%,0)}
/* The 3D scenes of How it works, For officials and FAQ are in public/assets/scenes.css. */
/* Header: the page links show from 1200 px (the Telugu ones need that much on one line); below that they are behind the menu button. */
.gc-ctl{margin-left:auto}
@media (max-width:1199.98px){.gc-nav-wide{display:none!important}}
@media (min-width:1200px){.gc-nav-phone{display:none!important}.gc-ctl{margin-left:0}}
@media (max-width:399.98px){.gc-globe{display:none}.gc-logo{gap:8px!important}.gc-logo img{width:34px;height:34px}.gc-logo span{letter-spacing:0!important}.gc-ctl{gap:2px!important}.gc-lang{padding:0 10px!important}}
@media (max-width:349.98px){.gc-logo span span:first-child{font-size:14px!important}.gc-logo span span:last-child{display:none!important}}
/* Header: when the page scrolls, the bar becomes a floating card in one step (same height, so nothing below moves) and settles in with transform only. */
@keyframes gc-float{from{opacity:.7;transform:translateY(-6px) scaleX(1.02)}}
.gc-float{animation:gc-float .35s var(--ease-out)}
/* Anything scrolled to (/#get-app, where the backend's /app/ invite link lands, or a field reached with Tab) stops
   below the sticky header. */
html{scroll-behavior:smooth;scroll-padding-top:88px}
/* No scroll bar (owner's request, 24 Dec 2026): wheel, touch and keys scroll as before. */
html,body{scrollbar-width:none}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none}
/* Hero: the word slides up as it changes, the ticker scrolls (pauses on hover). */
@keyframes gc-word{from{opacity:0;transform:translateY(30%)}to{opacity:1;transform:none}}
.gc-word{animation:gc-word .55s var(--ease-out)}
@keyframes gc-marquee{to{transform:translateX(-50%)}}
.gc-ticker-track{animation:gc-marquee 36s linear infinite}
.gc-ticker:hover .gc-ticker-track,.gc-ticker:focus .gc-ticker-track{animation-play-state:paused}
/* Reduced motion: keep the gentle fades and colour changes, drop movement, parallax and pulsing. */
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.gc-burger path{transition:none}.gc-slides{display:none}.gc-scene>picture{transform:none;transition:none}.gc-pill:hover,.gc-pill:active,.gc-site button:active,.gc-logo:hover img{transform:none!important}.gc-word,.gc-float,.gc-in,.gc-waves i{animation:none}.gc-role{transition:none}.gc-reply{animation:none}.gc-scene-phone{transform:translate(-50%,0)!important}.gc-ticker{overflow-x:auto!important}.gc-ticker-track{animation:none}}
@media (max-width:600px){.gc-foot-nav{display:grid!important;grid-template-columns:1fr 1fr;width:100%}.gc-dl-head{flex-direction:column;align-items:flex-start!important;gap:14px!important}.gc-dl-actions,.gc-stores,.gc-stores>div,.gc-stores .gc-pill{width:100%}}
html,body{height:100%;margin:0}#__next{height:100%}
`;

// Search results and share previews are in Telugu, the language every exported page is in, so the title,
// description, page text and language tags all agree (audit WEB-SEO-001, owner's choice: Telugu titles, no
// English pages). Each title ends in the English brand name, so "Grama Connect" searches still match.
// Every text comes from the locale files.
const { en: EN, te: TE } = LOCALES;
const NAME = EN.seo.name, NAME_TE = TE.seo.name;
const cut = (x: string) => (x.length > 160 ? x.slice(0, 157).replace(/\s+\S*$/, "") + "…" : x);
const title = (p: Exclude<Page, "home">) => TE.seo[p] + " – " + NAME_TE + " | " + NAME;

// Title and description of each page.
const META: Record<Page, { title: string; description: string }> = {
  home: { title: NAME_TE + " – " + TE.seo.home + " | " + NAME, description: TE.seo.homeDesc },
  how: { title: title("how"), description: cut(TE.seo.howDesc) },
  officials: { title: title("officials"), description: cut(TE.ui.offSub) },
  faq: { title: title("faq"), description: cut(TE.seo.faqDesc) },
  contact: { title: title("contact"), description: cut(TE.ui.contactSub) },
  privacy: { title: title("privacy"), description: cut(TE.legal.privacy.intro) },
  terms: { title: title("terms"), description: cut(TE.legal.terms.intro) },
  delete: { title: title("delete"), description: cut(TE.ui.delSub) },
};

// The 404 page: Telugu like the others, and kept out of search results (noindex, so no canonical link either).
const NOT_FOUND = { title: TE.ui.nfTitle + " – " + NAME_TE + " | " + NAME, description: cut(TE.ui.nfBody) };

const TITLES = Object.fromEntries(Object.entries(META).map(([k, m]) => [k, m.title])) as Record<Page, string>;

// FAQ questions and answers looked up by a built key ("q1", "ans1").
const FAQ_TE: Readonly<Record<string, string>> = TE.ui;

const AP = { "@type": "AdministrativeArea", name: EN.seo.region };

// Structured data (schema.org) for search engines. The FAQ uses the page's own Telugu text, as rendered.
function jsonLd(page: Page): object {
  const site = config.siteUrl, url = site + pathOf(page), org = { "@id": site + "/#org" };
  const graph: object[] = [
    { "@type": "Organization", "@id": site + "/#org", name: NAME, alternateName: NAME_TE, url: site + "/", logo: site + "/assets/logo-mark.png", areaServed: AP },
    { "@type": "WebSite", "@id": site + "/#website", name: NAME, alternateName: NAME_TE, url: site + "/", inLanguage: ["te", "en"], publisher: org },
    { "@type": "WebPage", "@id": url + "#page", url, name: META[page].title, description: META[page].description, inLanguage: "te", isPartOf: { "@id": site + "/#website" } },
  ];
  if (page === "home") {
    graph.push({ "@type": "MobileApplication", name: NAME, alternateName: NAME_TE, url: site + "/", image: site + "/assets/og-image.jpg", operatingSystem: "Android", applicationCategory: "NewsApplication", inLanguage: ["te", "en"], description: TE.seo.homeDesc, areaServed: AP, offers: { "@type": "Offer", price: "0", priceCurrency: "INR" }, publisher: org,
      ...(config.androidApkUrl ? { downloadUrl: new URL(config.androidApkUrl, site + "/").href } : {}) });
  } else {
    graph.push({ "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: TE.ui.nav_home, item: site + "/" },
      { "@type": "ListItem", position: 2, name: META[page].title.split(" – ")[0], item: url },
    ] });
  }
  if (page === "faq") {
    graph.push({ "@type": "FAQPage", mainEntity: FAQS.map((n) => ({
      "@type": "Question", name: FAQ_TE["q" + n], acceptedAnswer: { "@type": "Answer", text: FAQ_TE["ans" + n] },
    })) });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** One website page; `notFound`: the 404 page (src/pages/404.tsx), served for any address that names no page. */
export default function SitePage({ page, notFound }: { page: Page; notFound?: boolean }) {
  const m = notFound ? NOT_FOUND : META[page];
  return (
    <>
      <PageHead
        css={CSS}
        styles={[`/assets/scenes.css?v=${process.env.GC_ASSETS_V}`]}
        title={m.title}
        description={m.description}
        robots={notFound ? "noindex" : undefined}
        path={pathOf(page)}
        jsonLd={notFound ? undefined : jsonLd(page)}
        siteName={NAME}
        imageAlt={TE.seo.imageAlt}
        fonts={["/assets/fonts/telugu-ui-400.woff2", "/assets/fonts/telugu-ui-700.woff2"]}
      />
      <noscript>
        <main style={{maxWidth: "640px", margin: "0 auto", padding: "48px 16px", lineHeight: "1.6"}}>
          <p><strong>{NAME}</strong></p>
          <p lang="te">{TE.seo.noscript}</p>
          <p lang="en">{EN.seo.noscript}</p>
          <p lang="en">{EN.seo.needJs}</p>
        </main>
      </noscript>
      <IconShapes />
      <Site page={page} titles={TITLES} notFound={notFound} notFoundTitle={NOT_FOUND.title} />
    </>
  );
}
