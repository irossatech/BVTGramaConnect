// Citizens & wallet, "Referral tree" tab (owner, 16 Dec 2026): every official by rank, one section per role from the
// Super Admins down to the Panchayat Members, each a numbered list with wallet points; picking one shows their own
// referrals, as the app's "My referrals" shows them to the official.
// Calls (BackEnd docs/api-contract.md, sections 4 and 21), all existing:
//   GET /users/?role={SUPER_ADMIN|DISTRICT_ADMIN|…}&contact=0&page_size=100  (every page, one list per role)
//   GET /admin/official-wallets/?page_size=100  (every page: points and the referral code by user id)
//   GET /admin/referrals/?q={code}&referrer_type=official&page_size=100  (the picked official's referrals)
import type { Paged, ReferralRow, User, OfficialWalletRow } from "../types";
import { RK, ROLE, sessionEnded, type AdminUser, type FieldChange } from "../model";
import { pointsWorth } from "../offer";
import { codeWaiting, referralTone } from "../walletText";
import { maskLast4 } from "../mask";
import type { ConsoleHost } from "./host";
import { adaptUser } from "./users";
import { ApiError } from "../api";
import { officialAsAccount, openAccount } from "./wallet";

/** One role's officials once loaded, or how the load went. */
type RoleLoad = AdminUser[] | 'loading' | 'failed';

/** The sections, highest rank first (API role key, heading). */
export const TIERS: readonly (readonly [string, string])[] = [
  ['SUPER_ADMIN', 'Super Admins'], ['DISTRICT_ADMIN', 'District Admins'], ['MANDAL_ADMIN', 'Mandal Admins'],
  ['VILLAGE_ADMIN', 'Village Admins'], ['PANCHAYAT_MEMBER', 'Panchayat Members'], ['DISTRIBUTOR', 'Distributors'],
];

export interface TreeState {
  /** Each role's officials by API role key. */
  lists: Record<string, RoleLoad>;
  /** Each official's wallet by user id (officials without a confirmed email have none yet). */
  wallets: Record<string, OfficialWalletRow>;
  walletsLoaded: boolean;
  /** Ranks showing every name ("Show all"), by API role key. */
  open: Record<string, boolean>;
  q: string;
  /** The list's order and which officials it shows (the Sort and Show filters). */
  sort: string;
  show: string;
  /** The filter menu is open. */
  menu: boolean;
  /** The rank whose officials branch out (API role key). */
  role: string;
  /** The picked official and their referrals (null: none yet; 'loading'; 'failed'). */
  sel: AdminUser | null;
  refs: ReferralRow[] | 'loading' | 'failed' | null;
}

export const TREE_INITIAL: TreeState = {lists: {}, wallets: {}, walletsLoaded: false, open: {}, q: '', sort: 'points', show: 'all', menu: false, role: 'SUPER_ADMIN', sel: null, refs: null};

const BIG = 100;
const CHIPS = 30;
const SORT_OPTS = [{id: 'points', label: 'Most points'}, {id: 'fewest', label: 'Fewest'}, {id: 'name', label: 'A–Z'}] as const;
// No phone: a wallet with no phone recorded (confirmed in the console or on an iPhone), so the same-phone rule cannot
// check their referrals; the filter the Officials' wallets tab had (20 Dec 2026).
const SHOW_OPTS = [{id: 'all', label: 'All'}, {id: 'wallet', label: 'With wallet'}, {id: 'none', label: 'No wallet'}, {id: 'nophone', label: 'Not on Android'}] as const;
// ponytail: whole lists page by page, at most 50 pages (5,000 officials per role); a server-side endpoint with
// counts is the upgrade if a role ever has more.
const MAX_PAGES = 50;

export async function all<T>(h: ConsoleHost, url: string, query: Record<string, string | number>): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const d = await h.api.get<Paged<T>>(url, {...query, page, page_size: BIG});
    out.push(...(d.results || []));
    if (!d.next || out.length >= (d.count || 0)) break;
  }
  return out;
}

