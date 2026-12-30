// Citizens & wallet page (sidebar "Citizens & wallet", BVTGC-139/140): citizens' wallet accounts and the Super Admin's
// help (BackEnd docs/features/citizen-wallet/, requirements D11, D16, FR-9, FR-16, FR-33; mockup console.html).
// Calls (BackEnd docs/api-contract.md, section 21, the Super Admin table; .claude/api.md):
//   GET  /admin/citizen-accounts/?q=&status=&village_id=&page=&page_size=20
//   POST /admin/citizen-accounts/find/ {mobile} or {email}  (a POST, so the number never goes in a URL)
//   POST /admin/citizen-accounts/{id}/email/ {email, reason, called_back}, /release-mobile/ {reason, called_back},
//        /block/, /unblock/, /delete/, /subscribe/, /unsubscribe/ {reason}  → the account's row
//   GET  /admin/wallets/{id}/?page_size=20  (the account panel's history)
//   GET  /admin/settings/  (the pilot mandals, for the village filter)
//   POST /admin/wallets/{id}/adjust/ {points, reason, client_ref}  → the wallet summary; 409 not_enough_points  (BVTGC-140)
//   GET  /admin/referrals/?status=&q=&page=&page_size=20 (status_counts); POST /admin/referrals/{id}/confirm/ and
//        /reject/ {comment}; 409 already_decided carries the row as it is now  (BVTGC-140)
//   GET  /admin/wallet/entries/?account_id=&kind=&status=&from=&to=&page=&page_size=20  (BVTGC-140, BVTGC-151)
//   GET  /admin/wallet/export/?type=referrals|entries&format=csv with the tab's filters  (BVTGC-140)
//   GET  /wallet/ and GET /app-config/  (My wallet in the profile menu: the Super Admin's own wallet, official wallet)
// Nothing here shows a full email or number: the server sends the last 4 digits and a masked email only.
import { ApiError } from "../api";
import { newClientRef } from "../clientRef";
import type { CitizenAccountRow, MyReferralRow, User, OfficialWalletRow, Paged, ReferralRow, Settings, WalletEntryRow, WalletSummary } from "../types";
import { markLoad, LOAD_FAILED, orEmpty, pageCount, pager, PAGE_SIZE, ROLE, RK, sessionEnded, type FieldChange, type State, type WalletDialog, type WalletDialogKind } from "../model";
import { accountTone, contactLine, entryKind, entryTone, findBody, parsePoints, PERSONAL_SEARCH_HINT, PERSONAL_SEARCH_TEXT, reasonWords, referralTone, signed, tooPersonalToSearch } from "../walletText";
import { maskLast4 } from "../mask";
import { pointsWorth } from "../offer";
import type { ConsoleHost } from "./host";
import type { ActLook } from "../ui/parts";
import { all as allPages, treeView } from "./referralTree";

const ACCOUNTS = '/admin/citizen-accounts/';
const NAVY = '#0D3B7A', RED = '#b3261e', GREEN = '#1F8A3B';

type Tab = State['waTab'];

/** The tabs this Super Admin may open, in order: Accounts, Officials' wallets, Referrals, Wallet entries. */
function tabs(h: ConsoleHost): Tab[] {
  return [
    // Accounts moved to the Citizens page and Officials' wallets to the Referral tree (20 Dec 2026): one list each.
    ...(h.can('wallet.review_referrals') ? ['referrals' as const] : []),
    ...(h.can('wallet.view_wallets') ? ['entries' as const] : []),
  ];
}

/** The page opens on its tab (the first one this user may open): its list, plus the pilot mandals for the filter. */
export function loadWallet(h: ConsoleHost) {
  const open = tabs(h);
  const tab = open.includes(h.state.waTab) ? h.state.waTab : open[0];
  if (!tab) return;
  if (tab !== h.state.waTab) h.setState({waTab: tab});
  loadTab(h, tab);
  // The Referrals pill's number, whatever tab opens first.
  if (tab !== 'referrals' && open.includes('referrals')) loadReferrals(h, 1);
  loadSummary(h, open);
}

/** Referred by and Invited for one row: the server's fields once sent, else the referral index; "—" while unknown. */
function referredOf(a: CitizenAccountRow, idx: State['waRefIndex']) {
  const by = a.referred_by !== undefined ? a.referred_by : idx ? idx.by[a.referral_code] || null : undefined;
  const n = a.referrals_count ?? (idx ? idx.n[a.referral_code] || 0 : null);
  return {referredBy: by ? by.name : by === null ? 'No code' : '—', referredOfficial: !!by?.is_official, referredNone: !by,
    invited: n == null ? '—' : String(n)};
}

/** The Citizens page (20 Dec 2026): the Accounts list and its village filter. */
export function loadCitizens(h: ConsoleHost) {
  loadAccounts(h, 1);
  loadPilot(h);
  loadRefIndex(h);
}

/** Who invited whom, by referral code, from every referral (any status): fills Referred by and Invited. Quiet on
 * failure: the columns keep "—". */
function loadRefIndex(h: ConsoleHost) {
  if (!h.can('wallet.review_referrals')) return;
  allPages<ReferralRow>(h, '/admin/referrals/', {}).then((rows) => {
    const by: Record<string, {name: string; is_official?: boolean}> = {}, n: Record<string, number> = {};
    for (const r of rows) {
      if (r.referee?.referral_code) by[r.referee.referral_code] = {name: r.referrer.name, is_official: r.referrer.is_official};
      if (r.referrer?.referral_code) n[r.referrer.referral_code] = (n[r.referrer.referral_code] || 0) + 1;
    }
    h.setState({waRefIndex: {by, n}});
  }).catch((e: unknown) => { if (sessionEnded(e)) h.fail(e); });
}

/** The overview cards' totals: one row of each list, for its count. Quiet on failure: the card shows a dash. */
function loadSummary(h: ConsoleHost, open: Tab[]) {
  const count = (url: string, query: Record<string, string | number>, key: keyof State['waSum']) =>
    h.api.get<Paged<unknown>>(url, {...query, page_size: 1})
      .then((d) => h.setState((s) => ({waSum: {...s.waSum, [key]: d.count || 0}})))
      .catch((e: unknown) => { if (sessionEnded(e)) h.fail(e); });
  if (open.includes('entries')) void count('/admin/wallet/entries/', {}, 'entries');
}

function loadTab(h: ConsoleHost, tab: Tab) {
  if (tab === 'referrals') loadReferrals(h, 1);
  if (tab === 'entries') loadEntries(h, 1);
}

