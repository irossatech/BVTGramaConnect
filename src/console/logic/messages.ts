// Contact messages page (sidebar "Contact messages") and its View panel: the website's contact form messages.
// Moved out of Console.tsx unchanged (audit WEB-ARCH-001). Calls GET/PATCH /admin/contact-messages/ (.claude/api.md).
import type { ContactMessage, Paged } from "../types";
import { maskLast4, maskMobile, mobileDigits } from "../mask";
import { markLoad, LOAD_FAILED, orEmpty, pageCount, pager, PAGE_SIZE, type FieldChange, type State } from "../model";
import type { ConsoleHost } from "./host";

export function loadContacts(h: ConsoleHost, page: number) {
  const s = h.state;
  const latest = h.ticket('contacts');
  h.setState(markLoad('contacts', false, {contactLoading: true}));
  // Full rows: the table shows each message (owner, 2026-11-17, reverses the "no message" part of audit WEB-DP-001);
  // the mobile stays masked on screen and is shown in full only in View.
  h.api.get<Paged<ContactMessage> & {status_counts?: State['contactCounts']}>('/admin/contact-messages/', {status: s.contactFilter === 'all' ? '' : s.contactFilter, q: s.contactQ, page, page_size: PAGE_SIZE})
    .then((d) => latest() && h.setState((st) => ({dashAttn: d.status_counts?.new !== undefined && !st.contactQ.trim() ? {...st.dashAttn, messages: d.status_counts.new} : st.dashAttn, contacts: d.results || [], contactCount: d.count || 0, contactCounts: d.status_counts || {}, contactPage: page, contactPages: pageCount(d.count), contactLoading: false})))
    .catch((e: unknown) => {
      if (!latest()) return;
      h.setState(markLoad('contacts', true, {contactLoading: false}));
      h.fail(e);
    });
}

export function isHandled(c: ContactMessage) {
  return !!c.handled;
}

// "View": the row has no full mobile or message, so the panel shows the message as the server sends it alone.
function openContact(h: ConsoleHost, c: ContactMessage) {
  const latest = h.ticket('cmOpen');
  h.api.get<ContactMessage>('/admin/contact-messages/' + c.id + '/').then((full) => latest() && h.setState({cm: full})).catch((e: unknown) => latest() && h.fail(e));
}

function toggleContact(h: ConsoleHost, c: ContactMessage) {
  const done = !isHandled(c);
  h.api.patch<ContactMessage | null>('/admin/contact-messages/' + c.id + '/', {handled: done}).then((n) => {
    h.setState((x) => x.cm && x.cm.id === c.id ? {cm: n || {...x.cm, handled: done}} : null);
    h.toast(done ? 'Marked handled' : 'Marked new', done ? '#6cc04a' : '#E9791E');
    loadContacts(h, h.state.contactPage);
  }).catch((e: unknown) => h.fail(e));
}

/** The page's renderVals() values (screens/Messages.tsx). */
export function contactsView(h: ConsoleHost) {
  const s = h.state;
  return {
    contactQ: s.contactQ,
    onContactQ: (e: FieldChange) => {
      h.setState({contactQ: e.target.value});
      h.later('contacts', () => loadContacts(h, 1), 300);
    },
    // Each pill's number from status_counts (2026-11-20); none shows while the server sends no counts.
    contactTabs: ([{id: 'new', label: 'New'}, {id: 'handled', label: 'Handled'}, {id: 'all', label: 'All'}] as const).map((t) => ({label: t.label, count: s.contactCounts[t.id], on: s.contactFilter === t.id, go: () => h.setState({contactFilter: t.id}, () => loadContacts(h, 1))})),
    contactRows: s.contacts.map((c) => {
      const done = isHandled(c);
      // Mobile masked in the table (audit WEB-DP-001); the message's panel shows it in full. The message is shown whole.
      const mobile = c.mobile_last4 ? '+91 ' + maskLast4(c.mobile_last4) : maskMobile(c.mobile);
      return {rowKey: String(c.id), time: h.fmt(c.created_at, false), name: c.name, mobile: mobile || '', village: c.village_text || '', message: c.message || '',
        handled: done, showHandled: done && s.contactFilter === 'all', toggleLabel: done ? 'Mark new' : 'Mark handled', toggleColor: done ? '#3b4a5c' : '#1d7a33', toggle: () => toggleContact(h, c), view: () => openContact(h, c)};
    }),
    contactEmpty: !s.contacts.length,
    contactEmptyText: s.contactLoading ? 'Loading…' : s.loadFailed.contacts ? LOAD_FAILED : s.contactQ.trim() ? 'No messages match “' + s.contactQ.trim() + '”' : s.contactFilter === 'new' ? 'No new messages' : s.contactFilter === 'handled' ? 'No handled messages' : 'No messages yet',
    contactEmptyHint: s.contactLoading || s.loadFailed.contacts || s.contactQ.trim() ? '' : "Messages from the website's Contact page. New messages stay here until you mark them handled.", contactPager: pager(s.contactPage, s.contactPages, (p) => loadContacts(h, p)),
  };
}

/** The View panel's renderVals() values (panels/ContactPanel.tsx). */
export function contactPanelView(h: ConsoleHost) {
  const s = h.state;
  return {
    cmShow: !!s.cm, closeCM: () => h.setState({cm: null}),
    cm: orEmpty(s.cm ? (() => {
      const c = s.cm, done = isHandled(c), digits = mobileDigits(c.mobile);
      return {name: c.name, time: h.fmt(c.created_at, true), statusLabel: done ? 'Handled' : 'New', sbg: done ? '#e4f4df' : '#fff0dc', scolor: done ? '#1d7a33' : '#b35a0e',
        mobile: digits.length === 10 ? '+91 ' + digits : (c.mobile || '—'), tel: digits ? 'tel:' + (digits.length === 10 ? '+91' : '') + digits : '', village: c.village_text || '—', message: c.message || '',
        handledLine: done && (c.handled_by || c.handled_at) ? 'Handled' + (c.handled_by ? ' by ' + c.handled_by.name : '') + (c.handled_at ? ' · ' + h.fmt(c.handled_at, true) : '') : '',
        toggleLabel: done ? 'Mark as new' : 'Mark handled', handled: done, toggle: () => toggleContact(h, c)};
    })() : null),
  };
}
