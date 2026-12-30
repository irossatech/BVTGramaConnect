// Settings page (sidebar and profile menu "Settings"): review escalation hours, citizen posts per day, languages,
// post categories, notification templates, and the citizen wallet's eight settings (BVTGC-140). Moved out of Console.tsx unchanged (audit WEB-ARCH-001).
// Calls GET/PATCH /admin/settings/, /admin/categories/ and /admin/notification-templates/ (.claude/api.md).
import type * as ds from "../ds";
import { ApiError } from "../api";
import type { Category, ListOrPage, NotificationTemplate, Settings, StaySummary } from "../types";
import { rows, type FieldChange, type SettingsState, type WalletForm } from "../model";
import { distributorReward, pointsWorth } from "../offer";
import type { ConsoleHost } from "./host";
import { loadWalletReport, pointsGiven } from "./dashboard";
import { activeDaysLabel, fillPoints, mandalPickLabel, multError, multInput, multLiveError, stayTotal, stepPointsError, typedViewSecs, viewRange, viewSecsBad } from "../walletText";

// Categories the design system has an icon for; any other category shows the "updates" icon.
const CAT_ICONS: readonly ds.Category[] = ['announce', 'schemes', 'news', 'updates'];

// A New post form opened before the list arrived gets the first switched-on category now.
function setCategories(h: ConsoleHost, categories: Category[]) {
  h.setState((s) => ({categories, cf: s.cf && !s.cf.cat ? {...s.cf, cat: categories.find((c) => c.is_active)?.key || ''} : s.cf}));
}

/** The post categories for New post and the Posts filter, for every admin: the public list of switched-on categories
 *  (no permission needed, cached by the server, so fast). It never replaces the full list Settings loaded. */

export function loadCategories(h: ConsoleHost) {
  return h.api.get<{key: string; name: string}[]>('/categories/').then((d) => {
    if (h.state.categories.some((c) => c.id)) return; // the full (Settings) list is already here
    setCategories(h, (d || []).map((c) => ({id: 0, key: c.key, name: c.name, name_en: c.name, name_te: '', is_active: true})));
  }).catch((e: unknown) => h.fail(e));
}

/** Every category with its post count, switched-off ones too: the Settings page only (slower: the server counts posts). */
function loadAdminCategories(h: ConsoleHost) {
  if (!h.can('posts.manage_categories')) return Promise.resolve();
  return h.api.get<ListOrPage<Category>>('/admin/categories/').then((d) => setCategories(h, rows(d))).catch((e: unknown) => h.fail(e));
}

/** The category key from its English name: lower-case letters, digits and "_", at most 20 (the server's SlugField). */
const catKey = (en: string) => en.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20).replace(/_+$/, '');

// Add a post category (POST /admin/categories/, contract Q6 default: the Super Admin may add categories; Jira
// BVTGC-49). It starts switched on; the app and the website list it from the server.
function addCategory(h: ConsoleHost) {
  h.ask({title: 'Add category', body: 'A new post category. It is on at once: officials can post in it, and citizens see it as its own News tab.',
    hasInput: true, noGen: true, inputLabel: 'Name in English', inputPh: 'For example Health', input2Label: 'Name in Telugu', input2Ph: 'ఉదా: ఆరోగ్యం', teFromEn: true,
    imageLabel: 'Icon',
    confirmLabel: 'Add category', bg: '#0D3B7A', onConfirm: (t, _sel, _gen, t2, icon) => {
      const en = t.trim(), te = t2.trim(), key = catKey(en);
      if (!en || !te) return h.toast('Write the name in English and in Telugu.', '#b3261e');
      if (!key) return h.toast('Write the English name in English letters.', '#b3261e');
      if (!icon) return h.toast('Upload an icon for the category.', '#b3261e');
      // Multipart with the icon (backend plan BE: category icon upload); the server answers with `icon_url`.
      const fd = new FormData();
      fd.append('key', key);
      fd.append('name_en', en);
      fd.append('name_te', te);
      fd.append('icon', icon);
      h.api.upload('/admin/categories/', fd).then(() => {
        h.toast('Category added · ' + en);
        loadAdminCategories(h);
      }).catch((e: unknown) => h.fail(e));
    }});
}