/** An official's roles in words: "Village Admin, Panchayat Member". */
const roleWords = (roles: string[]) => roles.map((r) => (ROLE[RK[r] || ''] || {label: r}).label).join(', ') || 'No role';

/** An official's row in the account panel's shape, so the panel, its history and Adjust points serve both. */
export function officialAsAccount(o: OfficialWalletRow): CitizenAccountRow {
  return {id: o.id, name: o.name, village: null, mobile_last4: o.mobile_last4, mobile_missing: !o.mobile_last4, email_hint: o.email_hint, email_verified: o.email_verified,
    mobile_verified: false, referral_code: o.referral_code || '', confirmed_points: o.confirmed_points,
    status: String(o.status).toUpperCase() === 'BLOCKED' ? 'blocked' : 'active', created_at: '', last_active_at: null, deleted_at: null,
    allowed_actions: o.allowed_actions || [], official: {roles: o.roles || []}};
}

// ---- Referrals tab (BVTGC-140) ----

export function loadReferrals(h: ConsoleHost, page: number) {
  const s = h.state;
  const latest = h.ticket('waRefs');
  // A full number or email is never sent in a request address (BVTGC-161): the list empties and says why.
  if (tooPersonalToSearch(s.waRefQ)) {
    h.setState({waRefs: [], waRefCount: 0, waRefPage: 1, waRefPages: 1, waRefLoading: false});
    return;
  }
  h.setState(markLoad('waRefs', false, {waRefLoading: true}));
  h.api.get<Paged<ReferralRow> & {status_counts?: Record<string, number>}>('/admin/referrals/', {status: s.waRefStatus, referrer_type: s.waRefType, q: s.waRefQ.trim(), page, page_size: PAGE_SIZE})
    .then((d) => latest() && h.setState({waRefs: d.results || [], waRefCount: d.count || 0, waRefCounts: d.status_counts || {}, waRefPage: page, waRefPages: pageCount(d.count), waRefLoading: false}))
    .catch((e: unknown) => {
      if (!latest()) return;
      h.setState(markLoad('waRefs', true, {waRefLoading: false}));
      h.fail(e);
    });
}

// ---- Wallet entries tab (BVTGC-140, the endpoint of BVTGC-151) ----

export function loadEntries(h: ConsoleHost, page: number) {
  const s = h.state;
  const latest = h.ticket('waEntries');
  h.setState(markLoad('waEntries', false, {waEntLoading: true}));
  h.api.get<Paged<WalletEntryRow>>('/admin/wallet/entries/', {account_id: s.waEntAccount?.id || '', kind: s.waEntKind, status: s.waEntStatus, from: s.waEntFrom, to: s.waEntTo, page, page_size: PAGE_SIZE})
    .then((d) => latest() && h.setState({waEntries: d.results || [], waEntCount: d.count || 0, waEntPage: page, waEntPages: pageCount(d.count), waEntLoading: false}))
    .catch((e: unknown) => {
      if (!latest()) return;
      h.setState(markLoad('waEntries', true, {waEntLoading: false}));
      h.fail(e);
    });
}

/** The tab's CSV (BVTGC-140): the same filters as the list on screen; masked emails and the last 4 digits only. */
function exportWallet(h: ConsoleHost, type: 'referrals' | 'entries') {
  const s = h.state;
  if (s.exporting) return;
  if (type === 'referrals' && tooPersonalToSearch(s.waRefQ)) {
    h.toast('Clear the full number or email from the search first');  // never in a request address (BVTGC-161)
    return;
  }
  const stamp = new Date().toISOString().slice(0, 10);
  const query = type === 'referrals'
    ? {type, format: 'csv', status: s.waRefStatus, referrer_type: s.waRefType, q: s.waRefQ.trim()}
    : {type, format: 'csv', account_id: s.waEntAccount?.id || '', kind: s.waEntKind, status: s.waEntStatus, from: s.waEntFrom, to: s.waEntTo};
  h.setState({exporting: 'wallet-' + type});
  h.api.download('/admin/wallet/export/', query, 'grama-wallet-' + type + '-' + stamp + '.csv')
    .then(() => h.toast('Exported'))
    .catch((e: unknown) => h.fail(e))
    .finally(() => h.setState({exporting: null}));
}

// ---- Adjust points (BVTGC-140): the reason shows in the citizen's wallet ----

const ADJUST_UNSURE = 'No clear answer from the server. The points may already have changed: check the wallet’s history before you try again.';

function adjustPoints(h: ConsoleHost, d: WalletDialog) {
  const a = d.account, n = parsePoints(d.points);
  if (!a || n === null) return;
  const points = d.sign === '-' ? -n : n;
  patchDialog(h, {busy: true, err: {}});
  h.api.post<WalletSummary>('/admin/wallets/' + a.id + '/adjust/', {points, reason: d.reason.trim(), client_ref: d.ref}).then((sum) => {
    const row = {...a, confirmed_points: sum.confirmed_points};
    putAccount(h, row);
    h.setState({waDlg: null, waBalance: sum});
    h.toast((points > 0 ? 'Added ' : 'Took away ') + Math.abs(points) + (Math.abs(points) === 1 ? ' point' : ' points'));
    loadHistory(h, a.id);
  }).catch((e: unknown) => {
    // Below zero (409 not_enough_points): the server's words under the points, with what is there now.
    if (e instanceof ApiError && e.code === 'not_enough_points') {
      patchDialog(h, {busy: false, err: {points: e.message}});
      return;
    }
    // No clear answer: the change may have been saved. Say so, and read the history again behind the dialog.
    if (e instanceof ApiError && (e.status === 0 || e.status >= 500)) {
      patchDialog(h, {busy: false, err: {form: ADJUST_UNSURE}});
      loadHistory(h, a.id);
      return;
    }
    dialogError(h, e);
  });
}

export function loadAccounts(h: ConsoleHost, page: number) {
  const s = h.state;
  const latest = h.ticket('waAccounts');
  // A full number or email is never sent in a request address (BVTGC-161): "Find by mobile or email" sends it in a
  // POST body instead; the list empties and says so.
  if (tooPersonalToSearch(s.waQ)) {
    h.setState({waAccounts: [], waCount: 0, waPage: 1, waPages: 1, waLoading: false});
    return;
  }
  h.setState(markLoad('waAccounts', false, {waLoading: true}));
  h.api.get<Paged<CitizenAccountRow>>(ACCOUNTS, {q: s.waQ.trim(), status: s.waStatus, village_id: s.waVillage, page, page_size: PAGE_SIZE})
    .then((d) => latest() && h.setState({waAccounts: d.results || [], waCount: d.count || 0, waPage: page, waPages: pageCount(d.count), waLoading: false}))
    .catch((e: unknown) => {
      if (!latest()) return;
      h.setState(markLoad('waAccounts', true, {waLoading: false}));
      h.fail(e);
    });
}

