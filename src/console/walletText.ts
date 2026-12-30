// The Citizens & wallet page's small rules and words (BVTGC-139/140; BackEnd docs/api-contract.md, section 21), kept
// apart from React so quality-checks/wallet-console.test.mjs can check them with Node alone. Nothing here shows a full email or
// mobile number: the server never sends them (AccountRow carries the last 4 digits and a masked email).

/** A status pill: its words and colours, as the console's other pills. */
export interface Tone {
  label: string;
  bg: string;
  color: string;
}

/** An account's state in the list and the panel. */
export function accountTone(status: string): Tone {
  if (status === "blocked") return { label: "Blocked", bg: "#fde8e6", color: "#b3261e" };
  if (status === "deleted") return { label: "Deleted", bg: "#eef2f6", color: "#3b4a5c" };
  return { label: "Active", bg: "#e4f4df", color: "#1d7a33" };
}

/** A referral's state: confirmed, or not confirmed with its reason. Points are given at sign-up with no hold
 *  (owner, 18 Dec 2026; BACKEND-CHANGES.md item 9), so nothing shows as waiting. */
/** Beside "Official" in the referrals list: the points the referral pays (30 Dec 2026, "· 35 points"); a server from
 *  before that sends no points and keeps "× 2" for a multiplier above 1. */
export function referralTag(r: {reward_multiplier?: number; points?: number}): string {
  if (typeof r.points === 'number') return '· ' + r.points.toLocaleString('en-IN') + (r.points === 1 ? ' point' : ' points');
  return (r.reward_multiplier || 1) > 1 ? '× ' + r.reward_multiplier : '';
}

export function referralTone(status: string): Tone {
  if (status === "REJECTED") return { label: "Not counted", bg: "#eef2f6", color: "#3b4a5c" };
  return { label: "Confirmed", bg: "#e4f4df", color: "#1d7a33" };
}

/** An entry's state: confirmed (given at once, no hold), or cancelled. */
export function entryTone(status: string): Tone {
  if (status === "CANCELLED") return { label: "Cancelled", bg: "#eef2f6", color: "#3b4a5c" };
  return { label: "Confirmed", bg: "#e4f4df", color: "#1d7a33" };
}

const KINDS: Readonly<Record<string, string>> = { REFERRAL_REWARD: "Referral reward", WELCOME_BONUS: "Welcome bonus", ADJUSTMENT: "Adjustment", STAY_BONUS: "Stay-active bonus", POST_REWARD: "Post reward" };

/** An entry's kind in words. */
export const entryKind = (kind: string): string => KINDS[kind] || kind;

/** Why a referral was not confirmed (reason_key), in short words; the entries carry the full sentence. */
const REASONS: Readonly<Record<string, string>> = {
  not_active: "not active",
  monthly_limit: "monthly limit",
  blocked: "an account blocked",
  referrer_blocked: "inviter blocked",
  referee_blocked: "new citizen blocked",
  deleted: "an account deleted",
  rejected: "by the Super Admin",
  same_phone: "same phone",
  welcome_limit: "welcome bonus limit",
  no_device: "phone not recognised",
};
export function reasonWords(key: string | null | undefined): string {
  if (!key) return "";
  const stay = /^stay_(\d+)$/.exec(key); // a stay-active bonus step (BVTGC-218): which step, in months and days
  return stay ? activeDaysLabel(Number(stay[1])) : REASONS[key] || key.replace(/_/g, " ");
}

/** A count in few characters, Indian style (BVTGC-221, banner views; the app's compactCount is the same):
 *  999 → "999", 1,240 → "1.2K", 12,400 → "12K", 1,50,000 → "1.5L", 2,50,00,000 → "2.5Cr". */
export function compactCount(n: number): string {
  const short = (x: number, unit: string) => (x < 10 ? String(Math.floor(x * 10) / 10) : String(Math.floor(x))) + unit;
  if (n >= 1e7) return short(n / 1e7, "Cr");
  if (n >= 1e5) return short(n / 1e5, "L");
  if (n >= 1e3) return short(n / 1e3, "K");
  return String(Math.max(0, Math.floor(n)));
}

