// Shapes of the API data the console reads and sends (BackEnd docs/api-contract.md).
// Only the fields the console uses are listed; fields that can be missing or null are marked so.

export type AreaLevel = "STATE" | "DISTRICT" | "MANDAL" | "VILLAGE";

/** Contract section 2 "Area". */
export interface Area {
  level: AreaLevel;
  id: number;
  name: string;
  /** From the area up to the district: "Tenali · Guntur". */
  path?: string;
}

/** Page-number lists: {count, next, previous, results}. */
export interface Paged<T> {
  count: number;
  next?: string | null;
  previous?: string | null;
  results: T[];
}

/** Lists that some servers send plain and others paged. */
export type ListOrPage<T> = T[] | Paged<T>;

/** Who did something: in audit entries, post history, decided_by. */
export interface Actor {
  id?: string | null;
  name: string;
  role: string;
}

// ---- accounts ----

export interface RoleAssignment {
  id: string;
  /** Group key, e.g. VILLAGE_ADMIN. */
  role: string;
  area: Area | null;
  is_active?: boolean;
  /** A Distributor role's citizens in that village, on GET /users/{id}/ only (BVTGC-236); else null. */
  citizens?: number | null;
}

export interface MeGroup {
  key?: string;
  name?: string;
}

/** GET /me/ (also inside the session login answer). */
export interface Me {
  id: string;
  username: string;
  name: string;
  /** Telugu name (PATCH /me/ also takes it, as in the app's profile). */
  name_te?: string;
  email: string | null;
  mobile?: string | null;
  must_change_password?: boolean;
  /** Official wallet (contract section 3, "Contact details"): the email is confirmed; true while the email or the
   *  mobile is missing or unconfirmed, and then every other call answers 403 contact_details_required. */
  email_verified?: boolean;
  contact_required?: boolean;
  /** The official's referral code and invite link, once the email is confirmed and while the wallet is on. */
  wallet?: { referral_code: string; invite_url: string } | null;
  /** Backend plan #19: the email step's last day; until then the official may work and confirm later. */
  contact_due_at?: string | null;
  /** Backend plan #23: confirmed, but the wallet waits for the official to open the Android app once. */
  wallet_needs_app?: boolean;
  /** "app_label.codename" strings. */
  permissions?: string[];
  groups?: MeGroup[];
  /** The server's final word on what this person may do (e.g. a Super Admin may post only when
   *  SUPER_ADMIN_CAN_POST is on, although the role has posts.create_post). */
  capabilities?: { can_post?: boolean };
  /** Platform limits the clients follow; max_photos_per_post is MAX_PHOTOS_PER_POST. */
  rules?: { max_photos_per_post?: number; console_idle_minutes?: number };
}

/** POST /auth/session/login/: {user: Me}. */
export interface LoginResponse {
  user: Me;
}

/** User (admin view), GET /users/. */
export interface User {
  id: string;
  username?: string;
  name: string;
  name_te?: string;
  /** mobile and email: absent from list rows with contact=0 (BVTGC-75); GET /users/{id}/ always has them. */
  mobile?: string | null;
  email?: string | null;
  /** The last 4 digits of the mobile ("" without one) and the email as "r***@example.org" ("" without one). */
  mobile_last4?: string;
  email_masked?: string;
  is_active?: boolean;
  status?: string;
  role_assignments?: RoleAssignment[];
  last_login_at?: string | null;
  locked_out?: boolean;
  allowed_actions?: string[];
  /** Still on a temporary password: must choose their own at the next sign-in. */
  must_change_password?: boolean;
  created_at?: string | null;
  created_by?: { id?: string; name?: string } | null;
  preferred_language?: string;
}

/** POST /users/{id}/block/ and /unblock/: the user, or {user}. */
export type UserResponse = User & { user?: User };

/** POST /users/ and /users/{id}/reset-password/. */
export interface TemporaryPassword {
  temporary_password?: string;
}

// ---- geography ----

interface GeoRow {
  id: number;
  name_en: string;
  name_te: string;
  lgd_code: string | null;
  is_active: boolean;
}

export interface GeoVillage extends GeoRow {
  latitude: string | null;
  longitude: string | null;
  pin_code: string | null;
}