// The wallet runs as a pilot in a few mandals (D13): their villages make the Accounts tab's village filter, loaded
// once each. Quiet when Settings cannot be read: the filter just does not show.
function loadPilot(h: ConsoleHost) {
  if (!h.can('posts.manage_settings')) return;
  h.api.get<Settings>('/admin/settings/').then((st) => {
    const pilot = st.wallet_pilot_mandals || [];
    h.setState((s) => ({waPilot: pilot, settings: {...s.settings, wallet: {...s.settings.wallet, perRupee: st.points_per_rupee ?? s.settings.wallet.perRupee}}}));
    for (const m of pilot) void h.loadVillages(m);
  }).catch((e: unknown) => {
    if (sessionEnded(e)) h.fail(e);
  });
}

/** The account panel: the row as listed, and its wallet history (newest first). */
export function openAccount(h: ConsoleHost, a: CitizenAccountRow) {
  h.setState({waOpen: a, waHistory: [], waHistoryCount: 0, waBalance: null, waHistoryLoading: h.can('wallet.view_wallets'), waHistoryFailed: false, waRefsOf: null});
  loadHistory(h, a.id);
  loadRefsOf(h, a);
  // An official's login name for Details (the wallet id is the user id). Quiet when the user cannot be read.
  // The users list leaves out the signed-in official, so their own name comes from /me/.
  const me = h.state.me;
  if (a.official && me && String(me.id) === String(a.id)) h.setState((s) => (s.waOpen?.id === a.id ? {waOpen: {...s.waOpen, username: me.username || '—', email: me.email || undefined}} : null));
  else if (a.official) h.api.get<User>('/users/' + a.id + '/')
    .then((u) => h.setState((s) => (s.waOpen?.id === a.id ? {waOpen: {...s.waOpen, username: u.username || '—', email: u.email || undefined}} : null)))
    .catch((e: unknown) => {
      if (sessionEnded(e)) h.fail(e);
      else h.setState((s) => (s.waOpen?.id === a.id ? {waOpen: {...s.waOpen, username: '—'}} : null));
    });
  else loadEmail(h, a.id);
}

/** A citizen's full email and mobile for the open panel (19/20 Dec 2026; BACKEND-CHANGES items 4 and 5). An older
 * server answers 404: the panel keeps the masked ones, quietly. */
function loadEmail(h: ConsoleHost, id: string) {
  h.api.get<CitizenAccountRow>(ACCOUNTS + id + '/')
    .then((d) => (d.email || d.mobile) && h.setState((s) => (s.waOpen?.id === id ? {waOpen: {...s.waOpen, email: d.email, mobile: d.mobile}} : null)))
    .catch((e: unknown) => { if (sessionEnded(e)) h.fail(e); });
}

/** Who invited the open account and whom it invited (20 Dec 2026): GET /admin/referrals/?q=<its code>, which matches
 * either side's code. Party ids are user ids, so rows are matched by referral code. */
function loadRefsOf(h: ConsoleHost, a: CitizenAccountRow) {
  if (!h.can('wallet.review_referrals') || !a.referral_code) return;
  h.api.get<Paged<ReferralRow>>('/admin/referrals/', {q: a.referral_code, page_size: 50})
    .then((d) => h.setState((s) => (s.waOpen?.id === a.id ? {waRefsOf: {id: a.id, rows: d.results || [], count: d.count || 0, failed: false}} : null)))
    .catch((e: unknown) => {
      if (sessionEnded(e)) h.fail(e);
      else h.setState((s) => (s.waOpen?.id === a.id ? {waRefsOf: {id: a.id, rows: null, count: 0, failed: true}} : null));
    });
}

export function loadHistory(h: ConsoleHost, id: string) {
  if (!h.can('wallet.view_wallets')) return;
  const latest = h.ticket('waHistory');
  h.api.get<Paged<WalletEntryRow> & WalletSummary>('/admin/wallets/' + id + '/', {page_size: PAGE_SIZE})
    .then((d) => latest() && h.setState({waHistory: d.results || [], waHistoryCount: d.count || 0, waBalance: {confirmed_points: d.confirmed_points}, waHistoryLoading: false}))
    .catch((e: unknown) => {
      if (!latest()) return;
      h.setState({waHistoryLoading: false, waHistoryFailed: true});
      h.fail(e);
    });
}

/** An action answered with the account's row: put it in the list and the open panel. */
export function putAccount(h: ConsoleHost, row: CitizenAccountRow) {
  h.setState((s) => ({waAccounts: s.waAccounts.map((a) => (a.id === row.id ? row : a)), waOpen: s.waOpen && s.waOpen.id === row.id ? row : s.waOpen,
  }));
  // The row carries the masked email only: fetch the full one again (Set new email changes it).
  if (h.state.waOpen?.id === row.id && !row.official) loadEmail(h, row.id);
}

// ---- the dialogs: help after a call-back, block, unblock, delete, find ----

const BLANK: Omit<WalletDialog, "kind" | "ref"> = {email: '', reason: '', called: false, points: '', sign: '+', find: '', found: null, busy: false, err: {}};

export function openDialog(h: ConsoleHost, kind: WalletDialogKind, extra: Partial<WalletDialog> = {}) {
  h.setState({waDlg: {...BLANK, kind, ref: newClientRef(), ...extra}});
}

export function patchDialog(h: ConsoleHost, x: Partial<WalletDialog>) {
  h.setState((s) => (s.waDlg ? {waDlg: {...s.waDlg, ...x}} : null));
}

/** A refused action: the server's words under each field it names (and its message on top); anything else, such as
 *  an ended session or a server error, goes to the console's own handler. */
export function dialogError(h: ConsoleHost, e: unknown) {
  if (e instanceof ApiError && (e.status === 400 || e.status === 409 || e.status === 404)) {
    const err: Record<string, string> = {};
    for (const [k, v] of Object.entries(e.body.fields || {})) err[k] = Array.isArray(v) ? String(v[0] ?? '') : String(v);
    err.form = e.message;
    patchDialog(h, {busy: false, err});
    return;
  }
  patchDialog(h, {busy: false});
  h.fail(e);
}