// Edit a post category (PATCH /admin/categories/{id}/, BackEnd contract section 5, 2026-11-26): the English and Telugu
// names and the icon. The key never changes, so the apps keep finding it; a new icon is optional (the current one stays).
function editCategory(h: ConsoleHost, c: Category) {
  h.ask({title: 'Edit category · ' + c.name_en, body: 'The new names show in the app, on the website and in New post. Its posts stay in this category.',
    hasInput: true, noGen: true, inputLabel: 'Name in English', inputPh: 'For example Health', preset: c.name_en, input2Label: 'Name in Telugu', input2Ph: 'ఉదా: ఆరోగ్యం', preset2: c.name_te,
    imageLabel: 'Icon', imagePreset: c.icon_url || '',
    confirmLabel: 'Save', bg: '#0D3B7A', onConfirm: (t, _sel, _gen, t2, icon) => {
      const en = t.trim(), te = t2.trim();
      if (!en || !te) return h.toast('Write the name in English and in Telugu.', '#b3261e');
      const path = '/admin/categories/' + c.id + '/';
      let saved: Promise<unknown>;
      if (icon) {
        const fd = new FormData();
        fd.append('name_en', en);
        fd.append('name_te', te);
        fd.append('icon', icon);
        saved = h.api.upload(path, fd, undefined, 'PATCH');
      } else {
        saved = h.api.patch(path, {name_en: en, name_te: te});
      }
      saved.then(() => {
        h.toast('Category saved · ' + en);
        loadAdminCategories(h);
      }).catch((e: unknown) => h.fail(e));
    }});
}

// Delete a switched-off post category (DELETE /admin/categories/{id}/). Its posts stay, with no category: citizens find
// them under All (owner, 30 Dec 2026). A server from before that rule still answers 409 category_in_use when it has
// posts, and its message shows.
function deleteCategory(h: ConsoleHost, c: Category) {
  const n = c.post_count || 0;
  h.ask({title: 'Delete "' + c.name_en + '"?', body: (n > 1 ? 'Its ' + n + ' posts are not deleted: citizens will see the published ones under All. ' : n ? 'Its 1 post is not deleted: if published, citizens will see it under All. ' : 'No post uses this category. ') + 'The category is removed from the app, the website and New post for good.', confirmLabel: 'Delete', bg: '#b3261e', onConfirm: () => h.api.del('/admin/categories/' + c.id + '/').then(() => {
    h.toast('Category deleted · ' + c.name_en, '#E9791E');
    loadAdminCategories(h);
  }).catch((e: unknown) => {
    // A server without the delete yet (BackEnd before 2026-11-26) answers 405.
    if (e instanceof ApiError && e.status === 405) h.ask({title: 'Not available yet', body: 'Categories can’t be deleted yet. Switch it off to hide it.', confirmLabel: 'OK', bg: '#3b4a5c', noCancel: true, onConfirm: () => {}});
    else h.fail(e);
    loadAdminCategories(h);
  })});
}

/** The wallet's settings as the server has them; an older server without them keeps the card hidden. */
function walletFrom(st: Settings, before: WalletForm): WalletForm {
  if (st.wallet_enabled === undefined) return before;
  return {known: true, enabled: !!st.wallet_enabled, pilot: st.wallet_pilot_mandals || [], reward: st.referral_reward_points ?? 0, welcome: st.welcome_bonus_points ?? 0,
    perMonth: st.referrals_per_month ?? 0, perPhone: st.welcome_bonuses_per_phone ?? 0,
    // Shown before the server has them (29 Dec 2026), with the lead's numbers.
    officialPost: st.official_post_points ?? before.officialPost, citizenPost: st.citizen_post_points ?? before.citizenPost, perRupee: st.points_per_rupee ?? before.perRupee,
    officialPerMonth: st.official_referrals_per_month ?? null,
    // A Distributor's reward in points (30 Dec 2026). A server from before that still pays the multiplier: show that instead.
    distributorPoints: st.distributor_referral_points ?? null,
    officialMultiplier: st.distributor_referral_points === undefined ? st.official_referral_multiplier ?? null : null,
    // Stay-active bonus (BVTGC-218): shown before the server has it (BVTGC-217), with the form's defaults.
    stayOn: st.stay_bonus_enabled ?? before.stayOn, staySteps: st.stay_bonus_steps ? [...st.stay_bonus_steps].sort((a, b) => a.days - b.days) : before.staySteps,
    stayMult: st.stay_bonus_multiplier != null ? String(st.stay_bonus_multiplier) : before.stayMult, stayMax: st.stay_bonus_max_points ?? before.stayMax, stayAdd: '', staySum: before.staySum};
}

/** Citizens who reached each step and this month's points (BVTGC-217). A server without it (404): the columns show "—". */
function loadStaySummary(h: ConsoleHost) {
  if (!h.can('wallet.view_wallets')) return;
  h.api.get<StaySummary>('/admin/wallet/stay-bonus/summary/').then((sum) => setWallet(h, {staySum: sum}))
    .catch((e: unknown) => { if (!(e instanceof ApiError && e.status === 404)) h.fail(e); });
}

/** PATCH /admin/settings/ with the version last read (2026-12-18). When another Super Admin saved since, the server
 * saves nothing and answers 409 conflict: Settings reloads and the toast says so. */
