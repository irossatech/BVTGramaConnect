// The Super Admin console's own data shapes (API data mapped for the markup), its state, and the small helpers
// Console.tsx and the screen logic in logic/ share. Moved out of Console.tsx unchanged (audit WEB-ARCH-001).
import type React from "react";
import { ApiError } from "./api";
import type { TreeState } from "./logic/referralTree";
import type { RepMore } from "./reportsMoreText";
import type {
  Actor, Ad, AdminContact, AdminContactType, Area, AreaLevel, AuditEntry, CatalogItem, Category, ContactImportError, ContactMessage, ContactTypeRef, Dashboard, GeoState,
  ConsoleNotification, ListOrPage, Me, Media, NotificationTemplate, Post, PostCitizen, PostEvent,
  OfficialWalletRow, ReportActivity, ReportDistrict, ReportReviewTime, ReportSummary, ReportWallet, ReviewAction, RoleAssignment, ServiceRequest, BlockedCitizenRow, CitizenBlock,
  CitizenAccountRow, MyReferralRow, ReferralRow, StaySummary, WalletEntryRow, WalletSummary } from "./types";
// ---- the console's own shapes (API data mapped for the markup) ----

export type Props = Record<string, never>;
export type Screen = "checking" | "login" | "change_password" | "contact" | "app";

/** "Add your email and mobile number" (official wallet): the details, then the emailed 6-digit code. */
export interface ContactForm {
  email: string;
  mobile: string;
  /** The code step is open: a code went to `hint`. */
  codeStep: boolean;
  code: string;
  hint: string;
  /** The server's words under a field (email, mobile, code), and a message for the whole step. */
  errs: Record<string, string>;
  err: string;
  /** When Send again opens (ms since epoch); `now` redraws the countdown once a second. */
  resendAt: number;
  now: number;
  busy: boolean;
}

export const EMPTY_CONTACT: ContactForm = {email: '', mobile: '', codeStep: false, code: '', hint: '', errs: {}, err: '', resendAt: 0, now: 0, busy: false};
export type PageKey = "dashboard" | "geography" | "users" | "posts" | "requests" | "products" | "bills" | "ads" | "reports" | "audit" | "contact" | "numbers" | "settings" | "wallet" | "referrals" | "citizens";
/** A page, or the services list (a view of the requests page with its own permissions). */
export type NavKey = PageKey | "services";
export type StatusTab = "All" | "Pending" | "Escalated" | "Published" | "Recheck" | "Rejected" | "Blocked";
export type NumTab = "AREA" | "HELPLINE" | "TYPES";
export type SvcView = "requests" | "catalog";
export type GeoKind = "district" | "mandal" | "village";
export type AdStatus = "live" | "scheduled" | "paused" | "ended";
export type FieldChange = React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
export type Timer = ReturnType<typeof setTimeout>;

export interface Option {
  id: string;
  label: string;
}

export interface AreaOption extends Option {
  level: AreaLevel;
}

export interface Toast {
  id: number;
  text: string;
  dot: string;
}

/** The confirm dialog (ask()). onConfirm gets the text box, the select and the generated password. */
export interface ModalSpec {
  title: string;
  body: string;
  /** Read-only label / value lines under the text (My profile: username, role, email, mobile). */
  facts?: {label: string; value: string; note?: string; ok?: boolean}[];
  confirmLabel: string;
  bg?: string;
  onConfirm: (text: string, sel: string, gen: string, text2: string, file: File | null) => void;
  noCancel?: boolean;
  secret?: string;
  preset?: string;
  needsText?: boolean;
  textLabel?: string;
  hasSelect?: boolean;
  selectLabel?: string;
  options?: Option[];
  sel?: string;
  hasInput?: boolean;
  noGen?: boolean;
  /** The text box hides what is typed (confirming with your own password). */
  password?: boolean;
  inputLabel?: string;
  inputPh?: string;
  /** A second text field under the first (My profile: the Telugu name). */
  input2Label?: string;
  input2Ph?: string;
  preset2?: string;
  /** The second field is the Telugu name: filled from the first as the admin types (suggestTe). */
  teFromEn?: boolean;
  /** An image the admin must upload (Add category: its icon); passed to onConfirm as `file`. */
  imageLabel?: string;
  /** The image there is already (Edit category: the current icon). Shown until another is picked; picking one is
   *  then optional, and onConfirm gets `file` null when the admin kept it. */
  imagePreset?: string;
}