export interface GeoMandal extends GeoRow {
  /** How many villages the mandal has (GET /geo/tree/ always sends it). */
  village_count?: number;
  /** Only with ?villages=1; else load one mandal's villages with GET /geo/admin/villages/?mandal={id}. */
  villages?: GeoVillage[];
}

export interface GeoDistrict extends GeoRow {
  mandals: GeoMandal[];
}

/** GET /geo/tree/ returns [GeoState] (villages only with ?villages=1). */
export interface GeoState {
  id: number;
  name_en: string;
  name_te: string;
  districts: GeoDistrict[];
}

/** POST /geo/villages/import/ (also the dry run). */
export interface GeoImportResult {
  counts?: Partial<Record<"state" | "district" | "mandal" | "village", { created?: number; updated?: number; unchanged?: number }>>;
  warnings?: unknown[];
  missing_coordinates_count?: number;
  missing_coordinates_total?: number;
}

// ---- posts ----

export interface Category {
  id: number;
  key: string;
  name?: string;
  name_en: string;
  name_te: string;
  is_active: boolean;
  post_count?: number;
  /** The icon uploaded when the category was added (backend plan: category icon upload); null or missing for the
   *  built-in four (they keep the design system's icons) and on an older server. */
  icon_url?: string | null;
}

export interface Media {
  kind: string;
  url: string;
  thumb_url?: string | null;
  poster_url?: string | null;
}

export interface PostEvent {
  kind: string;
  start_date: string;
  end_date: string | null;
}

/** A citizen's phone behind a citizen post (contract section 15). */
export interface PostCitizen {
  /** The phone (every install of it): Posts › Blocked groups by it. */
  device_id?: string;
  blocked?: boolean;
  blocked_until?: string | null;
  posts_total?: number;
  posts_discarded?: number;
}

/** Post (authoring and review view). */
export interface Post {
  id: string;
  status: string;
  category?: { key: string; name: string } | null;
  /** The language the post is written in: "te" or "en". */
  language?: string;
  title: string;
  body: string;
  translation?: { language?: string; title: string; body: string } | null;
  target_area?: Area | null;
  targets?: Area[];
  event?: PostEvent | null;
  is_urgent?: boolean;
  escalated?: boolean;
  escalation_level?: string;
  /** The public website link while published; null when not published or the server has no public address. */
  share_url?: string | null;
  media?: Media[];
  author?: Actor;
  created_at: string;
  submitted_at?: string | null;
  published_at?: string | null;
  allowed_actions?: string[];
  citizen?: PostCitizen | null;
  /** Who made the current decision and when; the last review with its comment (the reason). */
  decided_by?: Actor | null;
  decided_at?: string | null;
  last_review?: { action: string; comment?: string; actor?: Actor | null; at: string } | null;
}

/** GET /admin/citizens/blocked/ (backend plan of 2026-11-21, part 2): one blocked phone. */
export interface BlockedCitizenRow {
  id: string;
  village?: Area | null;
  blocked: boolean;
  blocked_until?: string | null;
  blocked_at?: string | null;
  blocked_by?: Actor | null;
  reason?: string;
  posts_total?: number;
  posts_discarded?: number;
}

/** GET /admin/citizens/{id}/blocks/: one block of a phone and how it ended (ended_by null with ended_at: time up). */
export interface CitizenBlock {
  blocked_at?: string | null;
  blocked_by?: Actor | null;
  reason?: string;
  /** Still running: blocked; its end (null: no end date). Backend CitizenBlockSerializer. */
  blocked?: boolean;
  blocked_until?: string | null;
  ended_at?: string | null;
  ended_by?: Actor | null;
}

export interface PostsPage extends Paged<Post> {
  status_counts?: Record<string, number>;
}

/** GET /posts/{id}/history/. */
export interface ReviewAction {
  action: string;
  from_status?: string;
  to_status?: string;
  comment?: string;
  actor?: Actor | null;
  at: string;
}

/** POST /posts/{id}/discard-citizen-posts/. */
export interface DiscardCitizenResult {
  discarded?: number;
}

// ---- audit, dashboard, reports ----

