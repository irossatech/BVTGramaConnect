// Audit log page (sidebar "Audit log"), its CSV export, and how one audit entry is shown, which the Dashboard's
// "Recent activity" uses too. Moved out of Console.tsx unchanged (audit WEB-ARCH-001).
// Calls GET /audit/ and GET /audit/export/ (.claude/api.md).
import type { AuditEntry, Paged } from "../types";
import { isoDay } from "../auditDates";
import { markLoad, LOAD_FAILED, pageCount, pager, PAGE_SIZE, RK, ROLE, type CatalogKind, type FieldChange } from "../model";
import type { ConsoleHost } from "./host";
import { exportReport } from "./reports";
import { catalogName } from "./services";
import { ago } from "./notifications";

// What each audit action key says, as a phrase after the person's name ("Ravi Kumar published a post").
// Every key the server records (BackEnd apps/**, record(...)); an unknown key falls back to its own words.
const ACT: Readonly<Record<string, string>> = {'post.created':'wrote a post','post.updated':'edited a post','post.deleted':'deleted a draft post','post.submitted':'sent a post for review','post.resubmitted':'sent a post again after fixing it','post.published':'published a post','post.auto_published':'published a post','post.recheck':'sent a post for recheck','post.rechecked':'sent a post for recheck','post.discarded':'discarded a post','post.unpublished':'took down a post','post.blocked':'closed a citizen’s post by blocking the phone','post.reversed':'changed a review decision','post.overridden':'changed a review decision','post.escalated':'escalated a post (waited past the time limit)','post.urgent_set':'marked a post urgent','post.urgent_cleared':'removed the urgent mark from a post','user.created':'added a user','user.updated':'edited a user’s details','user.username_changed':'changed a user’s username','user.blocked':'blocked a user','user.unblocked':'unblocked a user','user.reassigned':'moved a user to another area','user.assignment_added':'gave a user a role','user.assignment_removed':'removed a role from a user','user.assignment_changed':'changed the area of a user’s role','user.password_reset':'reset a user’s password','user.password_set':'set a temporary password','user.password_changed':'changed their password','user.unlocked':'unlocked a user','user.super_admin_created':'added a Super Admin','user.super_admin_role_added':'gave the Super Admin role','user.super_admin_role_removed':'removed the Super Admin role','group.permissions_changed':'changed a role’s permissions','auth.login':'signed in','auth.logout':'signed out','auth.login_failed':'failed to sign in (wrong password)','auth.login_refused':'was refused sign-in','auth.locked_out':'was locked out after failed sign-ins','auth.ip_locked_out':'was locked out (too many failed sign-ins from one network)','auth.password_change_failed':'entered a wrong current password','auth.password_change_locked':'was locked out of changing the password','auth.password_too_short':'chose a password that was too short','area.created':'added an area','area.updated':'edited an area','area.deactivated':'switched off an area','area.reactivated':'switched an area back on','area.imported':'imported villages from a CSV file','setting.changed':'changed a setting','setting.role_password_changed':'changed a default password','category.created':'added a post category','category.updated':'changed a post category','template.updated':'edited a notification text','service.created':'added a service','service.updated':'edited a service','service.shown':'showed a service on Home','service.hidden':'hid a service from Home','service.reordered':'changed the order of services','bill.created':'added a bill / recharge','bill.updated':'edited a bill / recharge','bill.shown':'showed a bill on Home','bill.hidden':'hid a bill from Home','bill.reordered':'changed the order of bills','service_request.created':'sent a service request','service_request.assigned':'assigned a service request','service_request.status_changed':'changed a service request’s status','service_request.cancelled':'cancelled their service request','ad.created':'added a sponsored banner','ad.updated':'edited a sponsored banner','ad.deleted':'deleted a sponsored banner','contact.created':'added an important number','contact.updated':'edited an important number','contact.removed':'removed an important number','contacts.imported':'imported important numbers','contact_type.created':'added a number type','contact_type.updated':'changed a number type','contact_type.deleted':'deleted a number type','contact.handled':'marked a contact message handled','contact.reopened':'marked a contact message as new','citizen.registered':'registered a citizen phone','citizen.blocked':'blocked a citizen’s phone','citizen.unblocked':'unblocked a citizen’s phone','citizen.block_ended':'ended a citizen’s block (its time was up)','citizen.posts_discarded':'discarded a citizen’s waiting posts','citizen.code_sent':'sent a wallet code by email','citizen.account_created':'created a citizen wallet account','citizen.password_reset':'reset a forgotten wallet password with an email code','citizen.password_changed':'changed their wallet password','citizen.email_changed':'changed their wallet account’s email','citizen.mobile_changed':'changed their wallet account’s mobile number','citizen.village_changed':'moved their wallet account to another village','citizen.account_deleted':'deleted a citizen wallet account','citizen.account_found':'looked up a citizen wallet account by number or email','citizen.account_viewed':'opened a citizen wallet account with its full email','citizen.email_set_by_admin':'set a new email for a citizen wallet account','citizen.mobile_released':'removed the mobile number from a citizen wallet account','citizen.account_blocked':'blocked a citizen wallet account','citizen.account_unblocked':'unblocked a citizen wallet account','citizen.subscribed':'made a citizen a subscriber','citizen.unsubscribed':'stopped a citizen’s subscription','referral.created':'started a referral (a friend signed up with a code)','referral.confirmed':'confirmed a referral','referral.rejected':'did not confirm a referral','wallet.adjusted':'corrected a citizen’s points','wallet.mismatch':'found a wallet whose balance differs from its history','report.exported':'exported a report','email.failed':'email not delivered','email.skipped':'email skipped','push.failed':'notification not delivered','user.code_sent':'sent an email confirmation code','user.contact_confirmed':'confirmed their email and mobile number','user.phone_recorded':'recorded the phone for their wallet','setting.group_permissions_changed':'changed a role’s permissions','setting.role_permissions_synced':'updated the roles’ permissions from the role list','category.deleted':'deleted a post category','service.deleted':'deleted a service','bill.deleted':'deleted a bill / recharge','wallet.stay_bonus':'paid a citizen stay-active bonus points','wallet.post_reward':'gave points for an approved post'};

