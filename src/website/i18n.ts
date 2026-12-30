// The website's texts: every word a visitor sees lives in locales/te.json and locales/en.json, never in the code.
// Both files have the same keys; TypeScript fails the build if one language misses a key (the two checks below).
//   ui          labels, headings and paragraphs, read in the markup as v.t.<key>
//   categories  showcase category chips; words: the hero's changing word; months: short month names for dates
//   day         "A day in the village"
//   office      the office address, phone and email shown on Contact and in the footer
//   seo         page titles and descriptions (search results use the Telugu ones), share-image alt text, the noscript summary
//   legal       Privacy policy and Terms: a section body string is a paragraph, an array is a bullet list;
//               {email} and {phone} are filled from `office`. Update `updated` whenever the wording changes.
// Two values are empty on purpose: en `ui.wordPost` (the Telugu hero line needs a closing phrase, the English one
// does not; Hero.tsx skips it when empty) and en `legal.note` (the "English wins if the texts differ" note is shown
// in Telugu only; Legal.tsx skips it when empty).
import te from "./locales/te.json";
import en from "./locales/en.json";

export type Lang = "te" | "en";
export type Locale = typeof te;
export type Strings = Locale["ui"];

const _enHasEveryTeKey: Locale = en;
const _teHasEveryEnKey: typeof en = te;
void _enHasEveryTeKey, _teHasEveryEnKey;

const LOCALES: Record<Lang, Locale> = { te, en };
/** The FAQ's questions in page order (ui.q1 and ui.ans1, ...), on the page and in its search data. */
export const FAQS: readonly number[] = [1, 2, 3, 8, 12, 9, 10, 11, 4, 5, 6, 7];
/** The one about points: left out while the wallet is switched off. */
export const FAQ_POINTS = 10;
export default LOCALES;