export interface AuditEntry {
  at: string;
  actor?: Actor | null;
  action: string;
  /** The action in words, after the actor's name ("published a post"), in the Accept-Language language (BVTGC-100). */
  action_label?: string;
  target_label?: string;
  area?: Area | null;
  /** Who or what did it: "console", "app", "citizen", "system"… */
  via?: string;
  /** The changed fields (may hold emails and mobiles). The console drops them on load, keeping only `summary`. */
  data?: unknown;
  /** A short, safe line from `data` for the few actions with nothing in target_label (logic/audit.ts summaryOf). */
  summary?: string;
}

export interface Dashboard {
  geo: { districts: number; mandals?: number; villages?: number };
  kpis: {
    total_posts: number;
    pending: number;
    oldest_pending_hours?: number | null;
    escalated: number;
    published_today: number;
    active_admins: number;
    active_users?: number;
    blocked_users: number;
    live_villages?: number;
    inactive_villages?: number;
  };
  escalation_hours?: number;
  /** Phones that registered for push in the last 30 days, by app build, newest first; "" is builds from before the app sent it (BVTGC-90). */
  app_versions?: { version: string; phones: number }[];
  posts_per_day: { date: string; submitted: number; published: number }[];
  pending_by_district: { district: Area; name_te?: string; pending: number; oldest_pending_hours: number | null }[];
  recent_activity: AuditEntry[];
}

export interface ReportSummary {
  total: number;
  published: number;
  pending: number;
  rejected: number;
  days: number;
}

interface ReportCounts {
  total: number;
  published: number;
  pending: number;
  rejected: number;
}

export interface ReportDistrict extends ReportCounts {
  district: Area;
  mandals: (ReportCounts & { mandal: Area })[];
}

export interface ReportReviewTime {
  level: AreaLevel;
  avg_hours: number | null;
  reviews: number;
  escalation_hours: number;
}

/** Reports › Wallet, referrals and banners (BVTGC-243; BackEnd BVTGC-233, BACKEND-CHANGES.md item 2). */
export interface ReportWallet {
  days: number;
  accounts: { new: number; total: number; deleted: number };
  referrals: { confirmed: number; rejected: number; by_officials: number; by_citizens: number };
  /** Confirmed points per wallet entry kind (REFERRAL_REWARD, WELCOME_BONUS, STAY_BONUS, ADJUSTMENT). */
  points_given: Record<string, number>;
  points_balance: number;
}

export interface ReportRefMandal { mandal: Area; referrals: number; new_accounts: number; points: number }
export interface ReportRefDistrict { district: Area; referrals: number; new_accounts: number; points: number; mandals: ReportRefMandal[] }

export interface ReportTopReferrer {
  name: string;
  /** A group key such as VILLAGE_ADMIN, or CITIZEN. */
  role: string;
  area: Area | null;
  referrals: number;
  points: number;
  referral_code: string;
}

export interface ReportBanner {
  id: number;
  title: string;
  area: Area | null;
  kind: 'image' | 'video';
  views: number;
  citizen_views: number;
  official_views: number;
  /** Taps on its link (2026-12-29); absent from an older server. */
  clicks?: number;
}

export interface ReportActivity {
  user: Actor;
  area: Area | null;
  reviewed: number;
  published: number;
  recheck: number;
  discarded: number;
  avg_review_hours: number | null;
  last_active_at: string | null;
  /** Days the app was opened with the account, all time (BVTGC-217); missing on an older server. */
  active_days_total?: number | null;
}

// ---- settings ----

export interface Settings extends WalletSettings {
  /** Raised by one on every save; a PATCH with an older one answers 409 conflict (2026-12-18). */
  version?: number;
  review_escalation_hours: number;
  citizen_posts_per_day?: number | null;
  /** Service requests one phone may send in 24 hours; 0 is no limit (2026-12-26). */
  service_requests_per_day?: number | null;
  /** Banners a citizen's Home shows, newest first; 0 is no limit (Jira BVTGC-92). */
  ads_banner_limit?: number | null;
  languages?: { te?: boolean; en?: boolean } | null;
}

export interface NotificationTemplate {
  key: string;
  name?: string;
  channel: string;
  /** Who gets it (BackEnd contract section 3, BVTGC-205): author, citizens, reviewers, higher_admin, citizen,
   *  assignee, super_admins or wallet. */
  recipient?: string;
  text_te: string;
  text_en: string;
  variables?: string[];
  editable?: boolean;
}