/** What each account dialog sends, and the toast once done. */
function accountCall(h: ConsoleHost, d: WalletDialog): [Promise<CitizenAccountRow>, string] | null {
  const a = d.account;
  if (!a) return null;
  const url = ACCOUNTS + a.id + '/', reason = d.reason.trim();
  switch (d.kind) {
    case 'email': return [h.api.post<CitizenAccountRow>(url + 'email/', {email: d.email.trim(), reason, called_back: d.called}), 'New email set · the citizen now uses Forgot password'];
    case 'mobile': return [h.api.post<CitizenAccountRow>(url + 'release-mobile/', {reason, called_back: d.called}), 'Mobile number removed from the account'];
    case 'block': return [h.api.post<CitizenAccountRow>(url + 'block/', {reason}), 'Account blocked · every session ended'];
    case 'unblock': return [h.api.post<CitizenAccountRow>(url + 'unblock/', {reason}), 'Account unblocked'];
    case 'delete': return [h.api.post<CitizenAccountRow>(url + 'delete/', {reason}), 'Account deleted'];
    case 'subscribe': return [h.api.post<CitizenAccountRow>(url + 'subscribe/', {reason}), 'Now a subscriber'];
    case 'unsubscribe': return [h.api.post<CitizenAccountRow>(url + 'unsubscribe/', {reason}), 'Subscription stopped'];
    default: return null;
  }
}

function findAccount(h: ConsoleHost) {
  const d = h.state.waDlg;
  const body = d ? findBody(d.find) : null;
  if (!d || !body || d.busy) return;
  patchDialog(h, {busy: true, err: {}, found: null});
  h.api.post<{results: CitizenAccountRow[]}>(ACCOUNTS + 'find/', body)
    .then((r) => patchDialog(h, {busy: false, found: r.results || []}))
    .catch((e: unknown) => dialogError(h, e));
}

/** The dialog's button. */
export function submitDialog(h: ConsoleHost) {
  const d = h.state.waDlg;
  if (!d || d.busy || !dialogReady(d)) return;
  if (d.kind === 'find') {
    findAccount(h);
    return;
  }
  if (d.kind === 'adjust') {
    adjustPoints(h, d);
    return;
  }
  const call = accountCall(h, d);
  if (!call) return;
  patchDialog(h, {busy: true, err: {}});
  call[0].then((row) => {
    putAccount(h, row);
    h.setState({waDlg: null});
    h.toast(call[1], d.kind === 'delete' || d.kind === 'block' ? '#E9791E' : undefined);
  }).catch((e: unknown) => {
    // A server without subscriptions yet (29 Dec 2026).
    if (d.account?.is_subscribed === undefined && d.kind === 'subscribe' && e instanceof ApiError && (e.status === 404 || e.status === 405)) patchDialog(h, {busy: false, err: {form: 'Subscriptions need the server update. Nothing was changed.'}});
    else dialogError(h, e);
  });
}

/** Whether the button may be pressed: the call-back tick and a reason where the server needs them. */
export function dialogReady(d: WalletDialog): boolean {
  const reason = !!d.reason.trim();
  switch (d.kind) {
    case 'email': return d.called && !!d.email.trim() && reason;
    case 'mobile': return d.called && reason;
    case 'find': return !!d.find.trim();
    case 'adjust': return parsePoints(d.points) !== null && reason;
    default: return reason;
  }
}

// The words of each dialog. The citizen's own name is shown, never their number or email in full.
function dialogText(d: WalletDialog): {title: string; warn: string; info: string; reasonLabel: string; confirm: string; bg: string} {
  const name = d.account?.name || '';
  const last4 = d.account?.mobile_last4 ? maskLast4(d.account.mobile_last4) : 'the number the caller gives';
  const audit = 'Reason (saved in the audit log)';
  switch (d.kind) {
    case 'email': return {title: 'Set a new email for ' + name, info: '', reasonLabel: audit, confirm: 'Set new email', bg: NAVY,
      warn: 'Call back ' + last4 + ' first and speak to the citizen. They then use Forgot password; the old email is notified.'};
    case 'mobile': return {title: 'Remove the mobile number of ' + name, info: '', reasonLabel: audit, confirm: 'Remove number', bg: NAVY,
      warn: 'Call ' + last4 + ' first and confirm it’s theirs. Points stay; the citizen adds a new number next time.'};
    case 'block': return {title: 'Block ' + name + '?', warn: '', reasonLabel: audit, confirm: 'Block', bg: RED,
      info: 'Signs them out now. Points and referrals stay. You can unblock later.'};
    case 'unblock': return {title: 'Unblock ' + name + '?', warn: '', reasonLabel: audit, confirm: 'Unblock', bg: GREEN, info: 'The citizen can log in again with their password.'};
    case 'delete': return {title: 'Delete the account of ' + name + '?', info: '', reasonLabel: 'Reason (e.g. fraud, legal request)', confirm: 'Delete account', bg: RED,
      warn: 'Removes the name, email and mobile now. Points and referrals stay. This can’t be undone.'};
    case 'subscribe': return {title: 'Make ' + name + ' a subscriber?', warn: '', reasonLabel: audit, confirm: 'Make subscriber', bg: GREEN,
      info: 'They pay the subscriber price for products and services.'};
    case 'unsubscribe': return {title: 'Stop the subscription of ' + name + '?', warn: '', reasonLabel: audit, confirm: 'Stop subscription', bg: RED,
      info: 'They pay the normal price again. Requests already sent keep their price.'};
    case 'find': return {title: 'Find a citizen’s account', warn: '', reasonLabel: '', confirm: 'Find', bg: NAVY, info: 'Type the full mobile number or email the caller gives. Only an exact match is shown.'};
    case 'adjust': {
      const n = parsePoints(d.points);
      const sign = d.sign === '-' ? 'Take away ' : 'Add ';
      return {title: 'Adjust points for ' + name, reasonLabel: 'Reason', bg: d.sign === '-' ? RED : GREEN,
        confirm: n === null ? sign.trim() + ' points' : sign + n + (n === 1 ? ' point' : ' points'),
        info: 'Points now: ' + (d.account?.confirmed_points ?? 0) + '. At most 100,000 at a time; the balance never goes below zero.',
        warn: (d.account?.official ? 'The official' : 'The citizen') + ' sees this reason in their wallet.'};
    }
    default: return {title: '', warn: '', info: '', reasonLabel: audit, confirm: 'Save', bg: NAVY};
  }
}