function patchSettings(h: ConsoleHost, body: Record<string, unknown>): Promise<Settings> {
  const version = h.state.settings.version;
  return h.api.patch<Settings>('/admin/settings/', version === undefined ? body : {...body, version}).then((st) => {
    if (typeof st?.version === 'number') h.setState((s) => ({settings: {...s.settings, version: st.version}}));
    return st;
  }, (e: unknown) => {
    if (e instanceof ApiError && e.status === 409 && e.code === 'conflict') {
      loadSettings(h);
      throw new ApiError('Someone else saved Settings first. This page now shows their values: make your change again.', 409, 'conflict', e.body);
    }
    throw e;
  });
}

export function loadSettings(h: ConsoleHost) {
  loadAdminCategories(h);
  loadStaySummary(h);
  // What the rewards cost: Reports' wallet numbers for 30 days, beside the reward fields (hidden if refused).
  if (h.navOk('reports')) loadWalletReport(h, 30);
  h.api.get<Settings>('/admin/settings/').then((st) => h.setState((s) => ({settings: {...s.settings, version: st.version, escalation: st.review_escalation_hours, citizenPerDay: st.citizen_posts_per_day ?? 0, srPerDay: st.service_requests_per_day ?? 0, adsLimit: st.ads_banner_limit ?? 0, ...viewRange(st, s.settings), langs: {te: true, en: !!st.languages?.en}, wallet: walletFrom(st, s.settings.wallet), walletErr: {}}}))).catch((e: unknown) => h.fail(e));
  if (h.can('notifications.manage_templates')) h.api.get<ListOrPage<NotificationTemplate>>('/admin/notification-templates/').then((d) => {
    const templates = rows(d);
    h.setState((s) => ({settings: {...s.settings, templates}}));
  }).catch((e: unknown) => h.fail(e));
}

// ---- the citizen wallet (BVTGC-140; BackEnd contract section 21, "Settings"; mockup console.html frame 5) ----

type WalletNum = 'officialPost' | 'citizenPost' | 'perRupee' | 'reward' | 'distributorPoints' | 'officialMultiplier' | 'welcome' | 'perMonth' | 'officialPerMonth' | 'perPhone';
/** Each number: its form key, the server's field, its words. The ranges are the server's; its 400 shows under the field. */
const WALLET_NUMS: readonly {key: WalletNum; field: string; label: string; help: string}[] = [
  // Points and monthly limits: at most 500 (30 Dec 2026). The two rewards are plain numbers, with no line under them.
  {key: 'reward', field: 'referral_reward_points', label: 'Citizen referral reward (points)', help: ''},
  {key: 'distributorPoints', field: 'distributor_referral_points', label: "Distributor's referral reward (points)", help: ''},
  // Only on a server from before 30 Dec 2026, which has no distributorPoints.
  {key: 'officialMultiplier', field: 'official_referral_multiplier', label: "Distributor's referral reward (× the citizen reward)", help: ''},
  // No holding period since 2026-12-16 (lead's decision): the inviter is paid at sign-up; hold and active days are gone.
  {key: 'perMonth', field: 'referrals_per_month', label: 'Confirmed referrals per citizen per month', help: '0 = no limit. Up to 500.'},
  {key: 'officialPerMonth', field: 'official_referrals_per_month', label: 'Confirmed referrals per Distributor per month', help: '0 = no limit. Up to 500.'},
  // Welcome bonus beside its per-phone limit (19 Dec 2026): rows are the rewards, the monthly limits, the welcome bonus.
  {key: 'welcome', field: 'welcome_bonus_points', label: 'Welcome bonus (points)', help: 'To the new citizen who joins with an invite code. 0–500.'},
  {key: 'perPhone', field: 'welcome_bonuses_per_phone', label: 'Welcome bonuses per phone', help: 'Accounts per phone that get it. 0–10.'},
  {key: 'officialPost', field: 'official_post_points', label: "Admin's post (points)", help: 'Every post that goes live. 0–500.'},
  {key: 'citizenPost', field: 'citizen_post_points', label: "Citizen's approved post (points)", help: 'Only if they were logged in to their wallet when they sent it. 0–500.'},
  {key: 'perRupee', field: 'points_per_rupee', label: 'Value of points', help: ''}, // its own row: "₹1 is worth [10] points"
];

/** The numbers the server takes from 0 to 500 (30 Dec 2026). */
const LIMIT_500: readonly WalletNum[] = ['reward', 'welcome', 'perMonth', 'officialPerMonth', 'officialPost', 'citizenPost'];

/** The numbers as Settings shows them: who earns for a referral, then for a post (29 Dec 2026). */
const WALLET_GROUPS: readonly {title: string; note: string; keys: readonly WalletNum[]}[] = [
  {title: 'Referral points', note: 'Admins can refer citizens but earn no points for it. Only Distributors do. The new citizen always gets the welcome bonus.',
    keys: ['reward', 'distributorPoints', 'officialMultiplier', 'perMonth', 'officialPerMonth', 'welcome', 'perPhone']},
  {title: 'Post points', note: 'Given once, when the post goes live. Taken back if the post is taken down.', keys: ['officialPost', 'citizenPost']},
];