/** What a Citizens & wallet dialog does (BVTGC-139/140): the Super Admin's help after a call-back, block, unblock,
 *  delete, find a caller's account, adjust points, or decide a referral. */
export type WalletDialogKind = "subscribe" | "unsubscribe" | "email" | "mobile" | "block" | "unblock" | "delete" | "find" | "adjust";

/** The open Citizens & wallet dialog and what is typed in it. */
export interface WalletDialog {
  kind: WalletDialogKind;
  account?: CitizenAccountRow;
  /** Set new email: the new address. */
  email: string;
  /** Every action's reason. */
  reason: string;
  /** "I called the number back and spoke to the citizen" (set email, remove number). */
  called: boolean;
  /** Adjust points: the number typed and whether it adds or takes away. */
  points: string;
  sign: "+" | "-";
  /** Adjust points: sent as `client_ref`, one per opened dialog, so a repeat after a lost answer counts once
   *  (BACKEND-PRODUCTION-PLAN.md item 3; an older server ignores it). */
  ref: string;
  /** Find: the full mobile number or email the caller gives (sent in a POST body only). */
  find: string;
  /** Find: the accounts found; null before a search. */
  found: CitizenAccountRow[] | null;
  busy: boolean;
  /** The server's field errors (or the form's own), shown under each field: email, reason, called_back, points, find. */
  err: Record<string, string>;
}

/** The New post panel (same fields as the app's Compose). */
export interface ComposeForm {
  cat: string;
  title: string;
  body: string;
  d: string;
  m: string;
  v: string;
  urgent: boolean;
  /** Optional event (owner decision Q7): kind ('' for none), start and optional end as YYYY-MM-DD. */
  evKind: string;
  evStart: string;
  evEnd: string;
  /** Photos and videos in the order picked; previews, kinds, durs and posters line up with them. */
  files: File[];
  previews: string[];
  kinds: ('image' | 'video')[];
  /** A video's length in seconds (0 for a photo), read in the browser. */
  durs: number[];
  /** A video's first frame as a JPEG (null for a photo, or when the browser could not draw it). */
  posters: (Blob | null)[];
  /** Videos still being read before they are added. */
  checking: number;
  saving: boolean;
  tried: boolean;
  /** What is happening while saving ("Uploading 2 of 3…"). */
  step: string;
  /** Sent as client_ref with every Save of this form, so a Save again after a lost answer gets the same post back. */
  clientRef: string;
  /** Set once the post exists, so a retry after a failed upload does not create it twice. */
  postId: string;
  uploaded: number;
  photoErr: string;
}

export interface GeoVillageRow {
  id: number;
  name: string;
  te: string;
  lgd: string;
  lat: string;
  lng: string;
  pin: string;
  active: boolean;
}

export interface GeoMandalRow {
  id: number;
  name: string;
  te: string;
  lgd: string;
  active: boolean;
  /** The server's village count, shown before the villages themselves are loaded. */
  count: number;
  /** Whether `villages` holds this mandal's villages yet (they load when the mandal is opened or picked). */
  loaded: boolean;
  villages: GeoVillageRow[];
}

export interface GeoDistrictRow {
  id: number;
  name: string;
  te: string;
  lgd: string;
  active: boolean;
  mandals: GeoMandalRow[];
}

/** Any row of the geography tree. */
export interface GeoNode {
  id: number;
  name: string;
  te: string;
  lgd: string;
  active: boolean;
  lat?: string;
  lng?: string;
  pin?: string;
  mandals?: GeoMandalRow[];
  villages?: GeoVillageRow[];
}

export interface GeoForm {
  kind: GeoKind;
  id: number | null;
  parentId: number | null;
  parentName: string | null;
  parentKey?: string | null;
  parent: string;
  name: string;
  te: string;
  lgd: string;
  lat: string;
  lng: string;
  pin: string;
  active?: boolean;
  wasActive?: boolean;
  isVillage: boolean;
  /** What was pasted in "Where is it?" (coordinates or a map link). */
  where?: string;
  manual?: boolean;
  tried?: boolean;
}

export interface GeoErrs {
  name: string;
  pin: string;
  coords: string;
}

/** A user from GET /users/, in the prototype's shape. */
/** A place from the district down for `AreaChain` (ui/parts.tsx): the places above it, and the place itself. */
export function areaChain(...names: (string | null | undefined)[]): {up: string[]; own: string} {
  const l = names.filter((x): x is string => !!x);
  return {up: l.slice(0, -1), own: l[l.length - 1] || ''};
}