/** The dialog's renderVals() values (panels/WalletDialog.tsx). The same keys whether a dialog is open or not. */
export function walletDialogView(h: ConsoleHost) {
  const d = h.state.waDlg;
  const txt = d ? dialogText(d) : null;
  const ready = !!d && dialogReady(d) && !d.busy;
  const err: Record<string, string> = d ? d.err : {};
  const fieldErr = Object.keys(err).some((k) => k !== 'form');
  return {
    wdShow: !!d,
    wd: orEmpty(d && txt ? {...txt, kind: d.kind, busy: d.busy,
      needsCalled: d.kind === 'email' || d.kind === 'mobile', needsEmail: d.kind === 'email', needsFind: d.kind === 'find', needsReason: d.kind !== 'find',
      needsPoints: d.kind === 'adjust', sign: d.sign, points: d.points,
      called: d.called, email: d.email, reason: d.reason, find: d.find, cannot: !ready, opacity: ready ? 1 : .5,
      errEmail: err.email || '', errReason: err.reason || err.comment || '', errCalled: err.called_back || '', errFind: err.mobile || err.email || '', errPoints: err.points || '',
      errForm: err.form && !fieldErr ? err.form : '', foundNone: !!d.found && !d.found.length} : null),
    wdFound: (d?.found || []).map((a) => ({rowKey: a.id, name: a.name, village: a.village?.name || '—', mobile: a.mobile_missing ? 'No number' : maskLast4(a.mobile_last4), status: accountTone(a.status).label,
      open: () => {
        h.setState({waDlg: null});
        openAccount(h, a);
      }})),
    closeWd: () => h.setState({waDlg: null}),
    submitWd: () => submitDialog(h),
    onWdEmail: (e: FieldChange) => patchDialog(h, {email: e.target.value}),
    onWdReason: (e: FieldChange) => patchDialog(h, {reason: e.target.value}),
    onWdFind: (e: FieldChange) => patchDialog(h, {find: e.target.value, found: null}),
    onWdFindKey: (e: {key: string}) => {
      if (e.key === 'Enter') findAccount(h);
    },
    toggleWdCalled: () => {
      const cur = h.state.waDlg;
      if (cur) patchDialog(h, {called: !cur.called});
    },
    // Adjust points (BVTGC-140): add or take away, then whole points.
    wdSigns: (['+', '-'] as const).map((sign) => ({label: sign === '+' ? '+ Add' : '− Take away', on: !!d && d.sign === sign, go: () => patchDialog(h, {sign})})),
    onWdPoints: (e: FieldChange) => patchDialog(h, {points: e.target.value.replace(/[^0-9]/g, '').slice(0, 6)}),
  };
}

// ---- the page and the panel ----

/** Officials' wallets filter (2026-12-11): officials still to confirm their details, or confirmed with no phone recorded. */
const STATUS_OPTS = [{id: '', label: 'All statuses'}, {id: 'active', label: 'Active'}, {id: 'blocked', label: 'Blocked'}, {id: 'deleted', label: 'Deleted'}] as const;

/** The pilot mandals' villages, for the village filter (each mandal's villages load once, when the page opens). */
function villageOptions(h: ConsoleHost) {
  const pilot = h.state.waPilot;
  const out: {id: string; label: string}[] = [];
  for (const d of h.state.geo) for (const m of d.mandals) {
    if (!pilot.includes(m.id)) continue;
    for (const v of m.villages) out.push({id: String(v.id), label: h.nl({name: v.name, te: v.te}) + ' · ' + m.name});
  }
  return out.sort((a, b) => a.label.localeCompare(b.label));
}

/** "1 account" / "24 accounts", above a table. */
const counted = (n: number, one: string, many: string) => n ? n.toLocaleString('en-IN') + ' ' + (n === 1 ? one : many) : '';

const TAB_LABEL: Readonly<Record<Tab, string>> = {referrals: 'Referrals', entries: 'Wallet entries'};
const REF_TYPE_OPTS = [{id: '', label: 'Referred by: Anyone'}, {id: 'official', label: 'Referred by: Officials'}, {id: 'citizen', label: 'Referred by: Citizens'}] as const;
// No hold since 2026-12-16 (lead's decision): referrals are confirmed at sign-up; nothing waits for a decision.
const REF_TABS = [{id: 'CONFIRMED', label: 'Confirmed'}, {id: 'REJECTED', label: 'Not counted'}] as const;
const KIND_OPTS = [{id: '', label: 'All kinds'}, {id: 'REFERRAL_REWARD', label: 'Referral reward'}, {id: 'WELCOME_BONUS', label: 'Welcome bonus'}, {id: 'STAY_BONUS', label: 'Stay-active bonus'}, {id: 'POST_REWARD', label: 'Post reward'}, {id: 'ADJUSTMENT', label: 'Adjustment'}] as const;
const ENTRY_STATUS_OPTS = [{id: '', label: 'All statuses'}, {id: 'CONFIRMED', label: 'Confirmed'}, {id: 'CANCELLED', label: 'Cancelled'}] as const;

/** A date without its time: "02 Dec". */
const day = (h: ConsoleHost, iso?: string | null) => h.fmt(iso, false).replace(/\s+\d{1,2}:\d{2}$/, '');

/** One side of a referral: the name as the server sends it, and under it the last 4 digits and (the inviter's) code. */
function party<K extends 'referrer' | 'referee'>(k: K, p: ReferralRow['referrer']) {
  const sub = [p.mobile_last4 ? maskLast4(p.mobile_last4) : 'No number', k === 'referrer' ? p.referral_code : ''].filter(Boolean).join(' · ');
  return {[k]: p.name, [k + 'Sub']: sub} as {[P in K | `${K}Sub`]: string};
}