/** One number of the form, typed: every WalletNum field holds a number, or '' while its box is empty. */
function numPatch(key: WalletNum, value: number | ""): Partial<WalletForm> {
  const patch: Partial<WalletForm> = {};
  patch[key] = value;
  return patch;
}

function setWallet(h: ConsoleHost, x: Partial<WalletForm>, extra: Partial<SettingsState> = {}) {
  h.setState((s) => ({settings: {...s.settings, wallet: {...s.settings.wallet, ...x}, walletErr: {}, ...extra}}));
}

/** The server refused a wallet setting (400 validation_error): its words under each field, and the toast. */
function walletRefused(h: ConsoleHost, e: unknown) {
  if (e instanceof ApiError && e.status === 400) {
    const err: Record<string, string> = {};
    for (const [k, v] of Object.entries(e.body.fields || {})) err[k] = Array.isArray(v) ? String(v[0] ?? '') : String(v);
    h.setState((s) => ({settings: {...s.settings, walletErr: err}}));
  }
  h.fail(e);
}

/** The numbers this server has: an older one without the officials' limit leaves it out (null). */
const walletNums = (w: WalletForm) => WALLET_NUMS.filter((n) => w[n.key] !== null);

function saveWallet(h: ConsoleHost) {
  const w = h.state.settings.wallet;
  const missing = walletNums(w).filter((n) => w[n.key] === '');
  if (missing.length) {
    h.setState((s) => ({settings: {...s.settings, walletErr: Object.fromEntries(missing.map((n) => [n.field, 'Enter a number.']))}}));
    return;
  }
  if (!w.perRupee) {
    h.setState((s) => ({settings: {...s.settings, walletErr: {points_per_rupee: 'Enter a number from 1 to 1,000.'}}}));
    return;
  }
  if (w.distributorPoints !== null && (Number(w.distributorPoints) < 1 || Number(w.distributorPoints) > 500)) {
    h.setState((s) => ({settings: {...s.settings, walletErr: {distributor_referral_points: 'Enter a number from 1 to 500.'}}}));
    return;
  }
  // The other points and monthly limits: 0 to 500, checked here so the box says so before saving.
  const over = walletNums(w).filter((n) => LIMIT_500.includes(n.key) && Number(w[n.key]) > 500);
  if (over.length) {
    h.setState((s) => ({settings: {...s.settings, walletErr: Object.fromEntries(over.map((n) => [n.field, 'Enter a number from 0 to 500.']))}}));
    return;
  }
  const stayErr = stayErrors(w);
  if (Object.keys(stayErr).length) {
    h.setState((s) => ({settings: {...s.settings, walletErr: stayErr}}));
    return;
  }
  const body: Record<string, unknown> = {wallet_pilot_mandals: w.pilot, stay_bonus_enabled: w.stayOn,
    stay_bonus_steps: w.staySteps.map((x) => ({days: x.days, points: Number(x.points)})), stay_bonus_multiplier: Number(w.stayMult), stay_bonus_max_points: Number(w.stayMax)};
  for (const n of walletNums(w)) body[n.field] = Number(w[n.key]) || 0;
  const send = (confirm: boolean) => patchSettings(h, confirm ? {...body, confirm_stay_payout: true} : body).then((st) => {
    if (st) h.setState((s) => ({settings: {...s.settings, wallet: walletFrom(st, s.settings.wallet), walletErr: {}}}));
    // A server without the post points ignores them: say so instead of "saved".
    if (st && st.points_per_rupee === undefined) h.toast('Saved, except the post points and ₹ value: they need the server update', '#E9791E');
    else h.toast('Wallet settings saved · live within 5 min');
    loadStaySummary(h);
  }).catch((e: unknown) => {
    // BVTGC-217: the change pays citizens at once (a step at or below their active days, or switching the bonus on).
    if (!confirm && e instanceof ApiError && e.status === 409 && e.code === 'stay_bonus_payout') {
      const citizens = Number(e.body.citizens) || 0, points = Number(e.body.points) || 0;
      h.ask({title: 'Pay citizens now?', body: 'This pays ' + citizens.toLocaleString('en-IN') + (citizens === 1 ? ' citizen ' : ' citizens ') + points.toLocaleString('en-IN') + ' points in all, on their next app open. Paid points are not taken back.', confirmLabel: 'Save and pay', bg: '#0D3B7A', onConfirm: () => { void send(true); }});
      return;
    }
    walletRefused(h, e);
  });
  void send(false);
}