export interface AdminUser {
  id: string;
  name: string;
  te: string;
  nameTe: string;
  /** Full mobile and email: only once `full` (GET /users/{id}/); list rows carry the masked values (BVTGC-75). */
  mobile: string;
  email: string;
  mobileLast4: string;
  emailMasked: string;
  full: boolean;
  username: string;
  role: string;
  district: string | null;
  mandal: string | null;
  village: string | null;
  area: Area | null;
  raId: string | null;
  ras: RoleAssignment[];
  active: boolean;
  locked: boolean;
  allowed: string[] | null;
  last: string;
  /** No active role left (the role key then only decides colours; shown as "No role"). */
  noRole: boolean;
  /** For the user panel: on a temporary password, when and by whom added, the app language ('te' / 'en'). */
  mustChange: boolean;
  added: string;
  addedBy: string;
  lang: string;
}

/** Add User / Edit user drawer. nuD and nuM are the district and mandal steps of the area picker. */
export interface NewUserForm {
  id: string | null;
  name: string;
  te: string;
  email: string;
  username: string;
  mobile: string;
  password: string;
  role: string;
  area: string;
  nuD?: string;
  nuM?: string;
  /** The server's words under a field (email, mobile, username): 409 duplicate or 400 validation_error. */
  errs?: Record<string, string>;
  /** Edit details: the email when the form opened, to say a new one must be confirmed (official wallet). */
  origEmail?: string;
}

/** A post from GET /posts/, in the prototype's shape. */
export interface PostRow {
  id: string;
  /** The post as the server sent it; missing on the empty placeholder the closed panel renders. */
  raw?: Post;
  cat: string;
  catLabel: string;
  titleTe: string;
  titleEn: string;
  bodyTe: string;
  bodyEn: string;
  area: string;
  date: string;
  author: string;
  role: string;
  status: string;
  media: Media[];
  videos: Media[];
  urgent: boolean;
  /** Pending past the review time limit and sent up a level (the server's `escalated`). */
  escalated?: boolean;
  escalationLevel?: string;
  event: PostEvent | null;
  allowed: string[];
  citizen: PostCitizen | null;
  areaName: string;
}

export interface Panel {
  /** citizen: a blocked phone (Posts › Blocked); id is its device_id. */
  type: "post" | "user" | "citizen";
  id: string;
}

export interface AdForm {
  id: number | null;
  title: string;
  link: string;
  /** 'image' or 'video': what the banner shows. */
  kind: 'image' | 'video';
  file: File | null;
  preview: string;
  /** A video picked here, its object URL (or the server's file), its poster and length in seconds. */
  vfile: File | null;
  vpreview: string;
  poster: string;
  dur: number;
  vchecking: boolean;
  /** Why the picked video was refused ('' = fine). */
  verr: string;
  d: string;
  m: string;
  v: string;
  start: string;
  end: string;
  active: boolean;
  tried: boolean;
  saving: boolean;
}

export type AdErrors = Partial<Record<"title" | "image" | "link" | "end", string>>;

/** The three lists on the app's Home that the Super Admin keeps. */
export type CatalogKind = "services" | "bills" | "products";

/** The service, bill or product form. */
export interface ServiceForm {
  kind: CatalogKind;
  key: string | null;
  en: string;
  te: string;
  icon: string;
  color: string;
  image: string;
  had: boolean;
  file: File | null;
  active: boolean;
  tried: boolean;
  saving: boolean;
  hintEn: string;
  hintTe: string;
  /** As typed. A product has a price and areas (none: every village); d, m, v are the area being picked. */
  price: string;
  discount: string;
  areas: Area[];
  d: string;
  m: string;
  v: string;
}

/** Where a list (services, bills or products) lives: state keys, endpoint, icon set and words. */
export interface CatalogSet {
  l: "bills" | "svcs" | "prods";
  ld: "billsLoading" | "svcsLoading" | "prodsLoading";
  un: "billsUnavailable" | "svcsUnavailable" | "prodsUnavailable";
  path: string;
  icon: string;
  icons: Readonly<Record<string, string>>;
  one: string;
  what: string;
}

export interface NumberForm {
  id: string | null;
  section: string;
  type: string;
  /** A number's own type, kept even when it is not offered for new numbers ("Other"). */
  typeObj?: ContactTypeRef;
  custom: string;
  name: string;
  te: string;
  phone: string;
  email: string;
  level: string;
  area: string;
  /** The district and mandal picked on the way to the area (as in Add user). */
  nfD?: string;
  nfM?: string;
  sort: string;
  consent: boolean;
}

