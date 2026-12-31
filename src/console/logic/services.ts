// Services list (sidebar "Services", tab "Services list"), Products list (sidebar "Products", 29 Dec 2026) and Bills &
// Recharges (sidebar "Bills & Recharges"): what citizens see on the app's Home, with the add/edit form. One set of code
// for the three lists; `k` picks which.
// Moved out of Console.tsx unchanged (audit WEB-ARCH-001). Calls /admin/services/, /admin/products/ and /admin/bills/ (.claude/api.md).
import type { Area, CatalogItem, ListOrPage } from "../types";
import { areasText, areaText, discountError, offerText, priceError } from "../offer";
import { focusFirstError, isStatus, one, orEmpty, pickFile, rows, type CatalogKind, type CatalogSet, type FieldChange, type ServiceForm } from "../model";
import type { ConsoleHost } from "./host";

// ---- services citizens can request (mobile: Super Admin › Services; API: services-catalog-backend-plan.md) ----
// A server without GET /admin/services/ (404) shows an empty, read-only page that says so; never a built-in list
// (server data only, Jira BVTGC-52).
const SVC_COLORS: Readonly<Record<string, readonly [string, string, string]>> = {orange:['#B35A0E','#FFF0DC','Orange'],blue:['#1A75C4','#E3F0FB','Blue'],green:['#1D7A33','#E4F4DF','Green'],purple:['#8F4BB4','#F1E6F7','Purple'],teal:['#07818E','#DFF3F5','Teal']};
const SVC_ICONS: Readonly<Record<string, string>> = {aadhaar:'img:/assets/logo-aadhaar.svg',eci:'img:/assets/logo-eci.svg',id_badge:'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 11.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.5 16.5c.6-1.8 2-2.7 3.5-2.7s2.9.9 3.5 2.7M14.5 9.5h4M14.5 13h3',
  card:'M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM2 10h20M6 15h4',certificate:'M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 13 7 21l5-3 5 3-1.5-8',document:'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4',
  scheme:'M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z',loan:'M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16M7 20l1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.8-2.8L14.6 13M2 15l6 6',land:'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  farmer:'M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z',house:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',ration:'M5 11l3-6M19 11l-3-6M2 11h20l-2 9H4zM9 15v2M15 15v2',
  health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',education:'M2 9l10-5 10 5-10 5zM6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6',pension:'M12 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM10 22l1-7 3 3v4M11 15l-1-4 4-1 2 3M17 13v9',women:'M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 15v7M9 19h6',
  job:'M4 7h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18',water:'M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z',power:'M13 2 4 14h7l-1 8 9-12h-7z',police:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9.5 11.5l1.8 1.8 3.4-3.6',
  help:'M3 18v-6a9 9 0 0 1 18 0v6M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z',services:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1l2-1.6-2-3.4-2.4 1a7.5 7.5 0 0 0-1.7-1L14.8 3H9.2l-.4 2.6a7.5 7.5 0 0 0-1.7 1l-2.4-1-2 3.4L4.7 11a7.4 7.4 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.5 7.5 0 0 0 1.7 1l.4 2.6h5.6l.4-2.6a7.5 7.5 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6c.1-.3.1-.7.1-1z'};
// ---- bills & recharges on Home (mobile: Super Admin › More › Bills & Recharges; API: bills-catalog-backend-plan.md) ----
// A separate list with its own endpoints; same fields, logo upload and screens as services.
const BILL_ICONS: Readonly<Record<string, string>> = {power:'M13 2 4 14h7l-1 8 9-12h-7z',water:'M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z',gas:'M10 2h4v3h-4zM8 5h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM6 11h12',
  mobile:'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 18h.01',landline:'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  dth:'M4 10a7.3 7.3 0 0 0 10 10zM10.5 13.5l3-3M13 7a4 4 0 0 1 4 4M13 3a8 8 0 0 1 8 8',broadband:'M5 12.55a11 11 0 0 1 14 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.1a6 6 0 0 1 6.95 0M12 20h.01',
  fastag:'M3 7h18v10H3zM7 7v10M17 11h-6M17 14h-4',credit_card:'M3 6h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM2 10h20M6 15h4',
  bill:'M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1zM8 7h8M8 11h8M12 17.5L8 15h1a4 4 0 0 0 0-8'};

// A product has its own photo, never a service's icon or colour; without one, the box of the Products menu.
const PROD_ICONS: Readonly<Record<string, string>> = {box:'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8'};

// Where a list lives: state keys, endpoint, icon set and words.
const SETS: Readonly<Record<CatalogKind, CatalogSet>> = {
  services: {l: 'svcs', ld: 'svcsLoading', un: 'svcsUnavailable', path: '/admin/services/', icon: 'services', icons: SVC_ICONS, one: 'service', what: 'services list'},
  bills: {l: 'bills', ld: 'billsLoading', un: 'billsUnavailable', path: '/admin/bills/', icon: 'bill', icons: BILL_ICONS, one: 'bill', what: 'bills list'},
  products: {l: 'prods', ld: 'prodsLoading', un: 'prodsUnavailable', path: '/admin/products/', icon: 'box', icons: PROD_ICONS, one: 'product', what: 'products list'},
};
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

/** A service's, bill's or product's English name from its key (the Audit log's "New order: …"): the loaded list, else the key in
 *  words ("voter_id" → "Voter id"). */
export function catalogName(h: ConsoleHost, key: string, k: CatalogKind = 'services'): string {
  const c = SETS[k];
  const hit = h.state[c.l].find((g) => g.key === key);
  return hit ? hit.name_en : key.replace(/_/g, ' ').replace(/^./, (x) => x.toUpperCase());
}

export function loadServices(h: ConsoleHost, k: CatalogKind = 'services') {
  const c = SETS[k];
  if (k === 'products' && !h.state.geo.length) h.loadGeo(); // the form's area menus
  h.setState(one(c.ld, true));
  h.api.get<ListOrPage<CatalogItem>>(c.path)
    .then((d) => h.setState({...one(c.l, rows(d)), ...one(c.ld, false), ...one(c.un, false)}))
    .catch((e: unknown) => {
      const nf = isStatus(e, 404);
      h.setState({...one(c.ld, false), ...one(c.un, nf), ...one(c.l, [])});
      if (!nf) h.fail(e);
    });
}

// What the server would refuse is not opened; Products open anyway, so the form can be seen before the server has them.
function openService(h: ConsoleHost, g: CatalogItem | null, k: CatalogKind) {
  const c = SETS[k];
  if (h.state[c.un] && k !== 'products') return;
  const offer = {price: g?.price ? String(g.price) : '', discount: g?.discount_percent ? String(g.discount_percent) : '', areas: g?.areas || [], d: '', m: '', v: ''};
  h.setState({sf: g
    ? {kind: k, ...offer, key: g.key, en: g.name_en, te: g.name_te || '', icon: g.icon || c.icon, color: g.color || 'blue', image: g.logo || '', had: !!g.logo, file: null, active: g.is_active !== false, tried: false, saving: false, hintEn: g.hint_en || '', hintTe: g.hint_te || ''}
    : {kind: k, ...offer, key: null, en: '', te: '', icon: c.icon, color: 'blue', image: '', had: false, file: null, active: true, tried: false, saving: false, hintEn: '', hintTe: ''}});
}

// The Super Admin's own logo (contract section 16: `logo`): PNG, JPG or WebP up to 2 MB.
function pickServiceIcon(h: ConsoleHost) {
  pickFile('image/png,image/jpeg,image/webp', (file) => {
    if (file.size > 2 * 1024 * 1024) {
      h.toast('The picture is larger than 2 MB', '#E9791E');
      return;
    }
    h.setState((st) => ({sf: st.sf && {...st.sf, file, image: URL.createObjectURL(file)}}));
  });
}

function svcErr(h: ConsoleHost, f: ServiceForm) {
  const c = SETS[f.kind], en = f.en.trim();
  if (en.length < 2) return 'Enter an English name of at least 2 letters';
  if (h.state[c.l].some((g) => g.key !== f.key && g.name_en.toLowerCase() === en.toLowerCase())) return 'A ' + c.one + ' with this name already exists';
  return '';
}

/** The area picked in the menus but not added yet, or null. */
function pickedArea(h: ConsoleHost, f: ServiceForm): Area | null {
  const d = h.state.geo.find((x) => String(x.id) === f.d);
  const m = d?.mandals.find((x) => String(x.id) === f.m);
  const v = m?.villages.find((x) => String(x.id) === f.v);
  return v ? {level: 'VILLAGE', id: v.id, name: v.name} : m ? {level: 'MANDAL', id: m.id, name: m.name} : d ? {level: 'DISTRICT', id: d.id, name: d.name} : null;
}

/** The form's areas with the one still in the menus, so Save never loses a pick; each area once. */
function allAreas(h: ConsoleHost, f: ServiceForm): Area[] {
  const p = pickedArea(h, f);
  return p && !f.areas.some((a) => a.level === p.level && a.id === p.id) ? [...f.areas, p] : f.areas;
}

const priceErr = (f: ServiceForm) => f.kind === 'products' ? priceError(f.price) : '';
const discErr = (f: ServiceForm) => discountError(f.discount);

function saveService(h: ConsoleHost) {
  const f = h.state.sf;
  if (!f || f.saving) return;
  if (svcErr(h, f) || priceErr(f) || discErr(f)) {
    h.setState({sf: {...f, tried: true}}, () => focusFirstError());
    return;
  }
  const c = SETS[f.kind], off = Number(f.discount) || 0, body = {name_en: f.en.trim(), name_te: f.te.trim(), ...(f.kind === 'products' ? {} : {icon: f.icon, color: f.color}), is_active: f.active,
    discount_percent: off, ...(f.kind === 'bills' ? {} : {hint_en: f.hintEn.trim(), hint_te: f.hintTe.trim()}),
    ...(f.kind === 'products' ? {price: Number(f.price), areas: allAreas(h, f).map((a) => ({level: a.level, id: a.id}))} : {})};
  h.setState({sf: {...f, saving: true}});
  const path = f.key ? c.path + f.key + '/' : c.path;
  let req: Promise<CatalogItem | null>;
  if (f.file) {
    const fd = new FormData();
    Object.entries(body).forEach(([k, v]) => fd.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v)));
    fd.append('logo', f.file);
    req = h.api.upload(path, fd, undefined, f.key ? 'PATCH' : 'POST');
  } else req = f.key ? h.api.patch(path, {...body, ...(f.had && !f.image ? {logo: null} : {})}) : h.api.post(path, body);
  req.then((saved) => {
    h.setState({sf: null});
    // A server without discounts yet drops the field: say so rather than lose it quietly.
    if (off && saved && saved.discount_percent === undefined) h.toast('Saved without the discount: the server does not have discounts yet.', '#E9791E');
    else h.toast(f.key ? 'Changes saved' : cap(c.one) + ' added · ' + body.name_en);
    loadServices(h, f.kind);
  }).catch((e: unknown) => {
    h.setState((x) => ({sf: x.sf && {...x.sf, saving: false}}));
    if (isStatus(e, 404)) {
      h.setState(one(c.un, true));
      h.toast('The ' + c.what + ' is not on the server yet.', '#E9791E');
      return;
    }
    h.fail(e);
  });
}