/** The stay-active bonus checks before sending (the server's own limits): each step's points, the Fill points numbers. */
function stayErrors(w: WalletForm): Record<string, string> {
  const err: Record<string, string> = {};
  const bad = w.staySteps.findIndex((x) => stepPointsError(x.points));
  if (bad >= 0) err.stay_bonus_steps = 'Step ' + (bad + 1) + ': ' + stepPointsError(w.staySteps[bad].points);
  if (multError(w.stayMult)) err.stay_bonus_multiplier = multError(w.stayMult);
  if (w.stayMax === '') err.stay_bonus_max_points = 'Enter a number.';
  return err;
}

/** The wallet card's renderVals() values. */
function walletSettingsView(h: ConsoleHost) {
  const s = h.state, w = s.settings.wallet, err = s.settings.walletErr;
  // The chips name a pilot mandal in English; the picker also shows its Telugu name, so its search finds either
  // (BVTGC-162: typing తెనాలి found nothing).
  const mandals = s.geo.flatMap((d) => d.mandals.map((m) => ({id: m.id, label: m.name + ' · ' + d.name, pick: mandalPickLabel(m.name, m.te, d.name)})));
  const name = (id: number) => mandals.find((m) => m.id === id)?.label || 'Mandal ' + id;
  return {
    walletShow: w.known && h.can('posts.manage_settings'),
    walletOn: w.enabled,
    toggleWallet: () => {
      const on = !w.enabled;
      const save = () => patchSettings(h, {wallet_enabled: on}).then(() => {
        setWallet(h, {enabled: on});
        h.toast(on ? 'Citizen wallet switched on' : 'Citizen wallet switched off', on ? '#6cc04a' : '#E9791E');
      }).catch((e: unknown) => walletRefused(h, e));
      // Switching off affects every citizen and official at once (lead's decision of 2026-12-12, #17): ask first.
      if (on) save();
      else h.ask({title: 'Switch the wallet off?', body: 'Every citizen and official loses the wallet in the app within about 5 minutes: no sign-ups, invites or points. Points already earned are kept.', confirmLabel: 'Switch off', bg: '#b3261e', onConfirm: () => { save(); }});
    },
    walletPilot: w.pilot.map((id) => ({label: name(id), remove: () => setWallet(h, {pilot: w.pilot.filter((x) => x !== id)})})),
    walletPilotEmpty: !w.pilot.length,
    walletPick: s.settings.walletPick,
    walletPickOpts: [{id: '', label: '+ Add mandal'}, ...mandals.filter((m) => !w.pilot.includes(m.id)).map((m) => ({id: String(m.id), label: m.pick})).sort((a, b) => a.label.localeCompare(b.label))],
    onWalletPick: (e: FieldChange) => {
      const id = Number(e.target.value);
      if (id) setWallet(h, {pilot: [...w.pilot, id]}, {walletPick: ''});
    },
    walletErrPilot: err.wallet_pilot_mandals || '',
    // "₹1 is worth [10] points", with an example that follows what is typed.
    walletRate: {value: w.perRupee, err: err.points_per_rupee || '', help: '100 points are worth ' + pointsWorth(100, w.perRupee) + '. Every wallet shows its money this way.',
      onChange: (e: FieldChange) => setWallet(h, numPatch('perRupee', e.target.value === '' ? '' : Math.min(100000, Number(e.target.value.replace(/[^0-9]/g, '')) || 0)))},
    walletGroups: WALLET_GROUPS.map((g) => ({title: g.title, note: g.note, nums: walletNums(w).filter((n) => g.keys.includes(n.key)).map((n) => ({id: 'set-w-' + n.key, label: n.label,
      help: n.key === 'officialMultiplier' ? distributorReward(w.reward, w.officialMultiplier) : n.help, value: w[n.key] ?? '', err: err[n.field] || '',
      onChange: (e: FieldChange) => setWallet(h, numPatch(n.key, e.target.value === '' ? '' : Math.min(100000, Number(e.target.value.replace(/[^0-9]/g, '')) || 0)))}))})),
    saveWallet: () => saveWallet(h),
    ...stayView(h, w, err),
  };
}

/** The stay-active bonus group of the wallet card (BVTGC-218): the switch, the steps with their points and how many
 *  citizens reached each, Add step, Fill points, and the cost line. */