export interface TypeForm {
  id?: number;
  section: string;
  /** Opened from the number form's "+ Add a new type…": the new type is picked there. */
  forNumber?: boolean;
  en: string;
  te: string;
  tried: boolean;
  saving: boolean;
}

export interface ImportProgress {
  phase: string;
  done: number;
  total: number;
  name: string;
}

export type SelKey = "numSel" | "adSel" | "postSel" | "userSel";
export type SelId = string | number;

/** One action of the ticked-rows bar (Posts, Users): its words, how many ticked rows it acts on, its colours. */
export type BulkAction = {label: string; count: number; bg: string; fg: string; border: string; onClick: () => void};

export interface BulkOptions {
  title: string;
  body: string;
  confirm: string;
  url: (id: SelId) => string;
  done: () => void;
}

/** The bar and tick boxes for removing several rows at once. */
export interface SelView {
  show: boolean;
  all: boolean;
  some: boolean;
  count: number;
  label: string;
  busy: string;
  toggleAll: () => void;
  clear: () => void;
  remove: () => void;
}

/** The citizen wallet's eight settings in Settings (BVTGC-140); a number is '' while its box is empty. */
export interface WalletForm {
  /** The server sent the wallet's settings (an older server has none: the card stays hidden). */
  known: boolean;
  enabled: boolean;
  /** Mandal ids where sign-up is open; empty: everywhere. */
  pilot: number[];
  reward: number | "";
  welcome: number | "";
  perMonth: number | "";
  perPhone: number | "";
  /** Points for an approved post (an official's, a citizen's) and points for ₹1 (29 Dec 2026). */
  officialPost: number | "";
  citizenPost: number | "";
  perRupee: number | "";
  /** Officials' own monthly limit (2026-12-12); null while the server does not have it (the field stays hidden). */
  officialPerMonth: number | "" | null;
  /** Officials' reward multiplier (2026-12-12; was fixed at 2): only for a server without distributorPoints, else null. */
  officialMultiplier: number | "" | null;
  /** A Distributor's referral reward in points, 1 to 100 (30 Dec 2026); null while the server does not have it. */
  distributorPoints: number | "" | null;
  /** Stay-active bonus (BVTGC-218): on/off; the steps (sorted by days, points '' while the box is empty); the Fill
   *  points multiplier (1 to 5) and cap (0 = none); the days being added; and the server's summary (null until it has one). */
  stayOn: boolean;
  staySteps: {days: number; points: number | ""}[];
  /** As typed: 1 to 5, one decimal place ("1.5"). */
  stayMult: string;
  stayMax: number | "";
  stayAdd: string;
  staySum: StaySummary | null;
}

export interface SettingsState {
  /** The settings version last read or saved (2026-12-18), sent with every PATCH. */
  version?: number;
  /** '' while the box is empty. */
  escalation: number | "";
  /** '' while the box is empty. */
  citizenPerDay: number | "";
  /** Service requests per phone in 24 hours, 0 = no limit (2026-12-26); '' while the box is empty. */
  srPerDay: number | "";
  /** Banners per village on a citizen's Home, 0 = no limit; '' while the box is empty. */
  adsLimit: number | "";
  /** Seconds of a video banner that count as a view (BVTGC-221); '' while the box is empty. In the server's range
   *  [adViewMin]..[adViewMax] (admin/settings/ `ad_video_view_seconds_min` / `_max`), 1 to 60 until it sends one. */
  adViewSecs: number | "";
  adViewMin: number;
  adViewMax: number;
  langs: { te: boolean; en: boolean };
  templates: NotificationTemplate[];
  /** The citizen wallet (BVTGC-140), its server errors by field name (400 validation_error), and the mandal being added. */
  wallet: WalletForm;
  walletErr: Record<string, string>;
  walletPick: string;
}

