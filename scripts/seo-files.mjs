// `npm run build` runs this after `next build`: writes dist/robots.txt, dist/sitemap.xml and dist/llms.txt for
// GC_SITE_URL (the environment, then .env; default as in next.config.ts), so they always name the address the
// site is built for. Written into dist/ only: the deploy refuses to pull when tracked files have changed.
import { readFileSync, writeFileSync } from "node:fs";

try {
  process.loadEnvFile(".env"); // never overrides real environment variables
} catch {}
const site = (process.env.GC_SITE_URL || "https://www.gramaconnect.com").replace(/\/+$/, "");

// The website's pages come from src/website/routes.ts (its SLUG table), so the sitemap never misses one.
// Each page needs a label for llms.txt below; the build stops if routes.ts gains a page without one.
const LABEL = {
  home: "Home: what the app does and how to get it",
  how: "How it works",
  officials: "For officials",
  faq: "FAQ",
  contact: "Contact",
  privacy: "Privacy policy",
  terms: "Terms",
  delete: "Delete my wallet account: deleting a citizen wallet account with a code sent to its email",
};
const slugTable = readFileSync("src/website/routes.ts", "utf8").match(/const SLUG[^{]*\{([^}]*)\}/);
if (!slugTable) throw new Error("src/website/routes.ts: SLUG table not found");
const PAGES = [...slugTable[1].matchAll(/(\w+):\s*"([^"]*)"/g)].map(([, page, slug]) => {
  if (!LABEL[page]) throw new Error(`scripts/seo-files.mjs: add an llms.txt label for the page "${page}"`);
  return [slug ? `/${slug}/` : "/", LABEL[page]];
});

writeFileSync("dist/robots.txt", `# Grama Connect: the public website is open to every crawler, AI search included, so villagers
# can find it. The console (/console/) is not linked from the website and is marked noindex in its own
# page (not blocked here, so crawlers can read that mark): it never shows in search results.
User-agent: *
Allow: /
Disallow: /api/
Disallow: /django-admin/

Sitemap: ${site}/sitemap.xml
`);

// No <lastmod>: the only date available was the repo's last commit, the same for every page and changed by unrelated
// commits, so crawlers would learn to ignore it (audit WEB-SEO-002). Without it they judge freshness themselves.
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(([p]) => `  <url><loc>${site}${p}</loc></url>`).join("\n")}
</urlset>
`);

writeFileSync("dist/llms.txt", `# Grama Connect

> A free mobile app that brings verified village news to the people of Andhra Pradesh: Panchayat notices, scheme deadlines, water and power updates, checked by local officials and sent straight to the phone. In Telugu and English, with no sign-up.

- Citizens read news for their own village, save and share posts, send news from their village (officials check it first), and request services such as Aadhaar and PAN help and follow each request.
- An optional wallet account, for people aged 18 or over, earns points for inviting friends. Points are not cash; they are used in the app as a discount.
- Panchayat members and Village, Mandal and District admins post updates; admins review them before they reach citizens.
- The website explains the app, how it works, the officials' role, FAQs and how to contact the team.

## Pages

${PAGES.map(([p, label]) => `- [${label.split(":")[0]}](${site}${p})${label.includes(":") ? ":" + label.split(":")[1] : ""}`).join("\n")}
`);

console.log(`SEO files for ${site}: dist/robots.txt, dist/sitemap.xml, dist/llms.txt`);