function stayView(h: ConsoleHost, w: WalletForm, err: Record<string, string>) {
  const welcome = Number(w.welcome) || 0, mult = Math.min(5, Math.max(1, Number(w.stayMult) || 1)), max = Number(w.stayMax) || 0;
  const add = Number(w.stayAdd) || 0;
  // A multiplier outside 1 to 5 is flagged as it is typed (not while still typing "1."); Fill points and Add step wait.
  const multTyped = String(w.stayMult).trim(), multLive = multLiveError(multTyped), multBad = !!multLive;
  const addErr = w.stayAdd === '' ? '' : add < 1 || add > 3650 ? 'A day from 1 to 3,650.' : w.staySteps.some((x) => x.days === add) ? 'This day is already a step.' : w.staySteps.length >= 20 ? 'At most 20 steps.' : '';
  const reached = (days: number) => {
    const row = w.staySum?.steps.find((x) => x.days === days);
    return row ? row.citizens.toLocaleString('en-IN') + ' reached' : '—';
  };
  const setSteps = (steps: WalletForm['staySteps']) => setWallet(h, {staySteps: steps});
  return {
    stayOn: w.stayOn,
    toggleStay: () => setWallet(h, {stayOn: !w.stayOn}),
    stayRows: w.staySteps.map((x, i) => ({
      label: activeDaysLabel(x.days), points: x.points, reached: reached(x.days), bad: !!stepPointsError(x.points),
      onPoints: (e: FieldChange) => setSteps(w.staySteps.map((y, k) => k === i ? {...y, points: e.target.value === '' ? '' : Math.min(100000, Number(e.target.value.replace(/[^0-9]/g, '')) || 0)} : y)),
      remove: () => setSteps(w.staySteps.filter((_y, k) => k !== i)),
    })),
    stayEmpty: !w.staySteps.length,
    stayAdd: w.stayAdd,
    stayAddHint: addErr || (add ? '= ' + activeDaysLabel(add) : ''),
    stayAddBad: !!addErr,
    onStayAdd: (e: FieldChange) => setWallet(h, {stayAdd: e.target.value.replace(/[^0-9]/g, '').slice(0, 4)}),
    // A new step's points: the step before it × the multiplier (the welcome bonus before the first), capped. The others stay.
    addStayStep: () => {
      if (!add || addErr || multBad) return;
      const before = w.staySteps.filter((x) => x.days < add).pop();
      const base = before ? Number(before.points) || 0 : welcome;
      const points = Math.max(1, Math.min(100000, max > 0 ? Math.min(Math.round(base * mult), max) : Math.round(base * mult)));
      setWallet(h, {staySteps: [...w.staySteps, {days: add, points}].sort((a, b) => a.days - b.days), stayAdd: ''});
    },
    stayMult: w.stayMult,
    onStayMult: (e: FieldChange) => setWallet(h, {stayMult: multInput(e.target.value)}),
    stayMax: w.stayMax,
    onStayMax: (e: FieldChange) => setWallet(h, {stayMax: e.target.value === '' ? '' : Math.min(100000, Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}),
    fillLabel: 'Fill points ×' + (multBad ? multTyped : mult),
    stayMultBad: multBad,
    fillStay: () => {
      if (multBad) return;
      const pts = fillPoints(welcome, w.staySteps.length, mult, max);
      setSteps(w.staySteps.map((x, i) => ({...x, points: pts[i]})));
    },
    walletCost: h.state.walletRep[30] ? 'Last 30 days: ' + pointsGiven(h.state.walletRep[30]).toLocaleString('en-IN') + ' points given · ' + h.state.walletRep[30].referrals.confirmed.toLocaleString('en-IN') + ' referrals · ' + h.state.walletRep[30].accounts.new.toLocaleString('en-IN') + ' new wallets' : '',
    stayCost: 'Up to ' + stayTotal(welcome, w.staySteps.map((x) => x.points)).toLocaleString('en-IN') + ' points per invited citizen, ' + stayTotal(0, w.staySteps.map((x) => x.points)).toLocaleString('en-IN') + ' without a code',
    stayPaidMonth: w.staySum ? 'Paid this month: ' + w.staySum.points_this_month.toLocaleString('en-IN') + ' points' : '',
    stayErrSteps: err.stay_bonus_steps || '', stayErrMult: err.stay_bonus_multiplier || multLive, stayErrMax: err.stay_bonus_max_points || '',
  };
}

/** The page's renderVals() values (screens/Settings.tsx). */
export function settingsView(h: ConsoleHost) {
  const s = h.state;
  const catRows = s.categories.map((c) => ({te: c.name_te, en: c.name_en, icon: CAT_ICONS.find((k) => k === c.key) ?? 'updates', iconUrl: c.icon_url || '', count: c.post_count || 0, on: !!c.is_active, swBg: c.is_active ? '#1F8A3B' : '#cfd8e3', swLeft: c.is_active ? '21px' : '3px',
    toggle: () => h.api.patch('/admin/categories/' + c.id + '/', {is_active: !c.is_active}).then(() => {
      h.toast(c.name_en + (c.is_active ? ' hidden' : ' shown'), c.is_active ? '#E9791E' : '#6cc04a');
      loadAdminCategories(h);
    }).catch((e: unknown) => h.fail(e)),
    // Only on the full list (Settings loads it with ids). Edit and Delete work only while the category is switched off
    // (2026-11-26; the server answers 409 switch_off_first otherwise); on, both are greyed and do nothing.
    canManage: !!c.id && h.can('posts.manage_categories'), canChange: !c.is_active,
    edit: () => editCategory(h, c), del: () => deleteCategory(h, c)}));
  // Telugu is always on (the default language): an "Always on" tag instead of a switch that only says no.
  const langRows = ([{id: 'te', name: 'తెలుగు · Telugu', sub: 'The default language'}, {id: 'en', name: 'English', sub: 'Citizens can switch to English in the app and on the website'}] as const).map((l) => {
    const on = s.settings.langs[l.id];
    return {...l, on, locked: l.id === 'te', swBg: on ? '#1F8A3B' : '#cfd8e3', swLeft: on ? '21px' : '3px', toggle: () => {
      if (l.id === 'te') {
        h.toast('Telugu is the default language and cannot be disabled', '#E9791E');
        return;
      }
      const save = () => patchSettings(h, {languages: {en: !on}}).then(() => {
        h.setState((st) => ({settings: {...st.settings, langs: {...st.settings.langs, en: !on}}}));
        h.toast('English switched ' + (on ? 'off' : 'on'));
      }).catch((e: unknown) => h.fail(e));
      // Switching English off moves everyone to Telugu at once (lead's decision of 2026-12-12, #17): ask first.
      if (!on) save();
      else h.ask({title: 'Switch English off?', body: 'The app and the website offer Telugu only, for everyone, within about 5 minutes.', confirmLabel: 'Switch off', bg: '#b3261e', onConfirm: () => { save(); }});
    }};
  });
  const CH: Readonly<Record<string, string>> = {push: 'Push'};
  // Who gets each text, in the backend's own words (apps/notifications/models.py Recipient; BVTGC-205).
  const TO: Readonly<Record<string, string>> = {
    author: 'Author of the post', citizens: 'Citizens of the area', reviewers: 'Reviewers of the area',
    higher_admin: 'Admins one level up', citizen: 'The citizen who sent it', super_admins: 'The other Super Admins',
    assignee: 'The official it is assigned to', wallet: "The citizen's wallet account",
  };
  const templates = s.settings.templates.map((tp) => ({name: tp.name || tp.key, channel: [CH[tp.channel] || tp.channel, TO[tp.recipient || '']].filter(Boolean).join(' · '), te: tp.text_te, en: tp.text_en, edit: () => {
    if (tp.editable === false) {
      h.toast('This notification text cannot be edited', '#E9791E');
      return;
    }
    // Both languages: the text box for English, the second field for Telugu (each person gets their own language).
    const uses = (tp.variables || []).map((v) => '{' + v + '}').join(' ');
    h.ask({title: 'Edit notification · ' + (tp.name || tp.key), body: (uses ? 'You can use: ' + uses + '. ' : '') + 'Each person gets the text in their own language.',
      needsText: true, textLabel: 'English', preset: tp.text_en, input2Label: 'Telugu', preset2: tp.text_te, confirmLabel: 'Save', bg: '#0D3B7A',
      onConfirm: (t, _sel, _gen, t2) => h.api.patch('/admin/notification-templates/' + tp.key + '/', {text_te: t2.trim() || tp.text_te, text_en: t.trim() || tp.text_en}).then(() => {
        h.toast('Saved · ' + (tp.name || tp.key));
        loadSettings(h);
      }).catch((e: unknown) => h.fail(e))});
  }}));
  return {
    ...walletSettingsView(h),
    settings: s.settings, catRows, langRows, templates, badge36: {size: 36},
    canAddCat: h.can('posts.manage_categories'), addCat: () => addCategory(h),
    // What is typed stays (169 too), so the range turns red and Save waits, instead of the box quietly keeping 168.
    onEscalation: (e: FieldChange) => h.setState((st) => ({settings: {...st.settings, escalation: typedViewSecs(e.target.value, 9999)}})),
    // Save waits for a number in range (an emptied box is not "no limit"), as the app's Settings.
    escBad: Number(s.settings.escalation) < 6 || Number(s.settings.escalation) > 168, citBad: s.settings.citizenPerDay === '', srBad: s.settings.srPerDay === '', adsBad: s.settings.adsLimit === '',
    saveSettings: () => patchSettings(h, {review_escalation_hours: s.settings.escalation}).then(() => h.toast('Settings saved · review time limit ' + s.settings.escalation + ' h')).catch((e: unknown) => h.fail(e)),
    // − and + beside the numbers, as the app's Settings: 6 hours a step (6 to 168), one post a step (0 to 1000).
    escLess: () => h.setState((st) => ({settings: {...st.settings, escalation: Math.max(6, (Number(st.settings.escalation) || 6) - 6)}})),
    escMore: () => h.setState((st) => ({settings: {...st.settings, escalation: Math.min(168, (Number(st.settings.escalation) || 0) + 6)}})),
    canEscLess: (Number(s.settings.escalation) || 0) > 6, canEscMore: (Number(s.settings.escalation) || 0) < 168,
    citLess: () => h.setState((st) => ({settings: {...st.settings, citizenPerDay: Math.max(0, (Number(st.settings.citizenPerDay) || 0) - 1)}})),
    citMore: () => h.setState((st) => ({settings: {...st.settings, citizenPerDay: Math.min(1000, (Number(st.settings.citizenPerDay) || 0) + 1)}})),
    canCitLess: (Number(s.settings.citizenPerDay) || 0) > 0, canCitMore: (Number(s.settings.citizenPerDay) || 0) < 1000,
    // Service requests per phone in 24 hours (2026-12-26): 0 = no limit, one request a step (0 to 1000).
    srLess: () => h.setState((st) => ({settings: {...st.settings, srPerDay: Math.max(0, (Number(st.settings.srPerDay) || 0) - 1)}})),
    srMore: () => h.setState((st) => ({settings: {...st.settings, srPerDay: Math.min(1000, (Number(st.settings.srPerDay) || 0) + 1)}})),
    canSrLess: (Number(s.settings.srPerDay) || 0) > 0, canSrMore: (Number(s.settings.srPerDay) || 0) < 1000,
    onSrPerDay: (e: FieldChange) => h.setState((st) => ({settings: {...st.settings, srPerDay: typedViewSecs(e.target.value, 1000)}})),
    saveSrPerDay: () => {
      const n = Number(s.settings.srPerDay) || 0;
      patchSettings(h, {service_requests_per_day: n}).then(() => h.toast(n ? 'Settings saved · ' + n + (n === 1 ? ' service request' : ' service requests') + ' per phone a day' : 'Settings saved · no daily limit for service requests')).catch((e: unknown) => h.fail(e));
    },
    // Banners per village on a citizen's Home (Jira BVTGC-92): 0 = no limit, any other number = at most that many,
    // newest first. The server cuts the list; the app follows the same number.
    adsLess: () => h.setState((st) => ({settings: {...st.settings, adsLimit: Math.max(0, (Number(st.settings.adsLimit) || 0) - 1)}})),
    adsMore: () => h.setState((st) => ({settings: {...st.settings, adsLimit: Math.min(1000, (Number(st.settings.adsLimit) || 0) + 1)}})),
    canAdsLess: (Number(s.settings.adsLimit) || 0) > 0, canAdsMore: (Number(s.settings.adsLimit) || 0) < 1000,
    onAdsLimit: (e: FieldChange) => h.setState((st) => ({settings: {...st.settings, adsLimit: typedViewSecs(e.target.value, 1000)}})),
    saveAdsLimit: () => {
      const n = Number(s.settings.adsLimit) || 0;
      patchSettings(h, {ads_banner_limit: n}).then(() => h.toast(n ? 'Settings saved · ' + n + (n === 1 ? ' banner' : ' banners') + ' per village' : 'Settings saved · no banner limit')).catch((e: unknown) => h.fail(e));
    },
    // When a video banner counts as seen (BVTGC-221): typed or stepped, in the server's range; a picture counts at once.
    viewSecs: s.settings.adViewSecs,
    viewRange: s.settings.adViewMin + ' to ' + s.settings.adViewMax + ' seconds',
    viewBad: viewSecsBad(s.settings),
    canViewLess: (Number(s.settings.adViewSecs) || 0) > s.settings.adViewMin,
    canViewMore: (Number(s.settings.adViewSecs) || 0) < s.settings.adViewMax,
    viewLess: () => h.setState((st) => ({settings: {...st.settings, adViewSecs: Math.max(st.settings.adViewMin, (Number(st.settings.adViewSecs) || 0) - 1)}})),
    viewMore: () => h.setState((st) => ({settings: {...st.settings, adViewSecs: Math.min(st.settings.adViewMax, Math.max(st.settings.adViewMin, (Number(st.settings.adViewSecs) || 0) + 1))}})),
    onViewSecs: (e: FieldChange) => h.setState((st) => ({settings: {...st.settings, adViewSecs: typedViewSecs(e.target.value, st.settings.adViewMax)}})),
    saveViewSecs: () => {
      if (viewSecsBad(s.settings)) return;
      const n = Number(s.settings.adViewSecs);
      patchSettings(h, {ad_video_view_seconds: n}).then(() => h.toast('Settings saved · a video view counts after ' + n + ' seconds')).catch((e: unknown) => h.fail(e));
    },
    onCitizenPerDay: (e: FieldChange) => h.setState((st) => ({settings: {...st.settings, citizenPerDay: typedViewSecs(e.target.value, 1000)}})),
    saveCitizenPerDay: () => {
      const n = Number(s.settings.citizenPerDay) || 0;
      patchSettings(h, {citizen_posts_per_day: n}).then(() => h.toast(n ? 'Settings saved · ' + n + ' citizen posts per phone a day' : 'Settings saved · no daily limit for citizen posts')).catch((e: unknown) => h.fail(e));
    },
  };
}