// ---- web_public ----

export interface ContactMessage {
  id: number;
  name: string;
  /** mobile and message: absent in the list with contact=0 (mobile_last4 instead); GET /admin/contact-messages/{id}/ has them. */
  mobile?: string;
  mobile_last4?: string;
  village_text?: string;
  message?: string;
  created_at: string;
  handled?: boolean;
  handled_at?: string | null;
  /** Who marked it handled (the server sends it; null while new). */
  handled_by?: {id: string; name: string} | null;
}

// ---- contacts: important numbers (section 14) ----

/** GET /contact-types/ (public). */
export interface ContactTypeRef {
  key: string;
  section: string;
  name: string;
  is_other?: boolean;
}

/** GET /admin/contact-types/. */
export interface AdminContactType {
  id: number;
  key: string;
  section: string;
  name_en: string;
  name_te: string;
  is_other: boolean;
  is_active: boolean;
  contact_count: number;
}

export interface AdminContact {
  id: string;
  type: ContactTypeRef;
  custom_type?: string;
  name: string;
  name_te?: string;
  phone: string;
  phone_kind?: string;
  email?: string | null;
  area?: Area | null;
  sort_order?: number | null;
  consent_recorded?: boolean;
  verified_at?: string | null;
  needs_recheck?: boolean;
  allowed_actions?: string[];
}

/** POST /admin/contacts/import/. */
export interface ContactImportResult {
  created: number;
  updated: number;
  skipped: number;
}

/** One bad row in error.report.errors of a contacts import. */
export interface ContactImportError {
  row: number;
  field?: string;
  message: string;
}

// ---- services and bills (sections 16 and 18) ----

/** A service, a bill or a product: the lists share their fields. */
export interface CatalogItem {
  key: string;
  name_en: string;
  name_te?: string;
  icon: string;
  color: string;
  logo?: string | null;
  is_active?: boolean;
  // Services only: the example under "Your request" on the citizen's request form (backend plan: service hint).
  hint_en?: string;
  hint_te?: string;
  /** Products and services (29 Dec 2026): what a subscribed citizen gets off, 0 to 100. */
  discount_percent?: number | null;
  /** Products only: whole rupees, and where it is offered (none: every village). */
  price?: number | null;
  areas?: Area[] | null;
}

interface Named {
  id: number;
  name: string;
}

export interface ServiceRequestEvent {
  at: string;
  by?: { name: string } | null;
  /** The citizen's cancel (by is null; note is their reason). Backend: citizen cancel, 2026-11-18. */
  by_citizen?: boolean;
  status?: string;
  assigned_to?: { name: string } | null;
  note?: string;
}

export interface ServiceRequest {
  id: number;
  /** PRODUCT for one from /product-requests/ (29 Dec 2026), where `service` is the product's key. */
  kind?: string;
  /** Saved when it was sent: a product's price, the discount this citizen got (0: not subscribed), what they pay. */
  price?: number | null;
  discount_percent?: number | null;
  amount?: number | null;
  service: string;
  service_name?: string;
  name: string;
  /** phone, email and address: absent in the list with contact=0; GET /service-requests/{id}/ has them. */
  phone?: string;
  email?: string;
  address?: string;
  details?: string;
  village?: Named | null;
  mandal?: Named | null;
  district?: Named | null;
  status: string;
  note?: string;
  created_at: string;
  assigned_to?: { id: string; name: string } | null;
  allowed_actions?: string[];
  /** One product request only (30 Dec 2026): the village's Distributors it may be given to. */
  assignable_to?: { id: string; name: string }[];
  history?: ServiceRequestEvent[];
}

export interface ServiceRequestsPage extends Paged<ServiceRequest> {
  status_counts?: Record<string, number>;
}

// ---- notifications: the signed-in official's own inbox ----

/** GET /notifications/ (newest first, cursor pages of 20), POST /notifications/{id}/read/, POST /notifications/read-all/. */
export interface ConsoleNotification {
  id: string;
  /** POST_PUBLISHED, POST_RECHECK, POST_DISCARDED, POST_UNPUBLISHED, REVIEW_PENDING, ESCALATION, ACCOUNT, SERVICE_REQUEST. */
  kind: string;
  title: string;
  body: string;
  post_id: string | null;
  service_request_id: number | null;
  area: { level: string; id: number } | null;
  created_at: string;
  read_at: string | null;
}