export interface State {
  screen: Screen;
  page: PageKey;
  username: string;
  password: string;
  cpCurrent: string;
  cpNext: string;
  cpVoluntary: boolean;
  /** Add your email and mobile number (official wallet). */
  ct: ContactForm;
  showPw: Record<string, boolean>;
  menuOpen: boolean;
  /** The bell's dropdown: this official's own notifications (newest first). */
  /** The CSV export running now (its report name, or "audit"): its button says Exporting… and ignores clicks. */
  exporting: string | null;
  notifOpen: boolean;
  notifs: ConsoleNotification[];
  notifUnread: number;
  /** Cursor for the next page, or null on the last one. */
  notifNext: string | null;
  notifLoading: boolean;
  notifError: boolean;
  /** Phones and tablets: the side bar slides in over the page. */
  navOpen: boolean;
  gsearch: string;
  me: Me | null;
  geo: GeoDistrictRow[];
  /** Every mandal's villages are loaded (geography search, export, and village-role pickers need them all). */
  geoAll: boolean;
  /** The full village list is on its way. */
  geoAllLoading: boolean;
  stateRow: GeoState | null;
  expanded: Record<string, boolean>;
  /** Geography search: district, mandal or village name (English or Telugu) or LGD code. */
  geoQ: string;
  geoForm: GeoForm | null;
  users: AdminUser[];
  userCount: number;
  /** The list's own active / blocked counts (role, district and search applied; not status), for the status pills. */
  /** notConfirmed: counts.contact_not_confirmed (2026-12-11), absent from an older server. */
  userCounts: { active: number; blocked: number; notConfirmed?: number } | null;
  userPage: number;
  userPages: number;
  usersLoading: boolean;
  reqs: ServiceRequest[];
  reqCount: number;
  reqPage: number;
  reqPages: number;
  reqLoading: boolean;
  reqFilter: string;
  svcView: SvcView;
  ads: Ad[];
  adsLoading: boolean;
  adsUnavailable: boolean;
  af: AdForm | null;
  cf: ComposeForm | null;
  svcs: CatalogItem[];
  svcsLoading: boolean;
  svcsUnavailable: boolean;
  bills: CatalogItem[];
  billsLoading: boolean;
  billsUnavailable: boolean;
  prods: CatalogItem[];
  prodsLoading: boolean;
  prodsUnavailable: boolean;
  sf: ServiceForm | null;
  reqQ: string;
  reqCounts: Record<string, number>;
  reqUnavailable: boolean;
  rq: { r: ServiceRequest } | null;
  /** The contact message open in its View panel, read in full from GET /admin/contact-messages/{id}/. */
  cm: ContactMessage | null;
  rqAssignees: Option[];
  uf: { role: string; district: string; status: string; q: string };
  posts: PostRow[];
  postCount: number;
  postPage: number;
  postPages: number;
  postsLoading: boolean;
  statusCounts: Record<string, number>;
  pendingCount: number;
  pf: { district: string; cat: string; source: string };
  statusTab: StatusTab;
  numSel: SelId[];
  adSel: SelId[];
  /** Sponsored banners: the status tab ("all" or one AdStatus). */
  adTab: string;
  /** Waiting posts ticked on the Posts page for Publish / Discard selected. */
  postSel: SelId[];
  /** Posts closed by a block, with their phone: Posts › Blocked lists one citizen per phone (owner, 2026-11-21). */
  blockedPosts: PostRow[];
  /** The block's reason by post id, read from the post's history (the server's last_review leaves BLOCK out). */
  blockReasons: Record<string, string>;
  /** The server's blocked citizens list once it has one (null: built from blockedPosts instead). */
  citizensServer: BlockedCitizenRow[] | null;
  /** The open citizen (server list): every post of the phone, and its blocks. */
  citizenPosts: PostRow[];
  citizenBlocks: CitizenBlock[];
  /** Users ticked on the Users page for Block / Unblock selected (owner, 2026-11-20). */
  userSel: SelId[];
  bulk: string;
  panel: Panel | null;
  panelPost: PostRow | null;
  panelHistory: ReviewAction[];
  panelUser: AdminUser | null;
  panelUserPosts: PostRow[];
  /** The user panel's official's wallet: undefined while loading, null when they have none. */
  panelUserWallet: OfficialWalletRow | null | undefined;
  drawerOpen: boolean;
  nu: NewUserForm;
  audit: AuditEntry[];
  auditCount: number;
  /** The Audit log entry open in its details panel. */
  auditOpen: AuditEntry | null;
  auditPage: number;
  auditPages: number;
  auditQ: string;
  /** Audit tab: '' (all) or posts, users, areas, logins, settings, system (GET /audit/?type=). */
  auditType: string;
  /** Audit period chosen (YYYY-MM-DD, '' = not chosen), sent as from / to; both empty: every entry, however old. */
  auditFrom: string;
  auditTo: string;
  /** Dashboard: filter for the "Pending by district" list (English or Telugu name). */
  distQ: string;
  auditLoading: boolean;
  contacts: ContactMessage[];
  contactCount: number;
  /** The pills' numbers from GET /admin/contact-messages/ status_counts (search applied, pill not). */
  contactCounts: Partial<Record<"new" | "handled" | "all", number>>;
  /** Citizens & wallet (BVTGC-139/140): the tab open. */
  waTab: "referrals" | "entries";
  /** The Referral tree tab (owner, 16 Dec 2026; logic/referralTree.ts). */
  waTree: TreeState;
  /** The overview cards' totals (2026-12-12): every account, every official, every wallet entry (count only). */
  waSum: {entries?: number};
  /** Officials' wallets tab (official wallet): GET /admin/official-wallets/ (search, 20 a page). */
  /** Referrals tab: '' (anyone), official or citizen (referrer_type). */
  waRefType: string;
  /** Accounts tab: GET /admin/citizen-accounts/ (search, status and village filters, 20 a page). */
  waAccounts: CitizenAccountRow[];
  waCount: number;
  waPage: number;
  waPages: number;
  waLoading: boolean;
  waQ: string;
  /** '' (every account), active, blocked or deleted. */
  waStatus: string;
  /** A village id from the pilot mandals, or '' for all. */
  waVillage: string;
  /** The pilot mandals from Settings (wallet_pilot_mandals): the village filter lists their villages; empty: none. */
  waPilot: number[];
  /** The account open in its panel, and its wallet history (GET /admin/wallets/{id}/, newest first). */
  waOpen: CitizenAccountRow | null;
  waHistory: WalletEntryRow[];
  waHistoryCount: number;
  waHistoryLoading: boolean;
  waHistoryFailed: boolean;
  /** The open account's referrals (20 Dec 2026), from GET /admin/referrals/?q=<its code>: who invited it and whom it
   * invited. null while loading; failed when it could not be read. */
  waRefsOf: {id: string; rows: ReferralRow[] | null; count: number; failed: boolean} | null;
  /** The Citizens page (20 Dec 2026): every referral by code, for Referred by and Invited until the account row
   * carries them (BACKEND-CHANGES item 5). null: not loaded (or not allowed). */
  waRefIndex: {by: Record<string, {name: string; is_official?: boolean}>; n: Record<string, number>} | null;
  waBalance: WalletSummary | null;
  waDlg: WalletDialog | null;
  /** My wallet (profile menu, official wallet): the signed-in Super Admin's own wallet from GET /wallet/ and the
   *  reward words from GET /app-config/; null while closed. */
  myWa: MyWallet | null;
  /** Referrals tab (BVTGC-140): GET /admin/referrals/ with status_counts. */
  waRefs: ReferralRow[];
  waRefCount: number;
  waRefPage: number;
  waRefPages: number;
  waRefLoading: boolean;
  waRefQ: string;
  /** CONFIRMED or REJECTED. */
  waRefStatus: string;
  waRefCounts: Partial<Record<string, number>>;
  /** Wallet entries tab (BVTGC-140): GET /admin/wallet/entries/ with the export's filters. */
  waEntries: WalletEntryRow[];
  waEntCount: number;
  waEntPage: number;
  waEntPages: number;
  waEntLoading: boolean;
  waEntKind: string;
  waEntStatus: string;
  /** India dates, YYYY-MM-DD; '' when not chosen. */
  /** Wallet entries of one wallet only (the account panel's See all): sent as account_id. */
  waEntAccount: {id: string; name: string} | null;
  waEntFrom: string;
  waEntTo: string;
  contactPage: number;
  contactPages: number;
  contactQ: string;
  contactFilter: string;
  contactLoading: boolean;
  nums: AdminContact[];
  numCount: number;
  numPage: number;
  numPages: number;
  numLoading: boolean;
  numTab: NumTab;
  numQ: string;
  numType: string;
  /** Important numbers (village tab): one district's numbers only, or '' for all (as in the app). */
  numDistrict: string;
  /** Important numbers: only those due for a re-check (needs_recheck). */
  numRecheck: boolean;
  ctypes: ContactTypeRef[];
  ctypesAdmin: AdminContactType[];
  nf: NumberForm | null;
  tf: TypeForm | null;
  dash: Dashboard | null;
  /** The Users list's own active/blocked counts, so the Dashboard cards match the list they open. */
  dashPeople: { active: number; blocked: number } | null;
  /** Dashboard "Needs attention": one-row counts from each list; a key is missing until (or unless) it loads. */
  /** Needs attention counts, and the sidebar badges (requests, messages); `escalated` comes from the dashboard call. */
  dashAttn: Partial<Record<'escalated' | 'requests' | 'inProgress' | 'messages' | 'officials', number>>;
  /** Reports' wallet numbers by period: 7 days for the Dashboard, 30 for Settings beside the rewards. */
  walletRep: Partial<Record<7 | 30, ReportWallet>>;
  /** Reports' period in days (7, 30 or 90); the server takes 1 to 366. */
  repDays: number;
  /** Each report loads on its own (null until it arrives), so one that fails leaves the others on screen. */
  reports: { summary: ReportSummary | null; byArea: ReportDistrict[] | null; reviewTime: ReportReviewTime[] | null; activity: ReportActivity[] | null };
  /** Reports › Wallet, Referrals by area, Top referrers, Banners (BVTGC-243). undefined: loading; null: not on the
   *  server yet (404); `hidden`: no permission (403). */
  repMore: RepMore;
  categories: Category[];
  settings: SettingsState;
  modal: ModalSpec | null;
  modalText: string;
  modalText2: string;
  modalSel: string;
  modalGen: string;
  /** The image picked in the dialog (ModalSpec.imageLabel) and its preview URL. */
  modalFile: File | null;
  modalImg: string;
  toasts: Toast[];
  imp: ImportProgress | null;
  /** Lists whose last load failed (by their ticket key): the empty row then says so instead of "No … yet". */
  loadFailed: Readonly<Partial<Record<string, boolean>>>;
  /** Sign in or Change password is on its way: the button is disabled, so it is never sent twice. */
  authBusy: boolean;
}