function toggleService(h: ConsoleHost, g: CatalogItem, k: CatalogKind) {
  const c = SETS[k];
  if (h.state[c.un]) return;
  h.api.patch(c.path + g.key + '/', {is_active: g.is_active === false}).then(() => {
    h.toast(cap(c.one) + (g.is_active === false ? ' is on Home' : ' hidden'));
    loadServices(h, k);
  }).catch((e: unknown) => h.fail(e));
}

// Delete a service or bill added by mistake (DELETE /admin/services/{key}/ and /admin/bills/{key}/, BackEnd contract
// sections 16 and 18, 2026-11-26): only a hidden one. A service citizens have requested answers 409 service_in_use
// (requests are kept permanently); nothing refers to a bill yet, so any hidden bill can go.
function deleteService(h: ConsoleHost, g: CatalogItem, k: CatalogKind) {
  const c = SETS[k];
  if (h.state[c.un] || g.is_active !== false) return;
  const body = k === 'bills' ? 'It is removed from Bills & Recharges for good.' : 'It is removed from the ' + c.what + ' for good. A ' + c.one + ' that citizens have already requested cannot be deleted: keep it hidden instead.';
  h.ask({title: 'Delete "' + g.name_en + '"?', body, confirmLabel: 'Delete', bg: '#b3261e', onConfirm: () => h.api.del(c.path + g.key + '/').then(() => {
    h.toast(cap(c.one) + ' deleted · ' + g.name_en, '#E9791E');
    loadServices(h, k);
  }).catch((e: unknown) => {
    // A server without the delete yet (BackEnd before 2026-11-26) answers 405.
    if (isStatus(e, 405)) h.ask({title: 'Not available yet', body: 'Deleting a ' + c.one + ' needs a server update. For now, keep it hidden: citizens do not see it.', confirmLabel: 'OK', bg: '#3b4a5c', noCancel: true, onConfirm: () => {}});
    else h.fail(e);
    loadServices(h, k);
  })});
}