/** The Referrals and Wallet entries tabs' renderVals() values. */
function referralsAndEntries(h: ConsoleHost) {
  const s = h.state;
  return {
    waIsReferrals: s.waTab === 'referrals',
    waRefTabs: REF_TABS.map((t) => ({label: t.label, count: s.waRefCounts[t.id], on: s.waRefStatus === t.id, go: () => h.setState({waRefStatus: t.id}, () => loadReferrals(h, 1))})),
    waRefType: s.waRefType, waRefTypeOpts: REF_TYPE_OPTS,
    onWaRefType: (e: FieldChange) => h.setState({waRefType: e.target.value}, () => loadReferrals(h, 1)),
    waRefQ: s.waRefQ,
    onWaRefQ: (e: FieldChange) => {
      h.setState({waRefQ: e.target.value});
      h.later('waRefs', () => loadReferrals(h, 1), 300);
    },
    waRefRows: s.waRefs.map((r) => {
      const tone = referralTone(r.status), why = r.status === 'REJECTED' && r.reason_key !== 'rejected' ? reasonWords(r.reason_key) : '';
      return {rowKey: r.id, ...party('referrer', r.referrer), referrerOfficial: !!r.referrer.is_official, multiplier: (r.reward_multiplier || 1) > 1 ? '× ' + r.reward_multiplier : '',
        ...party('referee', r.referee),
        joined: day(h, r.pending_at),
        statusLabel: tone.label, sbg: tone.bg, scolor: tone.color,
        why: why ? why.charAt(0).toUpperCase() + why.slice(1) : '',
        decidedBy: r.decided_at && r.decided_by ? r.decided_by.name + ' · ' + day(h, r.decided_at) : '',
        comment: r.comment || ''};
    }),
    waRefEmpty: !s.waRefs.length,
    waRefEmptyText: s.waRefLoading ? 'Loading…' : tooPersonalToSearch(s.waRefQ) ? PERSONAL_SEARCH_TEXT : s.loadFailed.waRefs ? LOAD_FAILED : s.waRefQ.trim() ? 'No referrals match “' + s.waRefQ.trim() + '”' : 'No referrals here yet',
    waRefRetry: s.loadFailed.waRefs ? () => loadReferrals(h, 1) : undefined,
    waRefEmptyHint: s.waRefLoading ? '' : tooPersonalToSearch(s.waRefQ) ? PERSONAL_SEARCH_HINT : s.loadFailed.waRefs || s.waRefQ.trim() ? '' : '',
    waRefCountText: counted(s.waRefCount, 'referral', 'referrals'),
    waRefPager: pager(s.waRefPage, s.waRefPages, (p) => loadReferrals(h, p)),
    exportRefs: () => exportWallet(h, 'referrals'), exportingRefs: s.exporting === 'wallet-referrals',
    waIsEntries: s.waTab === 'entries',
    waEntKind: s.waEntKind, waKindOpts: KIND_OPTS, onWaEntKind: (e: FieldChange) => h.setState({waEntKind: e.target.value}, () => loadEntries(h, 1)),
    waEntStatus: s.waEntStatus, waEntStatusOpts: ENTRY_STATUS_OPTS, onWaEntStatus: (e: FieldChange) => h.setState({waEntStatus: e.target.value}, () => loadEntries(h, 1)),
    waEntFrom: s.waEntFrom, onWaEntFrom: (e: FieldChange) => h.setState({waEntFrom: e.target.value}, () => loadEntries(h, 1)),
    waEntTo: s.waEntTo, onWaEntTo: (e: FieldChange) => h.setState({waEntTo: e.target.value}, () => loadEntries(h, 1)),
    waEntRows: s.waEntries.map((e) => {
      const tone = entryTone(e.status);
      return {rowKey: e.id, when: h.fmt(e.created_at, false), citizen: e.citizen ? e.citizen.name : '—', official: !!e.citizen?.is_official, last4: e.citizen?.mobile_last4 ? maskLast4(e.citizen.mobile_last4) : '',
        kind: entryKind(e.kind), points: signed(e.points), pointsColor: e.status === 'CANCELLED' ? '#647182' : e.points < 0 ? RED : '#0A2550',
        statusLabel: tone.label, sbg: tone.bg, scolor: tone.color, reason: e.reason || reasonWords(e.reason_key), by: e.kind === 'ADJUSTMENT' && e.created_by ? e.created_by.name : ''};
    }),
    waEntEmpty: !s.waEntries.length,
    waEntRetry: s.loadFailed.waEntries ? () => loadEntries(h, 1) : undefined,
    waEntEmptyText: s.waEntLoading ? 'Loading…' : s.loadFailed.waEntries ? LOAD_FAILED : s.waEntAccount || s.waEntKind || s.waEntStatus || s.waEntFrom || s.waEntTo ? 'No entries with these filters' : 'No wallet entries yet',
    waEntCountText: counted(s.waEntCount, 'entry', 'entries'),
    waEntFiltered: !!(s.waEntAccount || s.waEntKind || s.waEntStatus || s.waEntFrom || s.waEntTo),
    clearEntFilters: () => h.setState({waEntAccount: null, waEntKind: '', waEntStatus: '', waEntFrom: '', waEntTo: ''}, () => loadEntries(h, 1)),
    // "Only Ravi's wallet ×": set from the account panel's See all.
    waEntAccount: s.waEntAccount ? {label: 'Wallet: ' + s.waEntAccount.name, clear: () => h.setState({waEntAccount: null}, () => loadEntries(h, 1))} : null,
    waEntPager: pager(s.waEntPage, s.waEntPages, (p) => loadEntries(h, p)),
    exportEntries: () => exportWallet(h, 'entries'), exportingEntries: s.exporting === 'wallet-entries',
  };
}

/** The page's renderVals() values (screens/CitizensWallet.tsx). */
export function walletView(h: ConsoleHost) {
  const s = h.state;
  const villages = villageOptions(h);
  const open = tabs(h);
  return {
    ...referralsAndEntries(h),
    ...treeView(h),
    // The page's sections with their numbers; a tab opens its section.
    waCards: open.map((t) => ({
      label: TAB_LABEL[t],
      count: t === 'referrals' ? Object.values(s.waRefCounts).reduce<number>((a, n) => a + (n || 0), 0) || undefined : s.waSum.entries,
      on: s.waTab === t,
      go: () => h.setState({waTab: t, waOpen: null}, () => loadTab(h, t))})),
    waQ: s.waQ,
    onWaQ: (e: FieldChange) => {
      h.setState({waQ: e.target.value});
      h.later('waAccounts', () => loadAccounts(h, 1), 300);
    },
    waStatus: s.waStatus, waStatusOpts: STATUS_OPTS,
    onWaStatus: (e: FieldChange) => h.setState({waStatus: e.target.value}, () => loadAccounts(h, 1)),
    waShowVillage: villages.length > 0, waVillage: s.waVillage, waVillageOpts: [{id: '', label: 'All villages'}, ...villages],
    onWaVillage: (e: FieldChange) => h.setState({waVillage: e.target.value}, () => loadAccounts(h, 1)),
    waPilotNote: s.waPilot.length ? 'Pilot: ' + s.waPilot.length + (s.waPilot.length === 1 ? ' mandal' : ' mandals') : '',
    openFind: () => openDialog(h, 'find'),
    waRows: s.waAccounts.map((a) => {
      const tone = accountTone(a.status);
      return {rowKey: a.id, name: a.name, village: a.village?.name || '—', mobile: a.status === 'deleted' ? '—' : a.mobile_missing ? '' : maskLast4(a.mobile_last4), noNumber: a.status !== 'deleted' && a.mobile_missing,
        email: a.email_hint || '—', points: a.status === 'deleted' ? '—' : a.confirmed_points.toLocaleString('en-IN'),
        ...referredOf(a, s.waRefIndex), joined: day(h, a.created_at),
        // The Citizens page (20 Dec 2026): who brings people in, who keeps using the app, and how they are reached.
        subscribed: a.status !== 'deleted' && !!a.is_subscribed, worth: a.status === 'deleted' ? '' : pointsWorth(a.confirmed_points, s.settings.wallet.perRupee),
        emailUnconfirmed: a.status !== 'deleted' && !a.email_verified,
        daysActive: a.active_days_total != null ? a.active_days_total.toLocaleString('en-IN') : '—',
        lastSeen: a.status === 'deleted' ? '—' : h.fmtLast(a.last_active_at),
        statusLabel: tone.label, sbg: tone.bg, scolor: tone.color, on: !!s.waOpen && s.waOpen.id === a.id, open: () => openAccount(h, a)};
    }),
    waEmpty: !s.waAccounts.length,
    waEmptyText: s.waLoading ? 'Loading…' : tooPersonalToSearch(s.waQ) ? PERSONAL_SEARCH_TEXT : s.loadFailed.waAccounts ? LOAD_FAILED : s.waQ.trim() ? 'No accounts match “' + s.waQ.trim() + '”' : s.waStatus || s.waVillage ? 'No accounts with these filters' : 'No wallet accounts yet',
    waRetry: s.loadFailed.waAccounts ? () => loadAccounts(h, 1) : undefined,
    waEmptyHint: s.waLoading ? '' : tooPersonalToSearch(s.waQ) ? PERSONAL_SEARCH_HINT : s.loadFailed.waAccounts || s.waQ.trim() ? '' : 'Citizens appear here once they open a wallet.',
    waCountText: counted(s.waCount, 'account', 'accounts'),
    waFiltered: !!(s.waQ.trim() || s.waStatus || s.waVillage),
    clearWaFilters: () => h.setState({waQ: '', waStatus: '', waVillage: ''}, () => loadAccounts(h, 1)),
    waPager: pager(s.waPage, s.waPages, (p) => loadAccounts(h, p)),
  };
}

