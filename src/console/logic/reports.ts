// Reports page (sidebar "Reports"): the summary cards, posts by area, review time and admin activity, and their
// CSV exports. Moved out of Console.tsx unchanged (audit WEB-ARCH-001).
// Calls GET /admin/reports/... and their /export/ (.claude/api.md).
import type { Paged, ReportActivity, ReportDistrict, ReportReviewTime, ReportSummary } from "../types";
import { RK, ROLE, markLoad, type State } from "../model";
import type { ConsoleHost } from "./host";
import { loadMoreReports } from "./reportsMore";
import { openUserById } from "./users";

export function loadReports(h: ConsoleHost) {
  // Each report fills its own section as it arrives, so one that fails does not blank the other three; the first
  // failure shows the error toast once.
  // A section that failed shows "Could not load" and the page a Retry bar, instead of "Loading…" for ever (lead's
  // decision of 2026-12-12, #7).
  const latest = h.ticket('reports');
  let told = false;
  const fail = (key: string) => (e: unknown) => {
    if (!latest()) return;
    h.setState(markLoad('rep_' + key, true, {}));
    if (told) return;
    told = true;
    h.fail(e);
  };
  const put = (key: string, p: Partial<State['reports']>) => latest() && h.setState((s) => ({...markLoad('rep_' + key, false, {})(s), reports: {...s.reports, ...p}}));
  h.setState((s) => ({loadFailed: {...s.loadFailed, rep_summary: false, rep_byArea: false, rep_reviewTime: false, rep_activity: false}}));
  const days = {days: h.state.repDays};
  loadMoreReports(h);
  h.api.get<ReportSummary>('/admin/reports/summary/', days).then((summary) => put('summary', {summary})).catch(fail('summary'));
  h.api.get<ReportDistrict[]>('/admin/reports/posts-by-area/', days).then((byArea) => put('byArea', {byArea})).catch(fail('byArea'));
  h.api.get<ReportReviewTime[]>('/admin/reports/review-time/', days).then((reviewTime) => put('reviewTime', {reviewTime})).catch(fail('reviewTime'));
  h.api.get<Paged<ReportActivity>>('/admin/reports/admin-activity/', {...days, page_size: 20}).then((activity) => put('activity', {activity: activity.results})).catch(fail('activity'));
}

/** One report as CSV (also the Audit log's Export CSV on any other page). One export at a time. */
export function exportReport(h: ConsoleHost, name: string, extra: Record<string, string> = {}) {
  const stamp = new Date().toISOString().slice(0, 10);
  if (h.state.exporting) return;
  h.setState({exporting: name});
  h.api.download('/admin/reports/' + name + '/export/', {format: 'csv', days: h.state.repDays, ...extra}, 'grama-' + [name, ...Object.values(extra)].join('-') + '-' + stamp + '.csv').then(() => h.toast('Report exported')).catch((e: unknown) => h.fail(e)).finally(() => h.setState({exporting: null}));
}

/** The page's renderVals() values (screens/Reports.tsx). */
export function reportsView(h: ConsoleHost) {
  const s = h.state;
  const RP = s.reports;
  // A section never loaded whose last try failed (#7).
  const failed = (key: keyof State['reports']) => !RP[key] && !!s.loadFailed['rep_' + key];
  const waiting = (key: keyof State['reports']) => failed(key) ? 'Could not load.' : 'Loading…';
  // A district row opens Posts for that district (every status); mandal rows have no filter of their own, so stay plain.
  const byArea: {name: string; indent: string; weight: number; total: number; pub: number; pend: number; rej: number; go: (() => void) | null}[] = [];  // Busiest districts first (ties keep the server's A-Z order); each district's mandals stay under it.
  [...(RP.byArea || [])].sort((a, b) => b.total - a.total).forEach((d) => {
    byArea.push({name: d.district.name, indent: '0px', weight: 700, total: d.total, pub: d.published, pend: d.pending, rej: d.rejected,
      go: h.navOk('posts') ? () => h.goPage('posts', {statusTab: 'All', pf: {...h.state.pf, district: String(d.district.id)}}) : null});
    d.mandals.forEach((m) => byArea.push({name: m.mandal.name, indent: '20px', weight: 500, total: m.total, pub: m.published, pend: m.pending, rej: m.rejected, go: null}));
  });
  const SM = RP.summary;
  const days = SM ? SM.days : s.repDays;
  const repSummary = ([['Posts sent in', 'total', '#0A2550', 'Any status'], ['Published', 'published', '#1F8A3B', 'Now live'], ['Pending', 'pending', '#b35a0e', 'Not reviewed yet'], ['Rejected', 'rejected', '#647182', 'Discarded, taken down or blocked']] as const)
    .map(([label, k, color, sub]) => ({label, value: SM ? SM[k] : '…', color, sub}));
  const LV: Readonly<Partial<Record<string, readonly [string, string]>>> = {VILLAGE: ['Village Admins', '#1F8A3B'], MANDAL: ['Mandal Admins', '#07818e'], DISTRICT: ['District Admins', '#E9791E'], STATE: ['Super Admins', '#0D3B7A']};
  const limitH = RP.reviewTime?.[0]?.escalation_hours || 24;
  const reviewTime = (RP.reviewTime || []).flatMap((r) => {
    const lv = LV[r.level];
    if (!lv) return [];
    const none = r.avg_hours == null || !r.reviews;
    const hours = r.avg_hours || 0;
    const slow = !none && hours > limitH;
    return [{level: lv[0], text: none ? 'No reviews yet' : hours + ' h average · ' + r.reviews + (r.reviews === 1 ? ' review' : ' reviews'), slow, color: slow ? '#b3261e' : lv[1], w: none ? '0%' : Math.min(100, Math.round(hours / limitH * 100)) + '%'}];
  });
  // An admin slower on average than the review time limit is in red; a row opens their panel.
  const adminActivity = (RP.activity || []).map((a) => ({name: a.user.name, role: (ROLE[RK[a.user.role]] || ROLE.village).label, area: a.area ? a.area.name : '—', reviewed: a.reviewed, pub: a.published, re: a.recheck, dis: a.discarded, avg: a.avg_review_hours == null ? '—' : a.avg_review_hours + ' h' + (a.avg_review_hours > limitH ? ' · slow' : ''), slow: a.avg_review_hours != null && a.avg_review_hours > limitH, last: h.fmtLast(a.last_active_at),
    go: h.navOk('users') && a.user.id ? ((id) => () => openUserById(h, id))(a.user.id) : null}));
  return {
    repFailed: (['summary', 'byArea', 'reviewTime', 'activity'] as const).some(failed), repRetry: () => loadReports(h),
    repSummary, byArea, reviewTime, adminActivity, exporting: s.exporting, repDays: days, repPeriods: [7, 30, 90].map((d) => ({label: d + ' days', on: s.repDays === d, go: () => h.setState({repDays: d, reports: {summary: null, byArea: null, reviewTime: null, activity: null}}, () => loadReports(h))})), repLimitH: limitH,
    byAreaEmpty: !RP.byArea ? waiting('byArea') : byArea.some((r) => r.total) ? '' : 'No posts in the last ' + days + ' days.',
    activityEmpty: !RP.activity ? waiting('activity') : adminActivity.length ? '' : 'No District, Mandal or Village Admins yet.',
    reviewLoading: !RP.reviewTime, reviewWaiting: waiting('reviewTime'),
    exportByArea: () => exportReport(h, 'posts-by-area'), exportReviewTime: () => exportReport(h, 'review-time'), exportActivity: () => exportReport(h, 'admin-activity'),
  };
}