/** A banner's views pill and its spoken words: "1.2K views" / "Seen by 1,240 people"; 0 or unknown: "No views yet". */
export function viewsText(views: number | null | undefined): { label: string; aria: string } {
  const n = views || 0;
  if (!n) return { label: "No views yet", aria: "No views yet" };
  return { label: compactCount(n) + (n === 1 ? " view" : " views"), aria: "Seen by " + n.toLocaleString("en-IN") + (n === 1 ? " person" : " people") };
}

/** Days in months and days, 30 days a month (BVTGC-218): 7 → "7 days", 30 → "1 month", 45 → "1 month 15 days", 365 → "1 year". */
export function daysLabel(days: number): string {
  // From 12 months on, whole years and months only: 365 reads "1 year", not "12 months 5 days".
  const months = Math.floor(days / 30), y = months >= 12 ? Math.floor(months / 12) : 0;
  const m = y ? months % 12 : months, d = y ? 0 : days % 30;
  const part = (n: number, one: string) => n + " " + one + (n === 1 ? "" : "s");
  return [y ? part(y, "year") : "", m ? part(m, "month") : "", d || !(y || m) ? part(d, "day") : ""].filter(Boolean).join(" ");
}

/** A stay-active bonus step's points: each step the step before × the multiplier, rounded to whole points, from the
 *  welcome bonus (step 1 = the first day in the list); capped, 0 = no cap. The multiplier may have one decimal (1.5). */
export function stayPoints(welcome: number, multiplier: number, max: number, step: number): number {
  let p = welcome;
  for (let i = 0; i < step; i++) {
    p = Math.round(p * multiplier);
    if (max > 0 && p >= max) return max;
    if (p >= Number.MAX_SAFE_INTEGER) return Number.MAX_SAFE_INTEGER;
  }
  return p;
}

/** What the multiplier box keeps while typing: digits and up to three decimal places ("1.2456" → "1.245",
 *  "1..25" → "1.25"). */
export function multInput(raw: string): string {
  const [whole, ...rest] = raw.replace(/[^0-9.]/g, "").split(".");
  return rest.length ? whole.slice(0, 1) + "." + rest.join("").slice(0, 3) : whole.slice(0, 1);
}

/** The multiplier check before saving: 1 to 5, up to three decimal places (1.5, 1.25, 1.245). */
export function multError(s: string): string {
  if (s.trim() === "") return "Enter a number.";
  return /^\d(\.\d{1,3})?$/.test(s.trim()) && Number(s) >= 1 && Number(s) <= 5 ? "" : "From 1 to 5, up to 3 decimals (1.25, 1.245).";
}

/** The multiplier's error while it is typed: none for an empty box or a number still being typed ("1."). */
export function multLiveError(s: string): string {
  const t = s.trim();
  return t === "" || t.endsWith(".") ? "" : multError(t);
}

/** Active days, never mistaken for calendar days: "7 active days", "30 active days (≈ 1 month)" (BVTGC-218). */
export function activeDaysLabel(days: number): string {
  return days + (days === 1 ? " active day" : " active days") + (days >= 30 ? " (≈ " + daysLabel(days) + ")" : "");
}

/** Fill points: each of [count] steps from the welcome bonus × the multiplier, capped (0 = no cap), at least 1. */
export function fillPoints(welcome: number, count: number, multiplier: number, max: number): number[] {
  return Array.from({ length: count }, (_, i) => Math.max(1, Math.min(100000, stayPoints(welcome, multiplier, max, i + 1))));
}

/** The most one citizen can earn (an invited one gets the welcome bonus too): the welcome bonus and every step (empty boxes count 0). */
export function stayTotal(welcome: number, points: readonly (number | "")[]): number {
  return points.reduce<number>((sum, p) => sum + (Number(p) || 0), welcome);
}

/** Why a step's points box can't be saved, or "". */
export function stepPointsError(points: number | ""): string {
  if (points === "") return "Enter points.";
  return points < 1 || points > 100000 ? "1 to 100,000 points." : "";
}

/** Points with their sign: "+20", "−15" (a real minus sign), "0". */
export function signed(points: number): string {
  if (points > 0) return "+" + points;
  if (points < 0) return "−" + Math.abs(points);
  return "0";
}

