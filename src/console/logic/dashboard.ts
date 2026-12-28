// Dashboard (sidebar "Dashboard"): the five cards (each opens Posts or Users with a filter), posts per day, posts
// waiting for review by district (with a search box) and recent activity (audit WEB-ARCH-001 moved it here).
// Calls GET /admin/dashboard/ (.claude/api.md).
import type { Dashboard, Paged, ReportWallet, User } from "../types";
import { markLoad, type FieldChange, type State } from "../model";
import type { ConsoleHost } from "./host";
import { auditRow } from "./audit";
import { loadPosts } from "./posts";
import { loadUsers } from "./users";
import { loadRequests } from "./requests";
import { loadContacts } from "./messages";

type AttnKey = keyof State['dashAttn'];

export function loadDash(h: ConsoleHost) {
  // A failed load shows "Could not load" with Retry instead of "Loading…" for ever (lead's decision of 2026-12-12, #7).
  h.setState(markLoad('dash', false, {}));
  h.api.get<Dashboard>('/admin/dashboard/').then((dash) => h.setState(markLoad('dash', false, {dash, pendingCount: dash.kpis.pending}))).catch((e: unknown) => {
    h.setState(markLoad('dash', true, {}));
    h.fail(e);
  });
  // The dashboard's own user counts include Super Admins, whom the Users list never shows; its `counts` match the list.
  h.api.get<Paged<User> & {counts?: {active: number; blocked: number}}>('/users/', {page_size: 1})
    .then((d) => d.counts && h.setState({dashPeople: {active: d.counts.active, blocked: d.counts.blocked}})).catch(() => { /* cards fall back to the dashboard's numbers */ });
  // Needs attention: each list's own count (one row asked), only for the lists this user may open. A list the
  // server refuses (the wallet switched off) simply leaves its item out.
  loadAttn(h);
  // Citizens this week: the Reports wallet numbers for 7 days (BVTGC-243); refused or missing, the box stays hidden.
  if (h.navOk('reports')) loadWalletReport(h, 7);
}

/** Reports' wallet numbers for a period (Dashboard: 7 days; Settings: 30 days, beside the rewards). */
export function loadWalletReport(h: ConsoleHost, days: 7 | 30) {
  h.api.get<ReportWallet>('/admin/reports/wallet/', {days}).then((d) => d?.accounts && d.referrals && h.setState((s) => ({walletRep: {...s.walletRep, [days]: d}}))).catch(() => { /* hidden */ });
}

/** Points given in a wallet report, every kind together. */
export const pointsGiven = (r: ReportWallet) => Object.values(r.points_given || {}).reduce((n, x) => n + (x || 0), 0);

/** Needs attention, and the sidebar's Services and Contact messages badges: each list's own count (one row asked),
 *  only for the lists this user may open. A list the server refuses (the wallet switched off) leaves its item out.
 *  Called at sign-in and with the Dashboard. */
export function loadAttn(h: ConsoleHost) {
  const attn = (key: AttnKey, ok: boolean, path: string, q: Record<string, string>, more?: (d: Paged<unknown> & {status_counts?: Record<string, number>}) => Partial<State['dashAttn']>) => {
    if (ok) h.api.get<Paged<unknown> & {status_counts?: Record<string, number>}>(path, {...q, page_size: 1}).then((d) => h.setState((s) => ({dashAttn: {...s.dashAttn, [key]: d.count, ...(more ? more(d) : {})}}))).catch(() => { /* item stays hidden */ });
  };
  attn('requests', h.navOk('requests'), '/service-requests/', {status: 'NEW', contact: '0'},
    (d) => d.status_counts ? {inProgress: (d.status_counts.APPROVED || 0) + (d.status_counts.IN_PROGRESS || 0)} : {});
  attn('messages', h.navOk('contact'), '/admin/contact-messages/', {status: 'new'});
  attn('officials', h.can('wallet.view_wallets'), '/admin/official-wallets/', {contact_details: 'not_confirmed'});
}