const patch = (h: ConsoleHost, p: Partial<TreeState>, then?: () => void) => h.setState((s) => ({waTree: {...s.waTree, ...p}}), then);
const setList = (h: ConsoleHost, role: string, v: RoleLoad) => h.setState((s) => ({waTree: {...s.waTree, lists: {...s.waTree.lists, [role]: v}}}));

/** GET /users/ lists the people you manage, never yourself (BackEnd authz.manageable_users): the signed-in official
 *  is added to each rank they hold, so the Super Admin finds their own points and referrals in the tree too. */
function withMe(h: ConsoleHost, role: string, us: User[]): User[] {
  const me = h.state.me;
  if (!me || !(me.groups || []).some((g) => g.key === role) || us.some((u) => String(u.id) === String(me.id))) return us;
  return [...us, {id: me.id, username: me.username, name: me.name, name_te: me.name_te, is_active: true,
    role_assignments: [{id: '', role, area: null}]}];
}

function loadRole(h: ConsoleHost, role: string) {
  setList(h, role, 'loading');
  all<User>(h, '/users/', {role, contact: '0'})
    .then((us) => setList(h, role, withMe(h, role, us).map((u) => adaptUser(h, u)).sort((a, b) => a.name.localeCompare(b.name))))
    .catch((e: unknown) => {
      // 400: a role this server does not have yet (Distributors before the backend adds it): an empty rank, not an error.
      setList(h, role, e instanceof ApiError && e.status === 400 ? [] : 'failed');
      if (sessionEnded(e)) h.fail(e);
    });
}

/** The tab opens: every role's list and every official's wallet. */
export function loadTree(h: ConsoleHost) {
  for (const [role] of TIERS) loadRole(h, role);
  all<OfficialWalletRow>(h, '/admin/official-wallets/', {})
    .then((ws) => patch(h, {wallets: Object.fromEntries(ws.map((w) => [String(w.id), w])), walletsLoaded: true}))
    .catch((e: unknown) => {
      patch(h, {walletsLoaded: true});
      if (sessionEnded(e)) h.fail(e);
    });
}

/** Picking an official: their referrals, found by their referral code (the code is on one side of each row). */
function pick(h: ConsoleHost, u: AdminUser) {
  const w = h.state.waTree.wallets[u.id];
  // Details (20 Dec 2026): the full record, as the Admin Users panel; the list rows carry masked contacts only.
  if (!u.full) h.api.get<User>('/users/' + u.id + '/')
    .then((d) => h.setState((s) => (s.waTree.sel?.id === u.id ? {waTree: {...s.waTree, sel: {...adaptUser(h, d), role: u.role}}} : null)))
    .catch((e: unknown) => { if (sessionEnded(e)) h.fail(e); });
  const latest = h.ticket('waTreeRefs');
  if (!w || !w.referral_code) {
    patch(h, {sel: u, refs: []});
    return;
  }
  patch(h, {sel: u, refs: 'loading'});
  h.api.get<Paged<ReferralRow>>('/admin/referrals/', {q: w.referral_code, referrer_type: 'official', page_size: BIG})
    .then((d) => latest() && patch(h, {refs: (d.results || []).filter((r) => String(r.referrer?.id) === String(u.id))}))
    .catch((e: unknown) => {
      if (!latest()) return;
      patch(h, {refs: 'failed'});
      h.fail(e);
    });
}

/** The tab's renderVals() values (screens/CitizensWallet.tsx, ReferralTree). */
/** Super Admin's colours in the tree (19 Dec 2026): indigo, since ROLE gives Super and District Admin the same blue. */
const SUPER_LOOK = {bg: '#3F47B5', tbg: '#e7e8fa', tc: '#3a40a8'} as const;

/** An official's area from the district down: "Guntur", "Guntur › Tenali", "Guntur › Tenali › Kolakaluru". */
const areaPath = (u: {district?: string | null; mandal?: string | null; village?: string | null}) =>
  [u.district, u.mandal, u.village].filter(Boolean).join(' › ');