function moveService(h: ConsoleHost, g: CatalogItem, by: number, k: CatalogKind) {
  const c = SETS[k], items = h.state[c.l], i = items.findIndex((x) => x.key === g.key), j = i + by;
  if (h.state[c.un] || i < 0 || j < 0 || j >= items.length) return;
  const next = [...items];
  next[i] = items[j];
  next[j] = g;
  h.setState(one(c.l, next));
  h.api.post(c.path + 'order/', {keys: next.map((x) => x.key)}).catch((e: unknown) => {
    h.setState(one(c.l, items));
    h.fail(e);
  });
}

/** The pages' and the form's renderVals() values (screens/Services.tsx, ServiceTabs.tsx; panels/ServiceForm.tsx). */
export function servicesView(h: ConsoleHost) {
  const s = h.state;
  const sf = s.sf;
  return {
    // Services page
    ...(() => {
      const kind: CatalogKind = s.page === 'bills' || s.page === 'products' ? s.page : 'services', c = SETS[kind], L = s[c.l];
      const b = kind === 'bills', p = kind === 'products';
      return {
        catShow: b || (s.svcView === 'catalog' && h.navOk('services')),
        catSub: p ? "Products citizens can request from the app's Home. Each request goes to the village's Distributor." : b ? "Bills & Recharges on the app's Home." : "Services citizens can request from the app's Home.",
        catNew: p ? 'New product' : b ? 'New bill / recharge' : 'New service', catNewOff: s[c.un] && !p,
        catUnavailText: p ? "Products are not on the server yet. You can open the form, but products can't be saved." : b ? "The bills list is not on the server yet. Until it is, citizens see the built-in bills below, and changes can't be saved." : "The services list is not on the server yet. Until it is, citizens see the built-in list below, and changes can't be saved.",
        catHelp: p ? 'The arrows set the order on Home. Citizens see a product only in its areas. Hide a product to edit or delete it.' : b ? 'The arrows set the order on Home. Hide a bill to edit or delete it.' : 'The arrows set the order on Home. Hiding a service keeps the requests already sent. Hide a service to edit or delete it.',
        svcRows: L.map((g, i) => {
          const [col, tint] = SVC_COLORS[g.color] || SVC_COLORS.blue;
          const icon = g.logo ? 'img:' + g.logo : (c.icons[g.icon] || c.icons[c.icon]);
          const on = g.is_active !== false;
          // Services and bills are edited and deleted only while hidden (2026-11-26; the server answers 409
          // switch_off_first otherwise); shown, Edit and Delete are greyed.
          const canChange = !s[c.un] && !on;
          return {name: g.name_en, offer: offerText(g.price, g.discount_percent), where: p ? areasText(g.areas) : '', photo: p && !!g.logo, sub: g.name_te && g.name_te !== g.name_en ? g.name_te : '', on, c: col, tint, img: icon.startsWith('img:') ? icon.slice(4) : '', d: icon.startsWith('img:') ? '' : icon,
            up: () => moveService(h, g, -1, kind), down: () => moveService(h, g, 1, kind), canUp: i > 0 && !s[c.un], canDown: i < L.length - 1 && !s[c.un], toggle: () => toggleService(h, g, kind), open: () => { if (canChange) openService(h, g, kind); }, locked: s[c.un],
            canChange, hasDelete: true, del: () => deleteService(h, g, kind), offHint: on ? 'Hide the ' + c.one + ' to edit or delete it' : undefined};
        }),
        svcsUnavailable: s[c.un], svcsEmpty: !L.length, svcsEmptyText: s[c.ld] ? 'Loading…' : p ? 'No products yet. Add one and citizens in its areas can request it from Home.' : b ? 'No bills yet. Add one and citizens see it under Bills & Recharges.' : 'No services yet. Add one and citizens can request it from Home.',
        svcShownLabel: L.length ? L.filter((g) => g.is_active !== false).length + ' of ' + L.length + ' on Home' : '', newService: () => openService(h, null, kind),
      };
    })(),
    sfShow: !!sf, closeSF: () => { if (!h.state.sf?.saving) h.setState({sf: null}); }, saveSF: () => saveService(h),
    sf: orEmpty(sf ? (() => {
      const f = sf, bill = f.kind === 'bills', product = f.kind === 'products', set = SETS[f.kind], [c, tint] = SVC_COLORS[f.color] || SVC_COLORS.blue, icon = f.image ? 'img:' + f.image : (set.icons[f.icon] || set.icons[set.icon]);
            const d = s.geo.find((x) => String(x.id) === f.d), m = d?.mandals.find((x) => String(x.id) === f.m), chosen = allAreas(h, f);
      const opts = (l: readonly {id: number; name: string; active: boolean}[] | undefined) => (l || []).filter((x) => x.active).map((x) => ({id: String(x.id), label: x.name}));
      return {...f, bill, product, errPrice: f.tried ? priceErr(f) : '', errDiscount: discErr(f),
        offer: !priceErr(f) && !discErr(f) ? offerText(Number(f.price), Number(f.discount)) : '',
        areaChips: f.areas.map((a) => ({label: areaText(a), remove: () => h.setState((st) => st.sf ? {sf: {...st.sf, areas: st.sf.areas.filter((x) => x.level !== a.level || x.id !== a.id)}} : null)})),
        where: chosen.length ? 'Only citizens in: ' + areasText(chosen) : 'Every village. Pick a district, mandal or village to limit it.',
        canAddArea: !!f.d, addArea: () => h.setState((st) => st.sf ? {sf: {...st.sf, areas: allAreas(h, st.sf), d: '', m: '', v: ''}} : null),
        dOpts: opts(s.geo), mOpts: opts(d?.mandals), vOpts: opts(m?.villages), showM: !!d, showV: !!m,
        phTe: product ? 'ఉదా: వేప నూనె 1 లీ' : 'ఉదా: రేషన్ కార్డు', ph: product ? 'e.g. Neem Oil 1 L' : bill ? 'e.g. Gas Booking' : 'e.g. Ration Card', err: f.tried ? svcErr(h, f) : '', c, tint, img: icon.startsWith('img:') ? icon.slice(4) : '', iconPath: icon.startsWith('img:') ? '' : icon, preview: f.en.trim() || (bill ? 'e.g. Gas Booking' : 'e.g. Ration Card'),
        title: product ? (f.key ? 'Edit product' : 'New product') : bill ? (f.key ? 'Edit bill / recharge' : 'New bill / recharge') : (f.key ? 'Edit service' : 'New service'), saveLabel: f.saving ? 'Saving…' : (f.key ? 'Save' : 'Add'),
        onField: (e: FieldChange) => {
          const {name, value} = e.target;
          if (name === 'en') h.suggestTe('sf', value);
          if (name === 'm' && value) void h.loadVillages(value); // the Village menu lists this mandal's villages
          const digits = name === 'price' || name === 'discount' ? value.replace(/[^0-9]/g, '') : value;
          h.setState((st) => st.sf ? {sf: {...st.sf, [name]: digits, ...(name === 'd' ? {m: '', v: ''} : name === 'm' ? {v: ''} : {})}} : null);
        },
        toggle: () => h.setState((st) => st.sf ? {sf: {...st.sf, active: !st.sf.active}} : null),
        icons: Object.entries(set.icons).map(([k, v]) => ({k, on: !f.image && f.icon === k, img: v.startsWith('img:') ? v.slice(4) : '', d: v.startsWith('img:') ? '' : v, pick: () => h.setState((st) => st.sf ? {sf: {...st.sf, icon: k, image: '', file: null}} : null)})),
        ownIcon: f.image, pickIcon: () => pickServiceIcon(h), removeIcon: () => h.setState((st) => st.sf ? {sf: {...st.sf, image: '', file: null}} : null),
        colors: Object.entries(SVC_COLORS).map(([k, [cc, tt, label]]) => ({label, c: cc, tint: tt, on: f.color === k, pick: () => h.setState((st) => st.sf ? {sf: {...st.sf, color: k}} : null)}))};
    })() : null),
    svcView: s.svcView, canCatalog: h.navOk('services'),
    svcTabs: ([['requests', s.page === 'products' ? 'Product requests' : 'Citizen requests'], ['catalog', s.page === 'products' ? 'Products list' : 'Services list']] as const).map(([k, label]) => ({label, count: k === 'requests' ? (s.reqCounts?.NEW || 0) : 0, countLabel: (s.reqCounts?.NEW || 0) + ' new', on: s.svcView === k, go: () => h.setState({svcView: k}), bg: s.svcView === k ? '#fff' : 'transparent', color: s.svcView === k ? '#0A2550' : '#647182', shadow: s.svcView === k ? '0 1px 3px rgba(10,37,80,.12)' : 'none'})),
  };
}
