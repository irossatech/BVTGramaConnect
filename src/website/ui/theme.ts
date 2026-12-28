// The website's look, in the app's own colours: navy headings, blue actions, green/orange/yellow accents.
// Both languages share the running-text size: the Telugu UI face is drawn at 88%, so Telugu at 16 px already looks like
// 14 px and must not be set smaller still. Only large Telugu headings are a step below English (they run wider).
// One value per job, so every page matches: take spacing, corners, text styles, buttons and links from here and
// write no new ones in a section (owner's UI clean-up, 2026-12-23; .claude/conventions.md, item 12).
import type { CSSProperties } from "react";
import type { View } from "../Site";

export const ink = "#0A2550", blue = "#0D3B7A", green = "#1F8A3B", muted = "#4A5868", line = "#E3E8DF", cream = "#F6F8F3", red = "#b3261e";
/** The app's yellow, for a word or a number on navy or on a photo. */
export const sun = "#f2dd3d";
/** Green and orange for small text, and behind white text: the brand green is 4.1:1 on cream and the brand orange
 *  2.7:1, under WCAG AA's 4.5:1 (audit WEB-A11Y-101); these are 5.1:1 and 5.9:1. The brand shades stay for icons,
 *  rules and large numbers. */
export const greenText = "#1d7a33", orangeText = "#9a4a08";
/** A form field's edge: 3.4:1 on white, so the box can be seen (WCAG 1.4.11 asks 3:1). */
const edge = "#7f8c9b";
/** Corners: panels, cards and pictures / buttons with two lines, small boxes / fields. Pills are fully round. */
export const radius = { lg: "24px", md: "16px", sm: "12px" };
/** The space above every section; a page's last section, and a band with its own background, has it below too. */
export const sec = "clamp(48px,6vw,88px)";
/** The space at the left and right of every page, the header and the footer; the content is at most 1184 px wide. */
export const gutter = "clamp(16px,4vw,48px)";
/** From a section's heading to its content. */
export const headGap = "clamp(24px,3vw,32px)";
/** A value for wide screens and one for phones (under 820 px), switched by CSS, not JavaScript: the page is built
 *  ahead of time, so the exported HTML must already be right at every width. Works in any inline style property.
 *  How: SitePage's CSS sets --gc-m/--gc-d to "initial" (invalid, so var() takes its fallback) or " " (empty). */
export const rsp = (wide: string, phone: string) => `var(--gc-m,${wide}) var(--gc-d,${phone})`;
export const display = "'Rubik','Telugu UI','Telugu UI Local',sans-serif";

/** The page grid: heading on the left, content on the right (wide screens); one above the other on phones. Every page
 *  uses these two columns, so edges line up from section to section. */
export const split: CSSProperties = {display: "grid", gridTemplateColumns: rsp("minmax(0,5fr) minmax(0,7fr)", "minmax(0,1fr)"), gap: rsp("clamp(32px,5vw,72px)", "24px"), alignItems: "start"};
/** A white card (the forms) and a coloured panel (the download and "Need a login?"). */
export const card: CSSProperties = {background: "#fff", borderRadius: radius.lg, padding: "clamp(24px,3vw,40px)", boxShadow: "0 1px 2px rgba(17,17,17,.04), 0 12px 32px -12px rgba(17,17,17,.08)"};
export const panel: CSSProperties = {borderRadius: radius.lg, padding: "clamp(24px,3vw,40px)", color: "#fff", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "24px 40px"};

/** The news categories (and "your area"): the app's own colours, dark enough for a white icon on them, a pale tile of
 *  the same colour, and the icon (ui/icons.ts). */
export const CAT = {
  announce: {bg: "#e4f4df", color: greenText, icon: "campaign"},
  schemes: {bg: "#fff0dc", color: "#bf5506", icon: "account_balance"},
  news: {bg: "#e3f0fb", color: "#1c63ad", icon: "newspaper"},
  updates: {bg: "#f1e6f7", color: "#7a3aa0", icon: "groups"},
  location: {bg: "#def2f3", color: "#077c88", icon: "location_on"},
} as const;