// Which part of the app an action is about: the small tag in the Audit log's Action column.
const KIND: Readonly<Record<string, readonly [string, string, string]>> = {post: ['Post', '#e3f0fb', '#0D3B7A'], user: ['User', '#f1e6f7', '#8f4bb4'], group: ['User', '#f1e6f7', '#8f4bb4'],
  auth: ['Sign-in', '#eef2f6', '#3b4a5c'], area: ['Area', '#e4f4df', '#1d7a33'], setting: ['Setting', '#fff0dc', '#b35a0e'], category: ['Setting', '#fff0dc', '#b35a0e'], template: ['Setting', '#fff0dc', '#b35a0e'],
  service: ['Service', '#dff3f5', '#07818e'], bill: ['Bill', '#dff3f5', '#07818e'], product: ['Product', '#dff3f5', '#07818e'], service_request: ['Request', '#dff3f5', '#07818e'], ad: ['Banner', '#fde7e5', '#b3261e'],
  contact: ['Number', '#e4f4df', '#1d7a33'], contacts: ['Number', '#e4f4df', '#1d7a33'], contact_type: ['Number', '#e4f4df', '#1d7a33'], citizen: ['Citizen', '#fff0dc', '#b35a0e'],
  report: ['Report', '#eef2f6', '#3b4a5c'], email: ['System', '#eef2f6', '#647182'], push: ['System', '#eef2f6', '#647182']};