// One collator for the whole list: the same order as localeCompare, many times faster on thousands of names.
const NAMES = new Intl.Collator();

export function treeView(h: ConsoleHost) {
  // Called on every render of the console: other pages must not pay for sorting every official.
  const t = h.state.page === 'referrals' ? h.state.waTree : {...h.state.waTree, lists: {}};
  const q = t.q.trim().toLowerCase();
  const has = (u: AdminUser) => !!t.wallets[u.id];
  const match = (u: AdminUser) => (!q || u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q))
    && (t.show === 'all' || (t.show === 'nophone' ? has(u) && t.wallets[u.id].phone_recorded === false : (t.show === 'wallet') === has(u)));
  const hits = (role: string) => { const l = t.lists[role]; return Array.isArray(l) ? l.filter(match).length : 0; };
  // While searching, a picked rank without a match gives way to the first rank that has one.
  const picked = q && !hits(t.role) ? (TIERS.find(([r]) => hits(r) > 0) || [t.role])[0] : t.role;
  const tiers = TIERS.map(([role, label]) => {
    const key = RK[role] || 'system', look = key === 'super' ? SUPER_LOOK : ROLE[key] || ROLE.system;
    const load = t.lists[role];
    const people = Array.isArray(load) ? load : [];
    // Most or fewest points (officials without a wallet always last), or by name.
    const pts = (u: AdminUser) => t.wallets[u.id]?.confirmed_points ?? -1;
    const byName = (a: AdminUser, b: AdminUser) => NAMES.compare(a.name, b.name);
    // The signed-in Super Admin always first, marked "Me"; then the chosen order.
    const meId = String(h.state.me?.id ?? ''), isMe = (u: AdminUser) => String(u.id) === meId;
    const shown = people.filter(match).sort((a, b) => (+isMe(b) - +isMe(a)) || (t.sort === 'name' ? byName(a, b)
      : (+has(b) - +has(a)) || (t.sort === 'fewest' ? pts(a) - pts(b) : pts(b) - pts(a)) || byName(a, b)));
    const first = shown.some(isMe) ? 0 : 1;
    const cap = q || t.open[role] ? Infinity : CHIPS;
    return {
      key: role, label, dot: look.bg, tint: look.tbg, ink: look.tc,
      count: Array.isArray(load) ? String(shown.length) : load === 'failed' ? '—' : '…',
      dim: !!q && !shown.length,
      toggle: () => patch(h, {open: {...t.open, [role]: !t.open[role]}}),
      note: load === 'loading' || load === undefined ? 'Loading…' : load === 'failed' ? 'Couldn’t load'
        : !people.length ? 'None yet' : !shown.length ? 'No match' : '',
      retry: load === 'failed' ? () => loadRole(h, role) : undefined,
      // Ranks number the others; the pinned "Me" row has none, so it never reads as first place.
      rows: shown.slice(0, cap).map((u, i) => {
        const w = t.wallets[u.id];
        // The card shows the official's area from the district down (19 Dec 2026): District Admin the district, Mandal
        // Admin district › mandal, village roles district › mandal › village. The Super Admin has none.
        return {key: u.id, n: isMe(u) ? '' : String(i + first), name: u.name, initials: u.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => Array.from(w)[0]).join('').toUpperCase(), place: areaPath(u), path: areaPath(u),
          points: w ? w.confirmed_points.toLocaleString('en-IN') : '—', worth: w ? pointsWorth(w.confirmed_points, h.state.settings.wallet.perRupee) : '',
          me: isMe(u), on: t.sel?.id === u.id, pick: () => pick(h, u)};
      }),
      // The first 30 names, the rest behind "Show all".
      more: !q && !t.open[role] && shown.length > CHIPS ? 'Show all ' + shown.length : '',
      cap,
      on: picked === role,
      show: () => patch(h, {role}),
    };
  });

  // The picked official: their wallet and referrals.
  const sel = t.sel, w = sel ? t.wallets[sel.id] : undefined;
  const refs = Array.isArray(t.refs) ? t.refs : [];
  const place = sel ? areaPath(sel) : '';
  return {
    treeQ: t.q,
    onTreeQ: (e: FieldChange) => patch(h, {q: e.target.value}),
    treeSort: t.sort, treeSortOpts: SORT_OPTS, setTreeSort: (id: string) => patch(h, {sort: id}),
    treeShow: t.show, treeShowOpts: SHOW_OPTS, setTreeShow: (id: string) => patch(h, {show: id}),
    treeFiltered: t.sort !== 'points' || t.show !== 'all',
    treeMenu: t.menu, toggleTreeMenu: () => patch(h, {menu: !t.menu}), closeTreeMenu: () => patch(h, {menu: false}),
    clearTreeFilters: () => patch(h, {sort: 'points', show: 'all'}),
    treeTiers: tiers,
    treeRank: tiers.find((x) => x.key === picked) || tiers[0],
    // Everyone in the lists loaded so far, once (an official may hold two roles); a list that failed (Distributors, before
    // the backend has the role) is left out rather than holding the total back.
    treeTotal: TIERS.some(([r]) => t.lists[r] === undefined || t.lists[r] === 'loading') ? '…'
      : String(new Set(Object.values(t.lists).flatMap((x) => (Array.isArray(x) ? x.map((u) => u.id) : []))).size),
    treeSel: sel ? {
      name: sel.name, role: (ROLE[sel.role] || {label: sel.role}).label,
      // Details on top (20 Dec 2026), as the Admin Users panel; masked until GET /users/{id}/ answers.
      details: [
        {label: 'Username', value: sel.username || '—'},
        {label: 'Role', value: (ROLE[sel.role] || {label: sel.role}).label},
        {label: 'Area', value: place || 'Whole state'},
        {label: 'Mobile', value: sel.mobile || (sel.mobileLast4 ? maskLast4(sel.mobileLast4) : '—')},
        {label: 'Email', value: sel.email || sel.emailMasked || '—'},
        {label: 'Status', value: !sel.active ? 'Blocked' : sel.locked ? 'Locked out' : 'Active'},
        {label: 'Last login', value: sel.last || '—'},
        ...(sel.added ? [{label: 'Added', value: sel.added + (sel.addedBy ? ' · by ' + sel.addedBy : '')}] : []),
      ], dot: sel.role === 'super' ? SUPER_LOOK.bg : (ROLE[sel.role] || ROLE.system).bg, place,
      // Same layout with or without a wallet: 0 points, no code yet, and "No referrals yet" in the list's place.
      code: w?.referral_code || '', codeWaiting: t.walletsLoaded ? codeWaiting(w) : 'Loading…', confirmed: w ? w.confirmed_points.toLocaleString('en-IN') : '0', worth: pointsWorth(w?.confirmed_points ?? 0, h.state.settings.wallet.perRupee),
      openWallet: w ? () => patch(h, {sel: null}, () => openAccount(h, officialAsAccount(w))) : undefined,
      close: () => patch(h, {sel: null, refs: null}),
      refsText: t.refs === 'loading' ? 'Loading referrals…' : t.refs === 'failed' ? 'Couldn’t load referrals' : '',
      refCount: Array.isArray(t.refs) || (t.walletsLoaded && !w?.referral_code) ? String(refs.length) : '',
      refsEmpty: (Array.isArray(t.refs) && !refs.length) || (t.walletsLoaded && !w?.referral_code),
      refRows: refs.map((r) => {
        const tone = referralTone(r.status);
        return {rowKey: r.id, friend: r.referee?.name || 'Deleted account', last4: r.referee?.mobile_last4 ? maskLast4(r.referee.mobile_last4) : '',
          joined: h.fmt(r.pending_at, false).replace(/\s+\d{1,2}:\d{2}$/, ''), statusLabel: tone.label, sbg: tone.bg, scolor: tone.color};
      }),
    } : null,
  };
}