export interface NotificationPage {
  results: ConsoleNotification[];
  /** The next page's full URL (its ?cursor=), or null on the last page. */
  next: string | null;
  previous?: string | null;
  unread_count?: number;
}

// ---- ads (section 17) ----

export interface Ad {
  id: number;
  title: string;
  /** A picture ad's picture; a video ad's poster (video-ads-backend-plan.md). */
  image: string;
  /** A video ad's file; "" or missing for a picture ad. */
  video?: string;
  duration_s?: number | null;
  link?: string;
  area?: { level: AreaLevel; id: number; name: string } | null;
  starts_on: string | null;
  ends_on: string | null;
  is_active: boolean;
  /** People (phones) who saw it, each once (BackEnd BVTGC-220); missing on an older server. */
  views?: number | null;
}

// ---- citizen wallet (BackEnd docs/api-contract.md, section 21, the Super Admin table) ----

/** A citizen wallet account in GET /admin/citizen-accounts/ (AccountRow): never the full email or number. */
export interface CitizenAccountRow {
  /** The account's user id (a UUID). */
  id: string;
  /** "Deleted citizen" once deleted. */
  name: string;
  village: { level: string; id: number; name: string } | null;
  mobile_last4: string;
  /** True after the Super Admin removed the number (release-mobile). */
  mobile_missing: boolean;
  email_hint: string;
  email_verified: boolean;
  mobile_verified: boolean;
  referral_code: string;
  confirmed_points: number;
  status: "active" | "blocked" | "deleted";
  /** A subscribed citizen pays less for products and services (29 Dec 2026); missing on an older server. */
  is_subscribed?: boolean;
  created_at: string;
  last_active_at: string | null;
  /** Days the app was opened with the account, all time (BVTGC-217); missing on an older server. */
  active_days_total?: number | null;
  deleted_at: string | null;
  /** set_email, release_mobile, block or unblock, delete, and adjust for holders of wallet.adjust_points. */
  allowed_actions: string[];
  /** Set by the console for an official's wallet opened from Officials' wallets (official wallet): their roles. */
  official?: { roles: string[] };
  /** Set by the console for an official: their login name, from GET /users/{id}/ (2026-12-12). */
  username?: string;
  /** The full email for the open panel (19 Dec 2026): GET /admin/citizen-accounts/{id}/ (BACKEND-CHANGES item 4), or an
   * official's GET /users/{id}/. Until then the panel shows email_hint. */
  email?: string;
  /** The full mobile number for the open panel (20 Dec 2026), from the same call; until then the last 4 digits. */
  mobile?: string;
  /** Who invited this citizen (20 Dec 2026, BACKEND-CHANGES item 5): null when they joined without a code; missing on an
   * older server (the Citizens page shows "—"). */
  referred_by?: { id: string; name: string; is_official?: boolean } | null;
  /** How many citizens joined with this account's code (20 Dec 2026, BACKEND-CHANGES item 5); "—" until sent. */
  referrals_count?: number | null;
}

/** A row of GET /admin/official-wallets/ (official wallet; contract section 21, "Officials' wallets"). */
export interface OfficialWalletRow {
  /** The user id, for GET /admin/wallets/{id}/ and POST /admin/wallets/{id}/adjust/. */
  id: string;
  name: string;
  /** Group keys, such as VILLAGE_ADMIN. */
  roles: string[];
  mobile_last4: string;
  email_hint: string;
  email_verified: boolean;
  /** True while the official still has to add or confirm their email and mobile (2026-12-11). */
  contact_required?: boolean;
  /** False for a confirmed official with no phone recorded (confirmed in the console, or on an iPhone; 2026-12-11). */
  phone_recorded?: boolean;
  /** null until the email is confirmed. */
  referral_code: string | null;
  confirmed_points: number;
  status: "ACTIVE" | "BLOCKED" | string;
  /** adjust for holders of wallet.adjust_points; empty until the official has a wallet. */
  allowed_actions: string[];
}