export function loadAudit(h: ConsoleHost, page: number) {
  const latest = h.ticket('audit');
  h.setState(markLoad('audit', false, {auditLoading: true}));
  // from / to only when chosen (empty values are not sent): with neither, the server lists every entry, however
  // old; with them, exactly those days (decision of 2026-11-20).
  // `count` is the entries of exactly that period (with the search and type): the screen shows only that number.
  h.api.get<Paged<AuditEntry>>('/audit/', {q: h.state.auditQ, type: h.state.auditType, from: h.state.auditFrom, to: h.state.auditTo, page, page_size: PAGE_SIZE})
    // Each entry's `data` (the changed fields, with emails and mobiles) is never shown, so it is not kept.
    .then((d) => latest() && h.setState({audit: d.results.map(({data, ...a}) => ({...a, summary: summaryOf(a.action, data, (k, list) => catalogName(h, k, list))})), auditCount: d.count, auditPage: page, auditPages: pageCount(d.count), auditLoading: false}))
    .catch((e: unknown) => {
      if (!latest()) return;
      h.setState(markLoad('audit', true, {auditLoading: false}));
      h.fail(e);
    });
}

function humanAction(k: string) {
  const p = String(k || '').split('.');
  return (p[1] || p[0]).replace(/_/g, ' ');
}

// "On what" for the actions that record no target_label, from the few fields of `data` that hold no personal
// data (settings, report names, import counts). Everything else in `data` is dropped on load (audit WEB-DP-001).
const SETTING: Readonly<Record<string, string>> = {review_escalation_hours: 'Review time limit', citizen_posts_per_day: 'Citizen posts per day', service_requests_per_day: 'Service requests per day', ads_banner_limit: 'Banners per village'};
const REPORT: Readonly<Record<string, string>> = {audit: 'Audit log', 'posts-by-area': 'Posts by area', 'review-time': 'How fast posts are reviewed', 'admin-activity': 'Admin activity', summary: 'Report summary'};
const REORDERED: Readonly<Record<string, CatalogKind>> = {'service.reordered': 'services', 'bill.reordered': 'bills', 'product.reordered': 'products'};
const inWords = (k: string) => k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
/** [name]: a service's, bill's or product's name from its key (the console's lists, logic/services.ts). */
function summaryOf(action: string, data: unknown, name: (key: string, list: CatalogKind) => string = inWords): string {
  const d = (data && typeof data === 'object' ? data : {}) as Record<string, unknown>;
  const num = (x: unknown) => (typeof x === 'number' ? x : Number(x) || 0);
  if (action === 'setting.changed') {
    const b = (d.before || {}) as Record<string, unknown>, a = (d.after || {}) as Record<string, unknown>;
    const out: string[] = [];
    for (const k of Object.keys(SETTING)) {
      // The two limits: 0 (or missing, before a setting existed) is "no limit".
      const shown = (x: unknown) => (k !== 'review_escalation_hours' && !num(x) ? 'no limit' : String(x));
      if (b[k] !== a[k] && !(b[k] === undefined && !num(a[k]))) out.push(SETTING[k] + ': ' + shown(b[k]) + ' → ' + shown(a[k]) + (k === 'review_escalation_hours' ? ' h' : ''));
    }
    const en = (x: unknown) => !!(x && typeof x === 'object' && (x as Record<string, unknown>).en);
    if (en(b.languages) !== en(a.languages)) out.push('English: ' + (en(a.languages) ? 'switched on' : 'switched off'));
    return out.join('; ') || 'Saved with no change';
  }
  if (action === 'report.exported') {
    const r = String(d.report || '');
    return r ? (REPORT[r] || r) + (d.days ? ' (' + num(d.days) + ' days)' : '') : '';
  }
  if (REORDERED[action] && Array.isArray(d.keys)) {
    return 'New order: ' + d.keys.map((k) => name(String(k), REORDERED[action])).join(', ');
  }
  // Roles: which one (a group key, never personal). Points: the signed number only, not the reason text.
  if (action.startsWith('user.assignment_') || action.startsWith('user.super_admin_role')) {
    const r = ROLE[RK[String(d.role || '')] || ''];
    return r ? r.label : '';
  }
  if (action === 'wallet.adjusted' || action === 'wallet.stay_bonus' || action === 'wallet.post_reward') return d.points === undefined ? '' : (num(d.points) > 0 ? '+' : '') + num(d.points).toLocaleString('en-IN') + ' points';
  if (action === 'contacts.imported') return num(d.created) + ' added, ' + num(d.updated) + ' updated, ' + num(d.skipped) + ' skipped';
  return '';
}