/** The page's renderVals() values (screens/Dashboard.tsx). */
export function dashboardView(h: ConsoleHost) {
  const s = h.state;
  const D = s.dash;
  // Never loaded and the last try failed: "Could not load" with Retry, not "Loading…" (#7).
  const failed = !D && !!s.loadFailed.dash;
  const waiting = failed ? 'Could not load.' : 'Loading…';
  const dayLabel = (iso: string) => {
    const d = new Date(iso + 'T00:00:00');
    return d.getDate() + ' ' + d.toLocaleString('en-GB', {month: 'short'});
  };
  const todayLabel = new Intl.DateTimeFormat('en-GB', {day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata'}).format(new Date());
  const limitH = D?.escalation_hours ?? 24;
  const pendingSub = () => {
    if (!D) return '';
    if (!D.kpis.pending) return 'Nothing waiting';
    // How many are escalated is the first line of Needs attention.
    return 'Oldest ' + Math.round(D.kpis.oldest_pending_hours || 0) + ' h';
  };
  // Officials cards use the Users list's own counts (s.dashPeople): the list never shows Super Admins.
  const P = s.dashPeople;
  const people = (n: 'active' | 'blocked', fallback: number | undefined) => P ? P[n] : D ? (fallback ?? 0) : '…';
  // Open Users with only this status, so the list shows exactly what the card counted.
  const openUsers = (status: string) => () => { h.setState({page: 'users', uf: {role: '', district: '', q: '', status}}, () => loadUsers(h, 1)); };
  // Colour only where it says something: posts waiting are orange, everything else is navy.
  const kpis = [
    {label: 'All posts', value: D ? D.kpis.total_posts : '…', sub: 'Every status', color: '#0A2550', go: () => { h.setState({page: 'posts', statusTab: 'All'}, () => loadPosts(h, 1)); }},
    {label: 'Pending', value: D ? D.kpis.pending : '…', sub: pendingSub(), color: D?.kpis.pending ? '#b35a0e' : '#0A2550', go: () => { h.setState({page: 'posts', statusTab: 'Pending'}, () => loadPosts(h, 1)); }},
    {label: 'Published today', value: D ? D.kpis.published_today : '…', sub: todayLabel, color: '#0A2550', go: () => { h.setState({page: 'posts', statusTab: 'Published'}, () => loadPosts(h, 1)); }},
    {label: 'Active officials', value: people('active', D?.kpis.active_users), sub: 'Can sign in', color: '#0A2550', go: openUsers('active')},
    {label: 'Blocked officials', value: people('blocked', D?.kpis.blocked_users), sub: 'Cannot sign in', color: '#0A2550', go: openUsers('blocked')},
  ].map((k) => ({...k, value: typeof k.value === 'number' ? k.value.toLocaleString('en-IN') : k.value})).map((k) => ({...k, aria: k.label + ': ' + k.value + '. ' + k.sub + '. Open the list.'}));
  const ppd = D ? D.posts_per_day : [];
  const max = Math.max(1, ...ppd.map((c) => Math.max(c.submitted, c.published)));
  const chart = ppd.map((c) => ({h1: Math.round(c.submitted / max * 100) + '%', h2: Math.round(c.published / max * 100) + '%', day: dayLabel(c.date), tip: dayLabel(c.date) + ': ' + c.submitted + ' sent in, ' + c.published + ' published'}));
  const sum = (k: 'submitted' | 'published') => ppd.reduce((n, c) => n + c[k], 0);
  // Every district, most waiting first; the search box filters by English or Telugu name.
  const dq = s.distQ.trim().toLowerCase();
  const pendingByDistrict = (D ? D.pending_by_district : []).filter((r) => !dq || r.district.name.toLowerCase().includes(dq) || (r.name_te || '').includes(s.distQ.trim())).sort((a, b) => b.pending - a.pending).map((r) => {
    const hrs = r.pending && r.oldest_pending_hours !== null ? Math.round(r.oldest_pending_hours) : null;
    return {name: r.district.name, te: r.name_te || '', count: r.pending, oldest: hrs === null ? '—' : hrs + ' h', overdue: hrs !== null && hrs >= limitH,
      go: () => { h.setState({page: 'posts', statusTab: 'Pending', pf: {...s.pf, district: String(r.district.id)}}, () => loadPosts(h, 1)); }};
  });
  // "2 h ago" reads faster than a timestamp; the exact time is in the tooltip.
  // Needs attention: each opens its list already filtered to what it counted.
  const A = s.dashAttn;
  const attnItems: {key: AttnKey; label: string; sub: string; go: () => void}[] = [
    {key: 'escalated', label: 'Escalated posts', sub: 'Waiting past the ' + limitH + ' h review limit', go: () => { h.setState({page: 'posts', statusTab: 'Escalated'}, () => loadPosts(h, 1)); }},
    {key: 'requests', label: 'New service requests', sub: 'Waiting for an official', go: () => h.setState({page: 'requests', svcView: 'requests', reqFilter: 'NEW'}, () => loadRequests(h, 1))},
    {key: 'inProgress', label: 'Requests not finished', sub: 'Approved or in progress, not completed', go: () => h.setState({page: 'requests', svcView: 'requests', reqFilter: 'IN_PROGRESS'}, () => loadRequests(h, 1))},
    {key: 'messages', label: 'Contact messages', sub: 'From the website, not handled yet', go: () => h.setState({page: 'contact', contactFilter: 'new'}, () => loadContacts(h, 1))},
    {key: 'officials', label: 'Officials with no wallet yet', sub: 'Email or mobile not confirmed, so no referral code', go: () => h.goPage('referrals', {waTree: {...h.state.waTree, show: 'none'}})},
  ];
  const attnN = (k: AttnKey) => k === 'escalated' ? D?.kpis.escalated : A[k];
  const attention = attnItems.filter((x) => attnN(x.key) !== undefined).map((x) => {
    const n = attnN(x.key) || 0;
    // The label reads the card's words in the order they are shown, so voice control finds it by them (WCAG 2.5.3).
    const value = n.toLocaleString('en-IN'), sub = n > 0 ? x.sub : 'All clear';
    return {...x, value, sub, on: n > 0, aria: value + ' ' + x.label + '. ' + sub + '. Open the list.'};
  });
  // Coverage: numbers the dashboard call already carries.
  const num = (n: number | undefined) => n === undefined ? '—' : n.toLocaleString('en-IN');
  const coverage = D ? [
    {label: 'Districts', value: num(D.geo.districts)},
    {label: 'Mandals', value: num(D.geo.mandals)},
    {label: 'Live villages', value: num(D.kpis.live_villages)},
    {label: 'Switched-off villages', value: num(D.kpis.inactive_villages)},
    {label: 'Active admins', value: num(D.kpis.active_admins), note: 'District, Mandal and Village'},
  ] : [];
  // Citizens this week (Reports' wallet numbers, 7 days): growth at a glance; opens Reports.
  const W = s.walletRep[7];
  const citizenWeek = W ? [
    {label: 'New wallets', value: num(W.accounts.new)},
    {label: 'Referrals confirmed', value: num(W.referrals.confirmed), note: num(W.referrals.by_officials) + ' by officials'},
    {label: 'Points given', value: num(pointsGiven(W))},
    {label: 'All wallets', value: num(W.accounts.total)},
  ] : [];
  const recent = (D ? D.recent_activity : []).map((a) => ({...auditRow(h, a), where: a.area ? a.area.name : ''}));
  return {
    dashFailed: failed, dashRetry: () => loadDash(h),
    kpis, chart, chartEmpty: !!D && !ppd.some((c) => c.submitted || c.published), chartLoading: !D, chartWaiting: waiting,
    chartSent: D ? sum('submitted') : undefined, chartPublished: D ? sum('published') : undefined, chartMax: max,
    pendingByDistrict, distQ: s.distQ, onDistQ: (e: FieldChange) => h.setState({distQ: e.target.value}), limitH,
    distEmptyText: !D ? waiting : s.distQ.trim() ? 'No district matches “' + s.distQ.trim() + '”.' : 'Nothing waiting for review.',
    attention, coverage, citizenWeek, openReports: () => h.goPage('reports'), coverageWaiting: D ? '' : waiting,
    recent, recentEmptyText: !D ? waiting : recent.length ? '' : 'No activity yet.', noDistricts: !s.geo.length,
  };
}
