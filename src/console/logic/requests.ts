// Service requests page (sidebar "Services", tab "Citizen requests") and its side panel: requests citizens send
// from Services in the app, and product requests (sidebar "Products", 29 Dec 2026), which go to the village's
// Distributor: the same rows and panel from /product-requests/. Moved out of Console.tsx unchanged (audit WEB-ARCH-001).
// Calls GET/PATCH /service-requests/ and GET /users/ for the assignee list (.claude/api.md).
import type { Paged, ServiceRequest, ServiceRequestsPage, User } from "../types";
import { markLoad, LOAD_FAILED, isStatus, sessionEnded, orEmpty, pageCount, pager, PAGE_SIZE, RK, ROLE, type FieldChange, type Tone } from "../model";
import { rupees } from "../offer";
import type { ConsoleHost } from "./host";

// Service request: what the citizen is told when it moves to each status.
const SVC_MOVE: Readonly<Record<string, string>> = {NEW:'The request goes back to New.',APPROVED:'The citizen sees that it is approved.',IN_PROGRESS:'The citizen sees that work has started.',COMPLETED:'The citizen sees that it is done. Write what they should do next.',REJECTED:'Write why. The citizen sees your reason.'};
// Service requests from citizens (backend plan: service-requests). Status keys as the server sends them.
// CANCELLED (2026-11-18) is set only by the citizen in the app: it gets a tab and a label, never a button here.
const SVC_STATUS: Readonly<Record<string, Tone & {dot: string}>> = {NEW:{label:'New',bg:'#e3f0fb',color:'#0D3B7A',dot:'#0D3B7A'},APPROVED:{label:'Approved',bg:'#dff3f5',color:'#07818e',dot:'#07818e'},IN_PROGRESS:{label:'In progress',bg:'#fff0dc',color:'#b35a0e',dot:'#b35a0e'},COMPLETED:{label:'Completed',bg:'#e4f4df',color:'#1d7a33',dot:'#1d7a33'},REJECTED:{label:'Rejected',bg:'#fde7e5',color:'#b3261e',dot:'#b3261e'},CANCELLED:{label:'Cancelled',bg:'#eef2f6',color:'#5b6b7d',dot:'#5b6b7d'}};
/** The statuses an official can move a request to. */
const OFFICIAL_MOVES = ['NEW', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED'];
// The service's name comes with every request from the server (service_name, in the console's language); no built-in list.

/** Where a request is read and changed: products have their own address. */
export const requestPath = (product: boolean) => product ? '/product-requests/' : '/service-requests/';
const isProduct = (r: ServiceRequest) => r.kind === 'PRODUCT';

// quiet: the once-a-minute refresh (Console.tsx): a failure keeps the list on screen and shows no toast.
export function loadRequests(h: ConsoleHost, page: number, quiet = false) {
  const s = h.state;
  const latest = h.ticket('reqs');
  const product = s.page === 'products';
  // Coming from the other page (Services or Products): its rows go at once, not when the answer is here.
  const other = s.reqs.some((r) => isProduct(r) !== product);
  if (!quiet) h.setState(markLoad('reqs', false, {reqLoading: true, reqUnavailable: false, ...(other ? {reqs: [], reqCounts: {}, reqCount: 0} : {})}));
  // contact=0: the rows come without the citizen's phone, email and address (audit WEB-DP-001); openRequestRow reads them.
  // The once-a-minute refresh (quiet) is an automatic check: it must not keep the session alive (BVTGC-72).
  (quiet ? h.api.getBackground : h.api.get)<ServiceRequestsPage>(requestPath(product), {status: s.reqFilter === 'ALL' ? '' : s.reqFilter, q: s.reqQ, contact: '0', page, page_size: PAGE_SIZE})
    .then((d) => latest() && h.setState((s) => ({dashAttn: d.status_counts && !product && !s.reqQ.trim() ? {...s.dashAttn, requests: d.status_counts.NEW || 0, inProgress: (d.status_counts.APPROVED || 0) + (d.status_counts.IN_PROGRESS || 0)} : s.dashAttn, reqs: (d.results || []).map((r) => product ? {...r, kind: 'PRODUCT'} : r), reqCount: d.count || 0, reqCounts: d.status_counts || {}, reqPage: page, reqPages: pageCount(d.count), reqLoading: false, reqUnavailable: false})))
    .catch((e: unknown) => {
      if (!latest()) return;
      // The quiet refresh keeps the list on screen on a failure, except when the session has ended (BVTGC-102).
      if (quiet) return sessionEnded(e) ? h.fail(e) : undefined;
      // Not on the server (404): the list empties and says so. Any other failure keeps the rows already shown.
      if (isStatus(e, 404)) return h.setState(markLoad('reqs', false, {reqLoading: false, reqs: [], reqCount: 0, reqCounts: {}, reqUnavailable: true}));
      h.setState(markLoad('reqs', true, {reqLoading: false, reqUnavailable: false}));
      h.fail(e);
    });
}

// "Open" in the table: the row has no contact details, so the panel shows the request as the server sends it alone.
function openRequestRow(h: ConsoleHost, r: ServiceRequest) {
  const latest = h.ticket('rqOpen');
  h.api.get<ServiceRequest>(requestPath(isProduct(r)) + r.id + '/').then((full) => latest() && openRequest(h, {...full, kind: r.kind})).catch((e: unknown) => latest() && h.fail(e));
}

// One request in the side panel; the people it can be assigned to are the active officials of its village (its
// Village Admin and Panchayat members, as in the app; for a product, its Distributors), so no blocked official and no cut-off at 100 (Jira BVTGC-51).
// Also opened from the bell (Console.tsx, openNotif).
export function openRequest(h: ConsoleHost, r: ServiceRequest) {
  h.setState({rq: {r}, rqAssignees: (r.assignable_to || []).map((u) => ({id: u.id, label: u.name}))});
  if (r.assignable_to) return; // a product request says who it may go to; a Distributor cannot read /users/
  if ((r.allowed_actions || []).includes('assign') && r.village) {
    const latest = h.ticket('rqAssignees');
    h.api.get<Paged<User>>('/users/', {status: 'ACTIVE', level: 'VILLAGE', area_id: r.village.id, page: 1, page_size: 100}).then((d) => latest() && h.state.rq?.r.id === r.id && h.setState({rqAssignees: (d.results || []).filter((u) => (u.role_assignments || []).some((a) => (a.role === 'DISTRIBUTOR') === isProduct(r))).map((u) => {
      const ra = (u.role_assignments || [])[0];
      const role = (ROLE[RK[ra?.role ?? '']] || {label: ''}).label;
      return {id: String(u.id), label: !role || u.name.toLowerCase() === role.toLowerCase() ? u.name : u.name + ' · ' + role};
    })})).catch((e: unknown) => latest() && h.fail(e));
  }
}

// Only the person a request is assigned to changes it (the server sends that as allowed_actions); everyone else reads.
function svcAllowed(r: ServiceRequest) {
  return (r.allowed_actions || []).includes('set_status') ? OFFICIAL_MOVES : [];
}

function patchRequest(h: ConsoleHost, r: ServiceRequest, body: {status?: string; assigned_to?: string | null; note?: string}, msg: string) {
  return h.api.patch<ServiceRequest | null>(requestPath(isProduct(r)) + r.id + '/', body).then((n) => {
    h.setState((x) => ({rq: x.rq && {...x.rq, r: n ? {...n, kind: r.kind} : x.rq.r}}));
    h.toast(msg);
    loadRequests(h, h.state.reqPage);
  }).catch((e: unknown) => {
    h.fail(e);
    // Changed meanwhile (the citizen cancelled it: 409), or the official picked was removed (400 on assigned_to):
    // the panel and its assignee list show the request as it is now, so the same refusal is not tried again.
    if (isStatus(e, 409) || isStatus(e, 400)) {
      openRequestRow(h, r);
      loadRequests(h, h.state.reqPage);
    }
  });
}

// A note only when the request is closed: why it was rejected, or what to do now it is done.
function moveRequest(h: ConsoleHost, r: ServiceRequest, to: string) {
  const label = SVC_STATUS[to].label;
  const reject = to === 'REJECTED', closing = reject || to === 'COMPLETED';
  h.ask({title: 'Change status to ' + label + '?', body: SVC_MOVE[to], needsText: closing, textLabel: reject ? 'Reason (required; the citizen sees it)' : 'Note for the citizen (required)', confirmLabel: reject ? 'Reject' : 'Change status', bg: reject ? '#b3261e' : '#0D3B7A',
    onConfirm: (t) => patchRequest(h, r, {status: to, ...(t.trim() ? {note: t.trim()} : {})}, 'Status: ' + label)});
}

function assignRequest(h: ConsoleHost, r: ServiceRequest, id: string) {
  const was = r.assigned_to ? String(r.assigned_to.id) : '';
  if (id === was) return;
  const who = h.state.rqAssignees.find((a) => a.id === id);
  patchRequest(h, r, {assigned_to: id || null}, id ? 'Assigned to ' + (who ? who.label.split(' · ')[0] : 'them') : 'Not assigned now');
}

/** The page's renderVals() values (screens/Requests.tsx). */
export function requestsView(h: ConsoleHost) {
  const s = h.state;
  return {
    reqTabs: ['ALL', ...Object.keys(SVC_STATUS)].map((k) => {
      const on = s.reqFilter === k;
      const c = s.reqCounts || {};
      const n = k === 'ALL' ? Object.values(c).reduce((a, b) => a + (b || 0), 0) : (c[k] || 0);
      return {label: k === 'ALL' ? 'All' : SVC_STATUS[k].label, count: n, on, line: on ? '#0D3B7A' : 'transparent', color: on ? '#0A2550' : '#647182', cbg: on ? '#0D3B7A' : '#eef2f6', ccolor: on ? '#fff' : '#3b4a5c', go: () => h.setState({reqFilter: k}, () => loadRequests(h, 1))};
    }),
    reqQ: s.reqQ,
    onReqQ: (e: FieldChange) => {
      h.setState({reqQ: e.target.value});
      h.later('requests', () => loadRequests(h, 1), 300);
    },
    reqRows: s.reqs.map((r) => {
      const st = SVC_STATUS[r.status] || SVC_STATUS.NEW;
      // Open requests show how long they have been open; 3 days or more in red, the ones a citizen is chasing.
      const openD = ['NEW', 'APPROVED', 'IN_PROGRESS'].includes(r.status) ? Math.floor((Date.now() - Date.parse(r.created_at)) / 86400000) : NaN;
      // Citizen column: the name only; phone and address are in the panel (the list is fetched without them).
      return {rowKey: String(r.id), time: h.fmt(r.created_at, false), service: r.service_name || r.service, ref: String(r.id).slice(-6).toUpperCase(), name: r.name,
        place: [r.village && r.village.name, r.mandal && r.mandal.name].filter(Boolean).join(', ') || '—', status: st.label, sbg: st.bg, scolor: st.color, assignee: r.assigned_to ? r.assigned_to.name : 'Not assigned', assigned: !!r.assigned_to, age: Number.isNaN(openD) ? '' : openD < 1 ? 'Open today' : 'Open ' + openD + (openD === 1 ? ' day' : ' days'), late: openD >= 3, open: () => openRequestRow(h, r)};
    }),
    reqEmpty: !s.reqs.length, reqEmptyText: s.reqLoading ? 'Loading…' : s.reqUnavailable ? (s.page === 'products' ? 'Product requests will show here once the server is updated.' : 'Requests will show here once the server is updated.') : s.loadFailed.reqs ? LOAD_FAILED : s.reqQ.trim() ? 'No requests match “' + s.reqQ.trim() + '”' : s.reqFilter === 'ALL' ? 'No requests yet' : 'No ' + SVC_STATUS[s.reqFilter].label.toLowerCase() + ' requests',
    // Says where requests come from, only when the list is truly empty (not while loading or searching).
    reqEmptyHint: s.reqLoading || s.reqUnavailable || s.loadFailed.reqs || s.reqQ.trim() ? '' : s.page === 'products' ? "Citizens send requests from Products in the app. Each goes to their village's Distributor." : "Citizens send requests from Services in the app. Each goes to their village's Village Admin.", reqPager: pager(s.reqPage, s.reqPages, (p) => loadRequests(h, p)),
  };
}

/** The side panel's renderVals() values (panels/RequestPanel.tsx). */
export function requestPanelView(h: ConsoleHost) {
  const s = h.state;
  const rq = s.rq;
  return {
    rqShow: !!rq, closeRQ: () => h.setState({rq: null}),
    rq: orEmpty(rq ? (() => {
      const r = rq.r, st = SVC_STATUS[r.status] || SVC_STATUS.NEW, al = r.allowed_actions || [];
      return {service: r.service_name || r.service, ref: String(r.id).slice(-6).toUpperCase(), time: h.fmt(r.created_at, true), statusLabel: st.label, sbg: st.bg, scolor: st.color, name: r.name, mobile: r.phone ? '+91 ' + r.phone : '', tel: r.phone ? 'tel:+91' + r.phone : '', email: r.email || '', mailto: 'mailto:' + (r.email || ''),
        place: [r.village && r.village.name, r.mandal && r.mandal.name, r.district && r.district.name].filter(Boolean).join(', '), details: r.details || '', pays: r.price && r.amount != null ? rupees(r.amount) + (r.discount_percent ? ' (' + rupees(r.price) + ' less ' + r.discount_percent + '% subscriber discount)' : '') : r.discount_percent ? r.discount_percent + '% off (subscribed citizen)' : '', address: r.address || '', canAssign: al.includes('assign'), assigned: r.assigned_to ? String(r.assigned_to.id) : ''};
    })() : null),
    rqView: orEmpty(rq ? (() => {
      const r = rq.r, steps = ['NEW', 'APPROVED', 'IN_PROGRESS', 'COMPLETED'], rej = r.status === 'REJECTED', cancelled = r.status === 'CANCELLED';
      // Cancelled: the steps it had reached (the last status before the cancel, from the history), then a grey cross.
      const before = cancelled ? [...(r.history || [])].reverse().find((ev) => ev.status && ev.status !== 'CANCELLED')?.status || 'NEW' : '';
      const at = rej ? 1 : cancelled ? Math.max(0, steps.indexOf(before)) + 1 : steps.indexOf(r.status);
      const allowed = svcAllowed(r), cur = SVC_STATUS[r.status] || SVC_STATUS.NEW;
      // Every step reached (the current one too) is a filled green tick; Rejected: a red cross after New;
      // Cancelled: a grey cross after the last step reached.
      const crossAt = rej || cancelled ? at : -1, crossColor = rej ? '#b3261e' : '#5b6b7d';
      const tone = (i: number) => i === crossAt ? crossColor : i <= at ? '#1F8A3B' : '#cfd8e3';
      return {steps: steps.map((k, i) => {
          const cross = i === crossAt, on = i <= at;
          return {label: cross ? (rej ? 'Rejected' : 'Cancelled') : SVC_STATUS[k].label, bg: on ? tone(i) : '#fff', border: tone(i), bw: 2, mark: on ? (cross ? '✕' : '✓') : '', weight: i === at ? 800 : 600, color: cross ? crossColor : i === at ? '#0A2550' : '#647182', line: i === 0 ? '' : (on ? tone(i) : '#cfd8e3')};
        }),
        curLabel: cur.label, curBg: cur.bg, curColor: cur.color, note: r.note || '',
        viewOnly: cancelled ? 'The citizen cancelled this request. It cannot be changed.'
          : !allowed.length ? ((r.allowed_actions || []).includes('assign') ? 'Nobody handles this request yet. Assign it to someone below.' : 'View only. ' + (r.assigned_to ? r.assigned_to.name : 'Nobody') + ' handles this request; only they can change it.') : '',
        moves: allowed.filter((k) => k !== r.status).map((k) => ({label: SVC_STATUS[k].label, go: () => moveRequest(h, r, k), color: k === 'REJECTED' ? '#b3261e' : '#0D3B7A'})),
        assignedName: r.assigned_to ? r.assigned_to.name : 'Not assigned', onAssign: (e: FieldChange) => assignRequest(h, r, e.target.value)};
    })() : null),
    rqAssigneeOpts: rq ? [{id: '', label: 'Not assigned'}, ...(rq.r.assigned_to && !s.rqAssignees.some((a) => rq.r.assigned_to && a.id === String(rq.r.assigned_to.id)) ? [{id: String(rq.r.assigned_to.id), label: rq.r.assigned_to.name}] : []), ...s.rqAssignees] : [],
    rqHistory: rq ? [...(rq.r.history || []).slice().reverse().map((ev) => ({dot: (SVC_STATUS[ev.status ?? ''] || {dot: '#9aa6b4'}).dot, what: [ev.status ? (SVC_STATUS[ev.status] || {label: ev.status}).label : '', ev.assigned_to !== undefined ? ('Assigned to ' + (ev.assigned_to ? ev.assigned_to.name : 'nobody')) : ''].filter(Boolean).join(' · '), note: ev.assigned_to && !ev.by && !ev.by_citizen ? '' : ev.note || '', meta: h.fmt(ev.at, true) + (ev.by ? ' · by ' + ev.by.name : ev.by_citizen ? ' · by the citizen' : '')})), {dot: '#9aa6b4', what: 'Request received', note: '', meta: h.fmt(rq.r.created_at, true) + ' · from ' + rq.r.name}] : [],
  };
}