// "On what" for every kind of activity: the item's name (post title, person, service…), or a safe summary when the
// server records none, and nothing when the action is about the person themselves (signing in, own password).
const FAILED_SIGN_IN = new Set(['auth.login_failed', 'auth.login_refused', 'auth.locked_out', 'auth.ip_locked_out']);
function onWhat(a: AuditEntry) {
  // Failed or refused sign-ins: the username that was tried (the server masks one that is not an account).
  if (FAILED_SIGN_IN.has(a.action)) return a.target_label ? 'Username: ' + a.target_label : '';
  if (a.action === 'auth.login' || a.action === 'auth.logout') return a.via === 'console' ? 'on the web console' : a.via === 'app' ? 'on the mobile app' : a.via === 'citizen' ? 'on the wallet (app)' : '';
  if (a.action.startsWith('auth.') || a.action === 'user.password_changed') return '';
  if ((a.action === 'contact.handled' || a.action === 'contact.reopened') && a.target_label) return 'Contact message ' + a.target_label;
  if (a.action === 'report.exported' || a.action === 'setting.changed' || a.action === 'contacts.imported' || REORDERED[a.action]) return a.summary || summaryOf(a.action, a.data) || a.target_label || '';
  // Referrals: "inviter → friend" once the server records names (BACKEND-CHANGES.md, 3); an older entry holds only
  // an id fragment, which says nothing.
  if (a.action.startsWith('referral.')) return (a.target_label || '').includes('→') ? a.target_label || '' : '';
  // The item, then what changed on it ("Ravi Kumar · Village Admin", "Sita · +50 points").
  return [a.target_label, a.summary].filter(Boolean).join(' · ');
}

// Where it happened, with the level so it is clear what kind of place it is: "Kolakaluru village", "Guntur district",
// "Whole state"; empty when the action has no place (signing in, a setting).
function placeOf(area: AuditEntry['area']) {
  if (!area) return '';
  if (area.level === 'STATE') return 'Whole state';
  return area.name + ' ' + String(area.level).toLowerCase();
}

/** One audit entry as a row: the Audit log page, and the Dashboard's "Recent activity". */
export function auditRow(h: ConsoleHost, a: AuditEntry) {
  const rk = RK[a.actor?.role ?? ''] || (a.actor && a.actor.role === 'SYSTEM' ? 'system' : 'super');
  // No account behind the entry: the server still sends an actor, {id: null, name: "System", role: "SYSTEM"}, so
  // who it really was comes from `via` and the action. A citizen's phone (posts, service requests, registering,
  // cancelling: via "citizen"); someone not signed in (a failed sign-in); else the server itself (escalations,
  // failed emails and pushes), shown as System.
  const anon = !a.actor || !a.actor.id;
  const citizen = anon && a.via === 'citizen';
  const stranger = anon && !citizen && FAILED_SIGN_IN.has(a.action);
  const name = citizen ? 'A citizen' : stranger ? 'Someone' : (a.actor && a.actor.name) || 'System';
  const prefix = String(a.action || '').split('.')[0];
  const kind = a.action === 'contact.handled' || a.action === 'contact.reopened' ? (['Message', '#e3f0fb', '#0D3B7A'] as const) : KIND[prefix] || (['System', '#eef2f6', '#647182'] as const);
  // The server's words first (BVTGC-117); the console's own list stays for an older server.
  const action = a.action_label || ACT[a.action] || humanAction(a.action);
  return {time: h.fmt(a.at, false), ago: ago(h, a.at), at: h.fmt(a.at, true), user: name, role: citizen ? 'Citizen (app)' : stranger ? 'Not signed in' : rk === 'system' ? 'Automatic' : ROLE[rk].label, action, actionCap: action.charAt(0).toUpperCase() + action.slice(1), kind: kind[0], kbg: kind[1], kcolor: kind[2], target: onWhat(a), area: placeOf(a.area), detail: [onWhat(a), placeOf(a.area)].filter(Boolean).join(' · '), bg: citizen ? '#b35a0e' : ROLE[rk].bg, initial: (name[0] || '').toUpperCase(), rbg: citizen ? '#fff0dc' : ROLE[rk].tbg, rcolor: citizen ? '#b35a0e' : ROLE[rk].tc};
}