/** The points typed in Adjust points: a whole number from 1 to 100,000 (the server's limit), else null. */
export function parsePoints(text: string): number | null {
  const t = (text || "").trim();
  if (!/^\d{1,6}$/.test(t)) return null;
  const n = Number(t);
  return n >= 1 && n <= 100000 ? n : null;
}

/** What "Find by mobile or email" sends: {email} when it holds an @, else {mobile} (the server drops +91, spaces and
 *  dashes); null when it is empty. The value goes in a POST body only, never a URL (contract section 21). */
export function findBody(text: string): { email: string } | { mobile: string } | null {
  const t = (text || "").trim();
  if (!t) return null;
  return t.includes("@") ? { email: t } : { mobile: t };
}

/** Whether a search box holds a full email or mobile number (an @, or 10 digits or more), which must never go into a
 *  request address and so the server's logs (BVTGC-161). The searches take a name, the last 4 digits or a referral
 *  code (8 characters); a full number or email belongs in "Find by mobile or email", which sends a POST body. */
export function tooPersonalToSearch(text: string): boolean {
  const t = text || "";
  return t.includes("@") || t.replace(/\D/g, "").length >= 10;
}

/** The words the Accounts and Referrals tabs show instead of searching for a full number or email (BVTGC-161). */
export const PERSONAL_SEARCH_TEXT = "Full numbers and emails aren’t searched here";
export const PERSONAL_SEARCH_HINT = "Use Find by mobile or email on the Accounts tab.";

/** A mandal in the wallet card's "+ Add mandal" picker (BVTGC-162): "Tenali (తెనాలి) · Guntur", so the picker's
 *  search finds it by its English or its Telugu name; "Tenali · Guntur" when the data has no Telugu name. */
export function mandalPickLabel(name: string, te: string, district: string): string {
  const telugu = (te || "").trim();
  return (telugu && telugu !== name ? name + " (" + telugu + ")" : name) + " · " + district;
}

/** "l***@gmail.com · XXXXXX3210": how a row names its contact details, or "No number" when the Super Admin removed it. */
export function contactLine(emailHint: string, last4: string, missing: boolean): string {
  const mobile = missing ? "No number" : last4 ? "XXXXXX" + last4 : "—";
  return [emailHint || "—", mobile].join(" · ");
}

/** Video view seconds and their range from admin/settings/; the range stays 1 to 60 until the server sends one. */
export function viewRange(st: {ad_video_view_seconds?: number; ad_video_view_seconds_min?: number; ad_video_view_seconds_max?: number}, cur: {adViewMin: number; adViewMax: number}) {
  const min = st.ad_video_view_seconds_min ?? cur.adViewMin;
  const max = Math.max(min, st.ad_video_view_seconds_max ?? cur.adViewMax);
  return {adViewMin: min, adViewMax: max, adViewSecs: Math.min(max, Math.max(min, st.ad_video_view_seconds ?? 3))};
}

/** What the box holds after typing: '' while empty, digits only, never above the top. */
export function typedViewSecs(raw: string, max: number): number | "" {
  const d = raw.replace(/[^0-9]/g, '').slice(0, 4);
  return d === '' ? '' : Math.min(max, Number(d));
}

/** Save waits for a number inside the range. */
export function viewSecsBad(v: {adViewSecs: number | ""; adViewMin: number; adViewMax: number}) {
  return v.adViewSecs === '' || v.adViewSecs < v.adViewMin || v.adViewSecs > v.adViewMax;
}

/** Why an official has no referral code yet: the first of the server's steps still open (BackEnd accounts/contact.py,
 *  wallet_open: details added and confirmed, then the phone ID from the Android app). null: no wallet row at all. */
export function codeWaiting(w: {email_hint?: string; email_verified?: boolean; contact_required?: boolean; phone_recorded?: boolean} | null | undefined): string {
  if (!w) return "No wallet yet";
  if (w.contact_required) return !w.email_hint ? "Email and mobile not added yet" : !w.email_verified ? "Email not confirmed yet" : "Mobile not confirmed yet";
  if (w.phone_recorded === false) return "Not signed in on Android yet";
  return "Not given yet";
}