/** The account panel's renderVals() values (panels/CitizenAccountPanel.tsx). The same keys whether it is open or not. */
export function walletPanelView(h: ConsoleHost) {
  const s = h.state, a = s.waOpen;
  // The panel's actions by purpose (2026-12-12): points, help after a call-back, and access (block, delete).
  const act = (label: string, kind: WalletDialogKind, look: ActLook) => ({label, look,
    go: () => {
      if (a) openDialog(h, kind, {account: a});
    }});
  const allowed = new Set(a ? a.allowed_actions || [] : []);
  const pointsActs = allowed.has('adjust') && h.can('wallet.adjust_points') ? [act('Adjust points', 'adjust', 'primary')] : [];
  // Subscribed or normal (29 Dec 2026): for whoever may block the account.
  const canSubscribe = !!a && !a.official && a.status !== 'deleted' && (allowed.has('block') || allowed.has('unblock'));
  const helpActs = [
    ...(canSubscribe ? [a.is_subscribed ? act('Stop subscription', 'unsubscribe', 'secondary') : act('Make subscriber', 'subscribe', 'secondary')] : []),
    ...(allowed.has('set_email') ? [act('Set new email', 'email', 'secondary')] : []),
    ...(allowed.has('release_mobile') ? [act('Remove mobile number', 'mobile', 'secondary')] : []),
  ];
  const accessActs = [
    ...(allowed.has('unblock') ? [act('Unblock', 'unblock', 'go')] : []),
    ...(allowed.has('block') ? [act('Block account', 'block', 'danger')] : []),
    ...(allowed.has('delete') ? [act('Delete account', 'delete', 'danger')] : []),
  ];
  const bal = s.waBalance;
  const tone = accountTone(a ? a.status : 'active');
  return {
    waShow: !!a,
    closeWa: () => h.setState({waOpen: null, waDlg: null}),
    wa: orEmpty(a ? {name: a.name, statusLabel: tone.label, sbg: tone.bg, scolor: tone.color, deleted: a.status === 'deleted',
      // An official's wallet (official wallet): their roles instead of a village; no account dates.
      official: !!a.official, roles: a.official ? roleWords(a.official.roles) : '',
      confirmed: String(bal ? bal.confirmed_points : a.confirmed_points), worth: pointsWorth(bal ? bal.confirmed_points : a.confirmed_points, s.settings.wallet.perRupee),
      subscribed: !!a.is_subscribed,
      village: a.village?.name || '—', contact: contactLine(a.email_hint, a.mobile_last4, a.mobile_missing),
      mobile: a.status === 'deleted' ? '—' : a.mobile_missing ? 'No number: the citizen adds one at their next visit' : a.mobile || maskLast4(a.mobile_last4),
      mobileVerified: a.mobile_verified ? 'Confirmed' : 'Not confirmed', mobileOk: a.mobile_verified, email: a.email || a.email_hint || '—', emailVerified: a.email_verified ? 'Confirmed' : 'Not confirmed', emailOk: a.email_verified,
      code: a.referral_code, fullName: a.status === 'deleted' ? '—' : a.name, username: a.username || '', joined: h.fmt(a.created_at, true), lastActive: h.fmtLast(a.last_active_at),
      // BVTGC-218: all-time days the app was opened, in months and days; '—' until the server sends it (BVTGC-217).
      activeFor: a.active_days_total != null ? a.active_days_total.toLocaleString('en-IN') : '—', deletedOn: a.deleted_at ? h.fmt(a.deleted_at, true) : ''} : null),
    waPointsActs: pointsActs, waHelpActs: helpActs, waAccessActs: accessActs,
    ...refsOfView(h, a),
    waCanHistory: h.can('wallet.view_wallets'),
    waHist: s.waHistory.map((e) => entryLine(h, e)),
    waHistEmpty: !s.waHistory.length,
    waHistText: s.waHistoryLoading ? 'Loading…' : s.waHistoryFailed ? 'Couldn’t load history.' : 'No points yet',
    waHistMore: s.waHistoryCount > s.waHistory.length ? 'Latest ' + s.waHistory.length + ' of ' + s.waHistoryCount + '.' : '',
    // Opens Wallet entries filtered to this wallet (account_id), not a list to search by hand.
    waHistAll: a && tabs(h).includes('entries') ? {label: 'See all in Wallet entries', go: () => h.goPage('wallet', {waTab: 'entries', waEntAccount: {id: a.id, name: a.name || 'this wallet'}, waEntKind: '', waEntStatus: '', waEntFrom: '', waEntTo: ''})} : null,
  };
}

/** The account panel's "Referred by" and "Referrals" (20 Dec 2026). Referral points are credited at once: a row shows
 * no status unless it was not confirmed. */