/** A list's empty row after a failed load with no earlier rows to keep: the words of fail()'s own error toast. */
export const LOAD_FAILED = 'Something went wrong. Try again.';

/** A list load's state change that also marks whether it failed (`key` is the list's ticket key). A failed load
 *  keeps the rows already on screen; only the empty row changes (LOAD_FAILED). */
export const markLoad = (key: string, failed: boolean, more: Partial<State>) => (s: Readonly<State>): Partial<State> =>
  ({...more, loadFailed: {...s.loadFailed, [key]: failed}});

/** The forms Escape closes, top first. */
export const FORMS = ["myWa", "waDlg", "tf", "nf", "sf", "af", "rq", "cm", "cf", "waOpen"] as const;
/** The forms whose Telugu name is suggested from the English one. */
export type TeForm = "geoForm" | "nu" | "sf" | "tf" | "nf" | "modal";

// setState for a key picked at runtime. TypeScript widens {[key]: value} to an index signature,
// so the one assertion here names it back as the key it is.
export function one<K extends keyof State>(key: K, value: State[K]): Pick<State, K> {
  return { [key]: value } as Pick<State, K>;
}

// A form value for the markup: the open form, or {} while it is closed (the markup reads it as v.x?.field).
export const orEmpty = <T extends object>(x: T | null): Partial<T> => x || {};