// The Audit log's "Export CSV" (the page's filters); elsewhere the posts-by-area report.
function exportCsv(h: ConsoleHost) {
  const s = h.state;
  const stamp = new Date().toISOString().slice(0, 10);
  if (s.page !== 'audit') return exportReport(h, 'posts-by-area');
  if (s.exporting) return;
  h.setState({exporting: 'audit'});
  // The same period as the list. Over 50,000 entries the server answers "Choose a shorter date range" (shown by fail()).
  h.api.download('/audit/export/', {q: s.auditQ, type: s.auditType, from: s.auditFrom, to: s.auditTo, format: 'csv'}, 'grama-audit-' + stamp + '.csv').then(() => h.toast('Audit log exported')).catch((e: unknown) => h.fail(e)).finally(() => h.setState({exporting: null}));
}

/** The page's renderVals() values (screens/Audit.tsx). */
export function auditView(h: ConsoleHost) {
  const s = h.state;
  const auditRows = s.audit.map((a) => ({...auditRow(h, a), open: () => h.setState({auditOpen: a})}));
  return {
    exportCsv: () => exportCsv(h),
    auditQ: s.auditQ,
    // Same tabs as the app's Audit screen.
    // The same types as the app's Audit screen, as one dropdown.
    auditType: s.auditType,
    auditTypes: [['', 'All activity'], ['posts', 'Posts'], ['users', 'Users'], ['areas', 'Areas'], ['logins', 'Sign-ins'], ['settings', 'Settings'], ['wallet', 'Wallet'], ['citizens', 'Citizens'], ['services', 'Services'], ['system', 'System']].map(([id, label]) => ({id, label})),
    onAuditType: (e: FieldChange) => h.setState({auditType: e.target.value}, () => loadAudit(h, 1)),
    // From / To (contract section 8, lead's decision of 2026-11-19): any past days, however old, up to today; To
    // never before From (a month: From the 1st To its last day). Both cleared: the server's default period.
    auditFrom: s.auditFrom, auditTo: s.auditTo, auditToday: isoDay(0),
    onAuditFrom: (e: FieldChange) => h.setState({auditFrom: e.target.value}, () => loadAudit(h, 1)),
    onAuditTo: (e: FieldChange) => h.setState({auditTo: e.target.value}, () => loadAudit(h, 1)),
    // The third column's header names the item when one type is chosen; All activity mixes kinds, so "On what".
    onAuditQ: (e: FieldChange) => {
      h.setState({auditQ: e.target.value});
      h.later('audit', () => loadAudit(h, 1), 300);
    },
    auditRows, auditCount: s.auditCount, auditEmpty: !auditRows.length,
    // The details panel: every field in full (the table cuts long text short).
    aeShow: !!s.auditOpen, closeAE: () => h.setState({auditOpen: null}), ae: s.auditOpen ? auditRow(h, s.auditOpen) : null,
    // Only the number: the default period's entries, or the chosen From / To's (with the search and type).
    auditInfo: s.auditCount === 1 ? '1 entry' : s.auditCount + ' entries',
    auditEmptyText: s.auditLoading ? 'Loading…' : s.loadFailed.audit ? LOAD_FAILED : s.auditQ.trim() ? 'No entries match “' + s.auditQ.trim() + '”' : 'No entries in this period',
    auditEmptyHint: s.auditLoading || s.loadFailed.audit ? '' : s.auditQ.trim() ? 'Try another search or type.' : s.auditFrom || s.auditTo ? 'Nothing was recorded on these days.' : 'Nothing has been recorded yet.', auditPager: pager(s.auditPage, s.auditPages, (p) => loadAudit(h, p)), canExportAudit: h.can('audit.export_audit_log'),
  };
}