export function ui(v: Pick<View, "te" | "headLh">) {
  // The type scale: labels, small print, running text, then titles. Running text is 16 px, nothing is under 13 px.
  const fs: Record<"xs" | "sm" | "base" | "md" | "lg" | "xl", string> = {xs: v.te ? "14px" : "13px", sm: "14px", base: "16px", md: "17px", lg: "18px", xl: "20px"};
  const lh = v.te ? "1.7" : "1.6"; // running text
  const wrap: CSSProperties = {width: "100%", boxSizing: "border-box", maxWidth: "1280px", margin: "0 auto", padding: "0 " + gutter};
  const h2: CSSProperties = {margin: "0", fontFamily: display, fontWeight: "700", fontSize: v.te ? "clamp(22px,2.2vw,30px)" : "clamp(24px,2.5vw,34px)", lineHeight: v.headLh, letterSpacing: v.te ? "0" : "-0.01em", color: ink, textWrap: "balance"};
  const h1: CSSProperties = {...h2, fontSize: v.te ? "clamp(24px,2.7vw,36px)" : "clamp(27px,3vw,42px)"};
  /** The title of one item in a list, step or card (any heading level). */
  const h3: CSSProperties = {margin: "0", fontFamily: display, fontWeight: "700", fontSize: fs.lg, lineHeight: v.te ? "1.4" : "1.3", color: ink};
  const kicker: CSSProperties = {fontSize: fs.xs, fontWeight: "700", letterSpacing: v.te ? "0" : ".08em", textTransform: "uppercase", color: greenText};
  const lead: CSSProperties = {margin: "0", fontSize: fs.md, lineHeight: lh, color: muted, maxWidth: "620px", textWrap: "pretty"};
  /** Running text. */
  const body: CSSProperties = {margin: "0", fontSize: fs.base, lineHeight: lh, color: muted, maxWidth: "62ch", textWrap: "pretty"};
  /** Small print under a list or a form. */
  const small: CSSProperties = {...body, fontSize: fs.sm};
  // Pills are links as well as buttons: border-box and no underline make both look the same.
  const pill: CSSProperties = {boxSizing: "border-box", height: "48px", padding: "0 22px", borderRadius: "999px", fontWeight: "700", fontSize: fs.base, lineHeight: "normal", textDecoration: "none", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "8px"};
  const pillDark: CSSProperties = {...pill, border: "1.5px solid " + blue, background: blue, color: "#fff"};
  const pillLight: CSSProperties = {...pill, border: "1.5px solid " + blue, background: "#fff", color: blue};
  const badgeLight: CSSProperties = {display: "inline-flex", alignItems: "center", gap: "8px", alignSelf: "flex-start", padding: "6px 12px 6px 8px", borderRadius: "999px", background: "#e4f4df", color: greenText, fontSize: fs.xs, fontWeight: "700"};
  /** A text link or button on its own ("How to post ›"); class gc-link underlines it on hover. */
  const textBtn: CSSProperties = {display: "inline-flex", alignItems: "center", gap: "4px", minHeight: "44px", background: "none", border: "0", padding: "0", color: blue, fontWeight: "700", fontSize: fs.base, lineHeight: "normal", cursor: "pointer"};
  /** A link inside a sentence. */
  const link: CSSProperties = {color: blue, fontWeight: "700", textDecoration: "underline", textUnderlineOffset: "3px"};
  // 16 px: iPhones zoom the whole page into a field with smaller text.
  const field: CSSProperties = {boxSizing: "border-box", width: "100%", height: "48px", padding: "0 14px", border: "1px solid " + edge, borderRadius: radius.sm, fontSize: "16px", background: "#fff", color: "#17212e", outlineColor: blue};
  const label: CSSProperties = {fontSize: fs.sm, fontWeight: "700", color: ink};
  return { fs, lh, wrap, h1, h2, h3, kicker, lead, body, small, pill, pillDark, pillLight, badgeLight, textBtn, link, field, label };
}