export const isStatus = (e: unknown, status: number): boolean => e instanceof ApiError && e.status === status;

/** The session is over (signed out elsewhere, blocked, password reset, console access taken away): a background check
 *  must hand this to fail(), which returns to the login screen, instead of dropping it (Jira BVTGC-102). */
export const sessionEnded = (e: unknown): boolean => e instanceof ApiError && (e.status === 401 || e.code === 'not_console_user');

/** Rows per page in every paged list (the server's page_size). */
export const PAGE_SIZE = 20;

/** Pages in a list of `count` rows; at least one. */
export const pageCount = (count: number | null | undefined): number => Math.max(1, Math.ceil((count || 0) / PAGE_SIZE));

/** The rows of an answer that is either a plain list or a page ({results}). */
export const rows = <T,>(d: ListOrPage<T>): T[] => (Array.isArray(d) ? d : d.results || []);

/** The local (blob:) previews the service and ad forms show; New post frees its own. */
export const blobPreviews = (s: State): string[] => [s.sf?.image, s.af?.preview, s.af?.vpreview].filter((u): u is string => !!u && u.startsWith("blob:"));

/** After a refused save: scrolls the long form or card to its first wrong field and puts the cursor there. */
export function focusFirstError(within = '[role="dialog"]'): void {
  const field = document.querySelector<HTMLElement>(within + ' [aria-invalid="true"]');
  field?.scrollIntoView({block: "center"});
  field?.focus({preventScroll: true});
}

/** Opens the browser's file picker and hands over the chosen file. */
export function pickFile(accept: string, onFile: (file: File) => void): void {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = accept;
  input.onchange = () => {
    const file = input.files && input.files[0];
    if (file) onFile(file);
  };
  input.click();
}