function refsOfView(h: ConsoleHost, a: CitizenAccountRow | null) {
  const r = a && h.state.waRefsOf?.id === a.id ? h.state.waRefsOf : null;
  const rows = r?.rows || [], code = a?.referral_code;
  const by = rows.find((x) => x.referee.referral_code === code)?.referrer || a?.referred_by || null;
  const mine = rows.filter((x) => x.referrer.referral_code === code);
  return {
    waShowRefs: !!a && !a.official && h.can('wallet.review_referrals'),
    waReferredBy: by ? by.name : r?.rows ? 'No code' : r ? '—' : 'Loading…', waReferredOfficial: !!by?.is_official,
    waRefsTitle: 'Referrals' + (r?.rows ? ' (' + mine.length + ')' : ''),
    waRefsList: mine.map((x) => ({rowKey: x.id, label: x.referee.name, sub: [x.referee.mobile_last4 ? maskLast4(x.referee.mobile_last4) : 'No number', 'Joined ' + day(h, x.pending_at)].join(' · '),
      points: x.status === 'REJECTED' ? 'Not counted' : '', color: '#3b4a5c'})),
    waRefsEmpty: !mine.length,
    waRefsText: !r ? 'Loading…' : r.failed ? 'Couldn’t load referrals.' : 'No one has joined with this code yet.',
    waRefsMore: r && r.count > rows.length ? 'Latest ' + rows.length + '.' : '',
    // Opens Referrals searched by this code (it matches either side), every status.
    waRefsAll: a && code && tabs(h).includes('referrals') ? {label: 'See all in Referrals', go: () => h.goPage('wallet', {waTab: 'referrals', waRefQ: code, waRefType: ''})} : null,
  };
}
/** One wallet history line, as the account panel and My wallet show it. */
function entryLine(h: ConsoleHost, e: WalletEntryRow) {
  const et = entryTone(e.status);
  const who = e.kind === 'ADJUSTMENT' && e.created_by ? ' · by ' + e.created_by.name : '';
  return {rowKey: e.id, label: entryKind(e.kind) + (e.kind === 'STAY_BONUS' && e.reason_key ? ' · ' + reasonWords(e.reason_key) : '') + who, sub: [et.label, h.fmt(e.created_at, false), e.reason || ''].filter(Boolean).join(' · '),
    points: signed(e.points), color: e.status === 'CANCELLED' ? '#647182' : e.points < 0 ? RED : GREEN};
}

// ---- My wallet (profile menu, official wallet): the signed-in Super Admin's own code, invite link and points ----

interface RewardConfig { welcome_bonus_points?: number; official_post_points?: number; points_per_rupee?: number }

function openMyWallet(h: ConsoleHost) {
  // Backend plan #23: confirmed in the console, the wallet waits for the Android app: the panel only says so.
  const waits = !h.state.me?.wallet;
  h.setState({menuOpen: false, myWa: {loading: !waits, balance: null, entries: [], friend: null, post: 50, perRupee: 10, refs: [], refsMsg: waits ? '' : 'Loading…'}});
  if (waits) return;
  const latest = h.ticket('myWa');
  const put = (x: Partial<NonNullable<State['myWa']>>) => latest() && h.setState((s) => (s.myWa ? {myWa: {...s.myWa, ...x}} : null));
  // My referrals (backend plan #20): none yet, or a server without the list (404): how to start. Nothing else fails.
  const none = 'No referrals yet. Share your invite link.';
  h.api.get<{results?: MyReferralRow[]}>('/wallet/referrals/')
    .then((d) => put({refs: d.results || [], refsMsg: d.results?.length ? '' : none}))
    .catch((e: unknown) => put({refsMsg: e instanceof ApiError && e.status === 404 ? none : 'Could not load the list.'}));
  h.api.get<RewardConfig>('/app-config/')
    .then((c) => put({friend: c.welcome_bonus_points ?? null, post: c.official_post_points ?? 50, perRupee: c.points_per_rupee || 10}))
    .catch(() => undefined); // only the reward words: the panel still works without them
  h.api.get<{results?: WalletEntryRow[]} & WalletSummary>('/wallet/')
    .then((d) => put({loading: false, entries: d.results || [], balance: {confirmed_points: d.confirmed_points}}))
    .catch((e: unknown) => {
      put({loading: false});
      h.fail(e);
    });
}

export function myWalletView(h: ConsoleHost) {
  const s = h.state, w = s.myWa, link = s.me?.wallet || null, bal = w?.balance;
  return {
    // Shown once the email is confirmed and while the wallet is on (Me.wallet), like the app's Wallet row; also while
    // it waits for the Android app (backend plan #23), to say so.
    hasMyWallet: !!link || !!s.me?.wallet_needs_app,
    menuMyWallet: () => openMyWallet(h),
    // Only Distributors earn for referrals (lead's rule, 29 Dec 2026); the console is for admins.
    dashInviteSub: 'New citizens get welcome points when they join with your code.',
    myWaShow: !!w && (!!link || !!s.me?.wallet_needs_app),
    myWaWaits: !link,
    myWaRefs: (w?.refs || []).map((r) => ({
      rowKey: r.id,
      label: r.friend || 'Deleted account',
      // A reason also comes with a confirmed referral that paid nothing (both accounts on one phone).
      sub: r.reason || (r.status === 'REJECTED' ? 'Not counted' : 'Confirmed ' + h.fmt(r.decided_at, false)),
      points: signed(r.points),
      color: r.status === 'REJECTED' || !r.points ? '#647182' : GREEN,
    })),
    myWaRefsMsg: w?.refsMsg || '',
    closeMyWa: () => h.setState({myWa: null}),
    myWaCode: link?.referral_code || '',
    myWaUrl: link?.invite_url || '',
    myWaCopyCode: () => link && h.copy(link.referral_code, 'Select the code and copy it'),
    myWaCopyUrl: () => link && h.copy(link.invite_url, 'Select the link and copy it'),
    myWaReward: w?.friend != null ? 'You get ' + w.post + ' points for each of your posts that goes live. A citizen who joins with your code gets ' + w.friend + '.'
      : 'You get points for each of your posts that goes live.',
    myWaConfirmed: bal ? String(bal.confirmed_points) : '—', myWaWorth: bal ? pointsWorth(bal.confirmed_points, w?.perRupee) : '',
    myWaHist: (w?.entries || []).map((e) => entryLine(h, e)),
    myWaHistEmpty: !w?.entries.length,
    myWaHistText: w?.loading ? 'Loading…' : 'No points yet',
  };
}
