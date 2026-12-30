// `npm test`: the website's design rules (src/website/ui/theme.ts), so its pages stay alike: small text is readable on
// every background it sits on, and sections take their colours, spacing and corners from the theme.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { test } from "node:test";
import * as theme from "../src/website/ui/theme.ts";

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("small text colours reach WCAG AA (4.5:1) on white and cream, and white text on them", () => {
  for (const name of ["ink", "blue", "muted", "red", "greenText", "orangeText"])
    for (const back of ["#ffffff", theme.cream]) assert.ok(contrast(theme[name], back) >= 4.5, `${name} on ${back}: ${contrast(theme[name], back).toFixed(2)}`);
});

const dir = new URL("../src/website/sections/", import.meta.url);
const files = readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(".tsx"));
const read = (f) => readFileSync(new URL(f.replaceAll("\\", "/"), dir), "utf8");

test("sections use the theme's text colours, corners and section spacing", () => {
  for (const f of files) {
    const s = read(f);
    assert.doesNotMatch(s, /color: "#(?:1F8A3B|E9791E|4A5868|0D3B7A|0A2550|b3261e)"/i, f + ": take the colour from ui/theme.ts");
    assert.doesNotMatch(s, /padding: "clamp\(\d+px,\d+vw,\d+px\) 0/, f + ": take the section spacing (sec) from ui/theme.ts");
  }
});

test("every element the scroll animations look for exists, and each movement belongs to one section only", () => {
  const src = (f) => readFileSync(new URL("../src/website/" + f, import.meta.url), "utf8");
  const markup = files.map(read).join("\n") + src("ui/parts.tsx");
  for (const [, name] of src("motion.ts").matchAll(/"\.(m-[a-z-]+)"/g)) {
    const at = new RegExp(`["\\s]${name}["\\s]`);
    assert.match(markup, at, name);
    assert.ok(files.filter((f) => at.test(read(f))).length <= 1, name + " moves in more than one section");
  }
});

test("going to a page is a link with an address, never a button", () => {
  for (const f of files) assert.doesNotMatch(read(f), /<button[^>]*onClick=\{v\.(?:go[A-Z]|\w+Link)/, f);
});

test("icons are the icon library's, never emoji, and each one named is in the icon file", () => {
  const src = (f) => readFileSync(new URL("../src/website/" + f, import.meta.url), "utf8");
  const names = (text, re) => [...text.matchAll(re)].map((m) => m[1]).sort();
  assert.deepEqual(names(src("ui/icons.ts"), /\| "(\w+)"/g), names(src("ui/icons.svg"), /<symbol id="(\w+)"/g));
  for (const f of [...files.map((x) => "sections/" + x.replaceAll("\\", "/")), "ui/parts.tsx", "locales/te.json", "locales/en.json"]) assert.doesNotMatch(src(f), /\p{Emoji_Presentation}/u, f);
});

test("no text name is used twice in a locale file: the later one would silently replace the earlier", () => {
  for (const f of ["locales/te.json", "locales/en.json"]) {
    const names = [...readFileSync("src/website/" + f, "utf8").split(/^  \},?\r?$/m)[0].matchAll(/^    "(\w+)":/gm)].map((m) => m[1]);
    assert.ok(names.length > 100, f);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], f);
  }
});

// Owner, 23 Dec 2026: web pictures are .webp only, so pages load fast. Left out: Apple's home-screen icon (needs a PNG)
// and the share picture (WhatsApp and others may not show WebP); no page draws either.
test("pictures are small .webp files that exist, and every village photo names its photographer", () => {
  const root = new URL("../", import.meta.url);
  const sources = ["src/website", "src/console", "src/shared"].flatMap((d) => readdirSync(new URL(d, root), { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => readFileSync(new URL(d + "/" + f.replaceAll("\\", "/"), root), "utf8"))).join("\n");
  const old = [...sources.matchAll(/\/assets\/[\w-]+\.(?:png|jpe?g|gif)/g)].map((m) => m[0]);
  assert.deepEqual([...new Set(old)].sort(), ["/assets/logo-mark.png", "/assets/og-image.jpg"]);
  const assets = readdirSync(new URL("public/assets/", root));
  assert.deepEqual(assets.filter((f) => /\.(png|jpe?g|gif)$/.test(f)).sort(), ["logo-mark.png", "og-image.jpg"]);
  for (const [, f] of sources.matchAll(/\/assets\/([\w-]+\.webp)/g)) assert.ok(assets.includes(f), f);
  const credited = [...readFileSync(new URL("src/website/photos.ts", root), "utf8").matchAll(/^ {2}"?([\w-]+)"?: \{ place/gm)].map((m) => m[1]);
  assert.deepEqual(assets.filter((f) => /^village-/.test(f) && f !== "village-landscape.webp").map((f) => f.slice(8, -5).replace(/-2x$/, "").replace(/-phone$/, "")).filter((n) => !credited.includes(n)), []);
  for (const n of credited) if (!["pulletikurru-street", "chinalingala"].includes(n)) assert.ok(assets.some((f) => f === `village-${n}.webp` || f === `village-${n}-phone.webp`), n);
  // The opening's photo may be heavier (owner, 29 Dec 2026: it looked soft); a "-2x" file goes to sharp screens only.
  const opening = {"village-araku-evening.webp": 240_000, "village-araku-evening-2x.webp": 450_000, "village-araku-evening-phone.webp": 95_000, "village-araku-evening-phone-2x.webp": 200_000};
  for (const f of assets.filter((x) => x.endsWith(".webp"))) assert.ok(statSync(new URL("public/assets/" + f, root)).size <= (opening[f] ?? (f.includes("-phone") ? 50_000 : 122_000)), f + " is too heavy");
});