/** One side of a referral (ReferralRow.referrer / referee). */
export interface ReferralParty {
  id: string;
  name: string;
  mobile_last4: string;
  referral_code: string;
  /** The referrer is an official (official wallet). */
  is_official?: boolean;
}

/** A referral in GET /admin/referrals/ (ReferralRow). */
export interface ReferralRow {
  id: string;
  referrer: ReferralParty;
  referee: ReferralParty;
  status: "CONFIRMED" | "REJECTED" | string;
  reason_key: string | null;
  comment: string;
  pending_at: string;
  decided_at: string | null;
  /** null when the hourly job decided. */
  decided_by: { id: string; name: string } | null;
  /** 1 for a citizen and, since 30 Dec 2026, a Distributor; 0 for another official; older Distributor referrals keep 2. */
  reward_multiplier?: number;
  /** What the referrer earns or earned; 0 when the reward was not paid (30 Dec 2026; older servers leave it out). */
  points?: number;
  allowed_actions: string[];
}

/** A wallet entry in GET /admin/wallets/{id}/ and GET /admin/wallet/entries/ (WalletEntry plus the Super Admin's fields). */
export interface WalletEntryRow {
  id: string;
  points: number;
  kind: "REFERRAL_REWARD" | "WELCOME_BONUS" | "ADJUSTMENT" | "STAY_BONUS" | "POST_REWARD";
  status: "HELD" | "CONFIRMED" | "CANCELLED";
  reason_key: string | null;
  /** The reason's words in English (the console asks in English), or the Super Admin's own text. */
  reason: string | null;
  created_at: string;
  decided_at: string | null;
  created_by: { id: string; name: string } | null;
  referral_id: string | null;
  /** Only in GET /admin/wallet/entries/: whose wallet. */
  /** Whose wallet: a citizen's, or an official's (`is_official`, official wallet); the key keeps its name. */
  citizen?: { id: string; name: string; mobile_last4: string; is_official?: boolean };
}

/** GET /wallet/referrals/ (backend plan #20): one person who joined with the code, the name masked by the server. */
export interface MyReferralRow {
  id: string;
  friend: string | null;
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  decided_at: string | null;
  reason: string | null;
  points: number;
}

/** The balance part of a wallet page, and the answer to an adjustment. */
export interface WalletSummary {
  confirmed_points: number;
}

/** One stay-active bonus step (BVTGC-217): after this many active days, these points. */
export interface StayStep {
  days: number;
  points: number;
}

/** GET /admin/wallet/stay-bonus/summary/ (BVTGC-217): citizens who reached each step, points paid this India month. */
export interface StaySummary {
  steps: { days: number; citizens: number }[];
  points_this_month: number;
}

/** GET /admin/settings/: the citizen wallet's eight settings (BVTGC-129). */
export interface WalletSettings {
  wallet_enabled?: boolean;
  wallet_pilot_mandals?: number[];
  referral_reward_points?: number;
  welcome_bonus_points?: number;
  referrals_per_month?: number;
  /** Officials' own monthly limit (BackEnd, 2026-12-12). */
  official_referrals_per_month?: number;
  /** Points for an approved post, an official's and a citizen's, and how many points are ₹1 (29 Dec 2026). */
  official_post_points?: number;
  citizen_post_points?: number;
  points_per_rupee?: number;
  /** A Distributor's reward was this × referral_reward_points (29 Dec 2026). Pays nothing since 30 Dec 2026: the
   *  console shows and saves it only on a server without distributor_referral_points. */
  official_referral_multiplier?: number;
  /** A Distributor's referral reward in plain points, 1 to 100 (owner, 30 Dec 2026); other officials earn none. */
  distributor_referral_points?: number;
  welcome_bonuses_per_phone?: number;
  /** Stay-active bonus (BVTGC-217): on/off and each step's active days and points. The multiplier and the cap
   *  (0 = none) are only remembered for the console's Fill points; the server never works points out from them. */
  stay_bonus_enabled?: boolean;
  stay_bonus_steps?: StayStep[];
  stay_bonus_multiplier?: number;
  stay_bonus_max_points?: number;
  /** A video banner counts a view after this many seconds watched (BackEnd BVTGC-220), within the range below. */
  ad_video_view_seconds?: number;
  ad_video_view_seconds_min?: number;
  ad_video_view_seconds_max?: number;
}