/** Reads a picture's width in pixels; 0 when the browser cannot decode it (the server then decides). */
export function imageWidth(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img.naturalWidth);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    img.src = url;
  });
}

/** Text cells that start like a formula (=, +, -, @, tab, CR) get a leading apostrophe, so Excel shows them as text
 * (the server's grama/csvsafe.py rule). Plain numbers, such as coordinates, stay as they are. */
export function csvCell(x: string | number | null | undefined): string {
  let t = String(x ?? "");
  if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t)) t = "'" + t;
  return /[",\r\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
}

// error.report.errors of a CSV import refused with 400 (contract sections 4 and 14).
export function reportErrors(e: unknown): unknown[] {
  const rep = e instanceof ApiError ? e.body.report : undefined;
  return typeof rep === "object" && rep !== null && "errors" in rep && Array.isArray(rep.errors) ? rep.errors : [];
}

export const isActor = (x: unknown): x is Actor => typeof x === "object" && x !== null;
export const isRowError = (x: unknown): x is ContactImportError => typeof x === "object" && x !== null;

// The page in a history entry this console pushed ({gc: page}); '' for any other entry.
export function historyPage(e: PopStateEvent): string {
  const st: unknown = e.state;
  return typeof st === "object" && st !== null && "gc" in st && typeof st.gc === "string" ? st.gc : "";
}

/** Google Input Tools answer: ["SUCCESS", [[input, [suggestion, …], …]]]. */

export const EMPTY_NU: NewUserForm = { id: null, name: "", te: "", email: "", username: "", mobile: "", password: "", role: "panchayat", area: "", nuD: "", nuM: "" };


export interface RoleStyle {
  label: string;
  bg: string;
  tbg: string;
  tc: string;
}

export interface Tone {
  label: string;
  bg: string;
  color: string;
}

/** Role badges, by role key (super, district…). */
export const ROLE: Readonly<Record<string, RoleStyle>> = {super:{label:'Super Admin',bg:'#0A2550',tbg:'#e3f0fb',tc:'#0D3B7A'},district:{label:'District Admin',bg:'#0D3B7A',tbg:'#e3f0fb',tc:'#0D3B7A'},mandal:{label:'Mandal Admin',bg:'#07818e',tbg:'#dff3f5',tc:'#07818e'},village:{label:'Village Admin',bg:'#1F8A3B',tbg:'#e4f4df',tc:'#1d7a33'},panchayat:{label:'Panchayat Member',bg:'#E9791E',tbg:'#fff0dc',tc:'#b35a0e'},distributor:{label:'Distributor',bg:'#8F4BB4',tbg:'#f1e6f7',tc:'#6E3590'},system:{label:'System',bg:'#647182',tbg:'#eef2f6',tc:'#3b4a5c'}};
/** API role key (SUPER_ADMIN…) to role key. */
export const RK: Readonly<Record<string, string>> = {SUPER_ADMIN:'super',DISTRICT_ADMIN:'district',MANDAL_ADMIN:'mandal',VILLAGE_ADMIN:'village',PANCHAYAT_MEMBER:'panchayat',DISTRIBUTOR:'distributor',SYSTEM:'system'};

/** A list pager: Prev and Next load the page before or after, and fade at the ends. */
export const pager = (page: number, pages: number, load: (p: number) => void) => ({show: pages > 1, page, pages, prev: () => { if (page > 1) load(page - 1); }, next: () => { if (page < pages) load(page + 1); }, prevOpacity: page > 1 ? 1 : .4, nextOpacity: page < pages ? 1 : .4});

/** The area level a role key is given (super: the whole state … panchayat: a village). */
export const LEVEL_OF_ROLE: Readonly<Partial<Record<string, AreaLevel>>> = {super:'STATE',district:'DISTRICT',mandal:'MANDAL',village:'VILLAGE',panchayat:'VILLAGE',distributor:'VILLAGE'};

/** My wallet (official wallet): what GET /wallet/ and GET /app-config/ answered. */
export interface MyWallet {
  loading: boolean;
  balance: WalletSummary | null;
  entries: WalletEntryRow[];
  /** From app-config: welcome_bonus_points (null until it answers), official_post_points and points_per_rupee. */
  friend: number | null;
  post: number;
  perRupee: number;
  /** My referrals (GET /wallet/referrals/); refsMsg replaces the list: loading, coming soon, could not load. */
  refs: MyReferralRow[];
  refsMsg: string;
}
