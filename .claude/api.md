# API used by the website and the console

The source of truth is the BackEnd repo's `docs/api-contract.md`. If this file and the contract disagree, the contract wins; tell the backend team. Both apps call relative URLs under `GC_API_BASE` (default `/api/v1`, set at build time) on the same domain.

## Website (`src/website/Site.tsx`)

Contract section 9. All calls go through `GCApi` (`src/website/api.ts`) with relative URLs under `GC_API_BASE` (default `/api/v1`). No login is involved.

### GET /public/site-config/

Not called by the website since 7 Nov 2026 (owner decision): the office address, phone, email and hours are in `src/website/locales/*.json` (`office`, `ui.hours`) and the store links are the build settings `GC_PLAY_STORE_URL` / `GC_APP_STORE_URL`. The mobile app still reads this endpoint. Kept here for reference:

```json
{
  "office_address_te": "…", "office_address_en": "…",
  "phone": "+91 863 223 4567", "email": "help@gramaconnect.com",
  "hours_te": "సోమ–శని 10:00–18:00", "hours_en": "Mon–Sat 10:00–18:00",
  "play_store_url": "", "app_store_url": ""
}
```

- Addresses use `\n` between the two lines the page shows.
- An empty store URL keeps the prototype's "coming soon" toast for that button.
- Values come from backend settings `SITE_OFFICE_ADDRESS_TE`, `SITE_OFFICE_ADDRESS_EN`, `SITE_PHONE`, `SITE_EMAIL`, `SITE_HOURS_TE`, `SITE_HOURS_EN`, `PLAY_STORE_URL` and `APP_STORE_URL`. The defaults are the prototype's values. Changing them needs no website release.
- If the call fails, the page keeps showing the prototype's values.

### GET /app-config/

Called on page load. When `languages.en` is `false` (the Super Admin switched English off), the website shows Telugu only and hides the language switch. If the call fails, both languages stay.

### POST /public/contact-messages/

Called by the Contact form.

Request: `{"name", "mobile", "village_text", "message", "language", "website"}`. Response: `201 {"id", "created_at"}`.

- Validation matches the page: name and message required after trimming, mobile 10 digits.
- `website` is a hidden honeypot field. When a bot fills it, the server answers `201` with `id` 0 and stores nothing.
- No limit per sender since 2026-11-20 (owner decision; the backend removed `CONTACT_MESSAGES_PER_IP_PER_HOUR`). A `429`, should the server send one, still shows the `toastBusy` text.
- Other failures show the `toastFail` text.
- Messages are read and marked handled in the console's Contact messages page.

### Errors

Every error has the same shape:

```json
{"error": {"code": "validation_error", "message": "…", "fields": {"mobile": ["…"]}}}
```

`GCApi` rejects with that `error` object plus `status` (`0` for a network failure).

### POST /citizen/auth/delete/code/ and POST /citizen/auth/delete/ (BVTGC-142)

The "Delete my wallet account" page (`/delete-account/`, `src/website/sections/DeleteAccount.tsx`; BackEnd contract section 21), the deletion address given to Google Play.

- Step 1: `POST /citizen/auth/delete/code/` `{login}` (the email or the 10-digit mobile number) → `200 {expires_in, resend_after}`, the same for every login, so the page always says "If this is registered, we sent a code". `429 code_cooldown` / `code_limit` show the server's message.
- Step 2: `POST /citizen/auth/delete/` `{login, code}` → `200 {deleted: true}`. `400 code_wrong` (with `attempts_left`) and `400 code_expired` show the server's message, which is in the page's language (`Accept-Language`); after `code_expired` the page offers "Send a new code". A `404` means the wallet is switched off: the page's own `delOff` text.

### The friend's referral code (BVTGC-141)

No call. An invite link `/app/?ref=CODE` is redirected by the backend to `/?ref=CODE#get-app`; `Site.tsx` reads `ref` and the download panel shows the code with Copy when it is 8 characters of the code alphabet (`src/website/wallet.ts`, the backend's `REFERRAL_ALPHABET`). The page never asks the server whether a code exists.

### GET /public/showcase/

Called on page load and again the first time the language is switched, with `Accept-Language` set to the page language. It fills the news ticker under the hero.

```json
{"location": {"level": "VILLAGE", "id": 1, "name": "…", "path": "Kolakaluru · Tenali · Guntur"},
 "featured": {"id": "…", "category": "news", "title": "…", "area": {"level", "id", "name"}, "published_at": "…", "thumbnail_url": null, "event": null, "is_urgent": false, "video": null},
 "items": [ /* two more posts, same shape */ ]}
```

- The page uses each post's `category`, `title`, `published_at` and `area.name`.
- The backend's `SITE_SHOWCASE_VILLAGE_ID` picks the village; without it the backend chooses.
- When `featured` is null or the call fails, the ticker shows what the app brings.

## Console (`src/console/Console.tsx`)

This section lists what the console calls today, read from `src/console/Console.tsx` and `src/console/api.ts`. All paths are under `/api/v1/`. Every call sends `Accept-Language: en` and the session cookie (same-origin); every POST, PATCH and DELETE also sends `X-CSRFToken` from the `csrftoken` cookie.

### By screen

| Screen | Calls |
|---|---|
| Page load | `GET /auth/csrf/` (sets `csrftoken`), then `GET /me/`; 401 keeps the login screen. Uses `permissions`, `groups`, `must_change_password` |
| Login | `GET /auth/csrf/`, then `POST /auth/session/login/` `{username, password}` → `{user}` and the `sessionid` cookie |
| Add your email and mobile number (official wallet; contract section 3, "Contact details") | After any password change, when `Me.contact_required` is true or any call answers `403 contact_details_required`: `POST /me/contact/` `{email, mobile}` (no `android_id`) → `{expires_in, resend_after, email_hint}`; `409 duplicate` / `400 validation_error` under the field, `429 code_cooldown` (countdown), `429 code_limit` and `503 email_unavailable` (the server's words), `409 invalid_transition` (already confirmed: `GET /me/`, then the console); `POST /me/contact/verify/` `{code}` → `Me`; `400 code_wrong` (`attempts_left`), `400 code_expired` under the code |
| Change password (forced, or from the profile menu) | `POST /auth/password/change/` `{current_password, new_password}`; keeps this session and ends the others; then `GET /me/` |
| Sign out | `POST /auth/session/logout/` → 204 |
| Shell, sidebar badges | Posts: the dashboard's `kpis.pending` and `status_counts.PENDING` on the posts list. Services and Contact messages (20 Dec 2026): `GET /service-requests/?status=NEW&contact=0&page_size=1` and `GET /admin/contact-messages/?status=new&page_size=1` at sign-in and with the Dashboard, then each list's `status_counts` (no search typed) |
| Dashboard | `GET /admin/dashboard/`; Needs attention (20 Dec 2026): escalated posts from `kpis.escalated`, new requests and "Requests not finished" (`status_counts` APPROVED + IN_PROGRESS of the same one-row call), new contact messages, officials with no wallet (`GET /admin/official-wallets/?contact_details=not_confirmed&page_size=1`, opens the Referral tree on "No wallet"); "Citizens this week": `GET /admin/reports/wallet/?days=7` (hidden on any error) |
| Geography | `GET /geo/tree/` at sign-in (districts and mandals, each mandal's `village_count`); `GET /geo/admin/villages/?mandal={id}` when a mandal is opened or picked in any form; `GET /geo/tree/?villages=1` only for Geography search and export, the Reassign / Add role lists of a village role, and editing a village banner or number (2026-11-19); `POST /geo/districts/`, `/geo/mandals/`, `/geo/villages/`; `PATCH /geo/{districts,mandals,villages}/{id}/` for edits and `{is_active}`; CSV import: `POST /geo/villages/import/?dry_run=1` (multipart `file`), then the same without `dry_run` |
| Users | `GET /users/?role=&district=&status=&is_active=&q=&page=&page_size=20`; `POST /users/` `{username, name, name_te, email, mobile, password?, role, area: {level, id}}` (email and mobile required since the official wallet; `409 duplicate` / `400` under the field) (`role` is a group key such as `VILLAGE_ADMIN`; without `password` the answer carries `temporary_password`, shown once); `POST /users/{id}/block/` or `/unblock/` (also for several ticked users at once, one request each with progress, 2026-11-20); `PATCH /users/{id}/role-assignments/{ra_id}/` `{area}` to reassign |
| User panel | `GET /posts/?author={id}&page_size=5` for recent posts; `GET /users/{id}/` after a change; `POST /users/{id}/reset-password/` `{password?}` (without `password` the answer carries `temporary_password`, shown once); `POST /users/{id}/unlock/` when `locked_out` is true; buttons follow the user's `allowed_actions` (`reassign`, `reset_password`, `unlock`, `block` / `unblock`, `add_assignment`, `remove_assignment`); `POST /users/{id}/role-assignments/` `{role, area: {level, id}}` to add a role; `DELETE /users/{id}/role-assignments/{ra_id}/` to remove one |
| Posts | `GET /posts/?status=&district=&category=&q=&page=&page_size=20` (uses `status_counts` for the tabs); `GET /categories/` for the filter. Several posts at once, one `POST /posts/{id}/review/` each with progress: waiting ones `publish` / `discard`, published ones `unpublish`, and (2026-11-20, owner) decided ones on Recheck, Rejected and Blocked whose `allowed_actions` has `reverse`: `{action: reverse, to_status, comment}` with one new status and one reason for all; a post already in that status, or a citizen's post sent to Recheck, is skipped and counted |
| Post panel | `GET /posts/{id}/`, `GET /posts/{id}/history/`; `POST /posts/{id}/review/` with `{action: publish}`, `{action: recheck, comment}`, `{action: discard, comment}`, `{action: unpublish, comment}` or `{action: reverse, to_status, comment}`; `POST /posts/{id}/urgent/` `{is_urgent}` when `allowed_actions` has `set_urgent`. Shows `event`, `is_urgent` and video media (`kind: "video"`, `url`, `poster_url`) |
| Profile menu "My profile" | `PATCH /me/` `{name, name_te}` |
| Profile menu "My wallet" (official wallet; shown while `Me.wallet` is set) | `GET /wallet/` (the signed-in Super Admin's own balance and newest 20 entries; `403 contact_details_required` / `404` wallet off go to `fail()`) and `GET /app-config/` (`welcome_bonus_points`, `official_post_points` and `points_per_rupee` for the reward line and the ₹ value, 29 Dec 2026); the code and `invite_url` come from `Me.wallet`, each with Copy. **Officials' wallet round of 2026-12-12** (contract on backend branch `feat/officials-wallet-decisions`, not merged into `dev` yet): `GET /wallet/referrals/` for My referrals (empty or `404`: "No referrals yet", pointing to the invite link); held entries show `active_days` / `active_days_needed`; while `Me.wallet_needs_app` the panel only asks to open the Android app once; while `Me.contact_due_at` is ahead the email step has Later and the profile menu "Confirm email and mobile" |
| New post (Posts page; shown with `posts.create_post` unless `/me/` `capabilities.can_post` is `false`) | `POST /posts/` `{category, language, title, body, targets: [one area], event, is_urgent, submit}` (`event`: `null`, or `{kind, start_date, end_date}` from the optional "Event date" fields, owner decision Q7, Jira BVTGC-31) (`submit: true` when there are no photos); then `POST /posts/{id}/media/` (multipart, one file per call: up to 3 photos, JPG/PNG/WebP, 10 MB each, or one video, MP4/MOV, 60 MB and 60 seconds (refused in the form when longer; the server answers `400 video_too_long`), sent with `kind=video`, plus `duration_s` and a `poster` frame when the browser can read them; never both, else `409 media_conflict`) and `POST /posts/{id}/submit/` |
| Post panel, citizen posts | `POST /posts/{id}/block-citizen/` `{comment, days}`, `POST /posts/{id}/unblock-citizen/` `{comment}`, `POST /posts/{id}/discard-citizen-posts/` `{comment}` → `{discarded}` |
| Service requests | `GET /service-requests/?status=&q=&contact=0&page=&page_size=20` (statuses NEW, APPROVED, IN_PROGRESS, COMPLETED, REJECTED and CANCELLED, each a tab; every request however old since 2026-11-20 (owner: nothing hidden by age); the list reloads quietly once a minute while the page is open and no request is open, so a citizen's new request shows up; CANCELLED is set only by the citizen in the app, 2026-11-18: the panel offers no button for it, shows the request as final, and the history shows "by the citizen" with their reason (`by_citizen`); `contact=0`: rows without the citizen's phone, email and address, so the table shows the name only); `GET /service-requests/{id}/` (on Open and from a notification: the panel's phone, email and address); `PATCH /service-requests/{id}/` |
| Products and product requests (29 Dec 2026; built ahead of the backend, `products-points-subscription-backend-plan.md`) | `/admin/products/` with the same calls as `/admin/services/`, plus `price`, `discount_percent` and `areas` `[{level, id}]` (empty: every village); `GET /product-requests/{id}/` carries `assignable_to` `[{id, name}]`, the Distributors it may go to (30 Dec 2026, used instead of `GET /users/`); `GET /product-requests/` and `GET`/`PATCH /product-requests/{id}/` with the same shape as service requests, plus `kind: PRODUCT`, `price`, `discount_percent`, `amount`. A `404` shows "not available yet". Services also have `discount_percent` |
| Services and bills catalogues | `GET /admin/services/` and `/admin/bills/`; `POST` to add, `PATCH /{key}/` to edit or `{is_active}`; `POST /admin/services/order/` (and `/admin/bills/order/`) `{keys}`. A 404 shows the built-in list read-only |
| Ads | `GET /admin/ads/?page_size=100`; `POST /admin/ads/` and `PATCH /admin/ads/{id}/` (multipart when a picture or video is attached, JSON otherwise; a banner video has no time limit, only 60 MB, unlike a post video's 60 seconds; `link` empty or `https://` only, since 13 Nov 2026); `DELETE /admin/ads/{id}/` |
| Notifications (bell, every 60 s while the tab is visible) | `GET /notifications/?cursor=`; `POST /notifications/{id}/read/`; `POST /notifications/read-all/` |
| Telugu name suggestions | `GET /admin/transliterate/?text=` → `{te}` |
| User panel "Edit details" (when `allowed_actions` has `edit`) | `PATCH /users/{id}/` `{username, name, name_te, email, mobile}`; email and mobile required since the official wallet (never emptied); `409 duplicate` / `400 validation_error` show under the field; a changed email notes "They will be asked to confirm the new email" |
| Reports | `GET /admin/reports/summary/` (the four cards at the top), `GET /admin/reports/posts-by-area/`, `GET /admin/reports/review-time/`, `GET /admin/reports/admin-activity/?page_size=20` (a district row opens Posts for it; an admin row opens the user panel with `GET /users/{id}/`); since 2026-12-17 (BVTGC-233/243, `logic/reportsMore.ts`) `GET /admin/reports/wallet/`, `/referrals-by-area/` (districts with nothing in the period are not shown), `/top-referrers/?type=official\|citizen&page_size=10` and `/banners/?page_size=20`, all with `days`; `403`: the card is left out, `404` (wallet off, or an older server): "Not available yet"; CSV only, one per report: `GET /admin/reports/{posts-by-area,review-time,admin-activity,wallet,referrals-by-area,top-referrers,banners}/export/?format=csv` (`top-referrers` also takes `type`) |
| Audit log | `GET /audit/?q=&type=&page=&page_size=20` (`type` from the dropdown; `wallet`, `citizens` and `services` since 20 Dec 2026 list nothing until the backend tags them, BACKEND-CHANGES item 4c); CSV: `GET /audit/export/?q=&type=&format=csv`. From / To are sent only when chosen; without them the server lists every entry, however old (2026-11-20); the export answers `400 validation_error` ("Choose a shorter date range") over 50,000 entries |
| Contact messages | `GET /admin/contact-messages/?status=new\|handled&q=&page=&page_size=20` (no `status` for All; every message however old since 2026-11-20; full rows since 2026-11-17, owner: the table shows each message, and the mobile masked as `+91 XXXXXX3452`; audit-status WEB-DP-001 (Contact messages)); `GET /admin/contact-messages/{id}/` (View: the panel's full mobile and message, and "Handled by" from `handled_by` / `handled_at`); `PATCH /admin/contact-messages/{id}/` `{handled}` |
| Important numbers | `GET /contact-types/` for the type choices; `GET /admin/contacts/?section=AREA\|HELPLINE&type=&q=&needs_recheck=&page=&page_size=20` (`needs_recheck=1` from the Check filter; until the backend filters, the page shown is filtered, BACKEND-CHANGES item 4d) (tabs "For you" and "Government helplines"); `POST /admin/contacts/` `{type, custom_type?, name, name_te, phone, email, area: {level, id}, sort_order, consent_recorded}` (helplines use `area: {level: STATE}`); `PATCH /admin/contacts/{id}/` (same fields, or `{verified: true}`); `DELETE /admin/contacts/{id}/`; buttons follow `allowed_actions` (`edit`, `verify`, `remove`); CSV: `POST /admin/contacts/import/?dry_run=1` (multipart `file`), then without `dry_run`. Types tab: `GET /admin/contact-types/`, `POST /admin/contact-types/` `{key, section, name_en, name_te}`, `PATCH /admin/contact-types/{id}/` `{is_active}`. The area list comes from the geography tree (the console is Super Admin only), not `/admin/contacts/targets/` |
| Citizens page (sidebar › Citizens; the Accounts tab of Citizens & wallet until 20 Dec 2026; BVTGC-139; BackEnd contract section 21) | `GET /admin/citizen-accounts/?q=&status=&village_id=&page=&page_size=20` (`q`: a name, the last 4 digits or a referral code; `status`: active, blocked, deleted; rows carry the last 4 digits and a masked email only); `POST /admin/citizen-accounts/find/` `{mobile}` or `{email}` (a caller's full number or email, in the body, never the URL); `POST /admin/citizen-accounts/{id}/email/` `{email, reason, called_back: true}`, `/release-mobile/` `{reason, called_back: true}`, `/block/`, `/unblock/`, `/delete/`, `/subscribe/`, `/unsubscribe/` (29 Dec 2026, `is_subscribed` on the row) `{reason}`, each answering the account's row (buttons follow its `allowed_actions`); `GET /admin/wallets/{id}/?page_size=20` for the panel's balance and history; `GET /admin/settings/` for `wallet_pilot_mandals` (the village filter lists their villages, loaded with `GET /geo/admin/villages/?mandal=`). Account ids are UUIDs. Field errors (`fields`) show under their field in the dialog |
| Citizens & wallet, Referrals and Wallet entries tabs, Adjust points (BVTGC-140) | `GET /admin/referrals/?status=PENDING\|CONFIRMED\|REJECTED&q=&page=&page_size=20` (`status_counts` for the pills); `POST /admin/referrals/{id}/confirm/` and `/reject/` `{comment}` (required; a rejection's comment is shown to both citizens) → the row, or `409 already_decided` with `referral` (the row as it is now: shown, with a toast); `GET /admin/wallet/entries/?account_id=&kind=&status=&from=&to=&page=&page_size=20` (BackEnd BVTGC-151; `account_id` from the account panel's "See all in Wallet entries", 20 Dec 2026); `POST /admin/wallets/{id}/adjust/` `{points, reason}` (whole points, -100,000 to 100,000, not 0; the reason is shown to the citizen) → `{confirmed_points, held_points, next_release_at}`, `409 not_enough_points` shown under the points; CSV: `GET /admin/wallet/export/?type=referrals&status=&q=&format=csv` and `?type=entries&kind=&status=&from=&to=&format=csv` (names, last 4 digits and masked emails only; 50,000 rows at most, else `400`) |
| Referral tree and Officials' wallets (official wallet; the Officials' wallets tab became part of the Referral tree on 20 Dec 2026) | `GET /admin/official-wallets/?page=&page_size=100` page by page (`wallet.view_wallets`), each wallet keyed by its official's user id; Show: All, With wallet, No wallet, Not signed in on Android yet (`phone_recorded: false`). Open: the account panel with `GET /admin/wallets/{id}/` and Adjust points when the row's `allowed_actions` has `adjust`. The user panel's Wallet line: `GET /admin/official-wallets/?q={username}&page_size=20`, the row whose id is the user's. Referrals: `referrer_type=official\|citizen` ("Referred by"), an "Official" mark from `referrer.is_official` and "× 2" from `reward_multiplier`, also in its CSV query; Wallet entries: an "Official" mark from `citizen.is_official` |
| Settings | `GET /admin/reports/wallet/?days=30` for the wallet card's "Last 30 days" line (hidden on any error); `GET /admin/settings/` (its `version`, 2026-12-18, goes with every `PATCH`; `409 conflict` reloads Settings and shows "Someone else changed Settings. Check and save again."), `PATCH /admin/settings/` `{review_escalation_hours}`, `{languages: {en}}` or `{citizen_posts_per_day}` (0: no limit); the citizen wallet card (BVTGC-140, shown when the answer has `wallet_enabled`): `{wallet_enabled}` from its switch at once, and `{wallet_pilot_mandals, referral_reward_points, welcome_bonus_points, referral_hold_days, referral_active_days, referrals_per_month, welcome_bonuses_per_phone, official_post_points, citizen_post_points, points_per_rupee, `distributor_referral_points` (1 to 500, a Distributor's own reward since 30 Dec 2026; a server without it shows `official_referral_multiplier` instead), stay_bonus_enabled, stay_bonus_steps: [{days, points}], stay_bonus_multiplier (1 to 5, up to three decimal places such as 1.5, 1.25 or 1.245, as BackEnd takes it since the BVTGC-217 follow-up; each step rounded to whole points), stay_bonus_max_points}` from Save wallet settings (stay-active bonus, BVTGC-218, waiting for BackEnd BVTGC-217; the multiplier and cap only feed Fill points; the form shows the defaults until the server sends them); `409 stay_bonus_payout` `{citizens, points}` asks "Pay citizens now?" and sends again with `confirm_stay_payout: true`; `GET /admin/wallet/stay-bonus/summary/` for each step's reached count and this month's points (404: "—"), the server's `400 validation_error` shown under each field; `GET /admin/categories/`, `POST /admin/categories/` `{key, name_te, name_en}`, `PATCH /admin/categories/{id}/` `{is_active}`; `GET /admin/notification-templates/`, `PATCH /admin/notification-templates/{key}/` `{text_te, text_en}` (each variable written `{name}`; a lone brace is `{{` or `}}`, else `400 validation_error` on that field) |

CSV downloads go through `GC_API.download` (`src/console/api.ts`), which fetches with the session cookie and saves the file under a dated name.

### Permissions the console reads from `GET /me/`

| Shown when the user has | What |
|---|---|
| `web_admin.access_web_console` | the console at all; otherwise back to login with "This console is for Super Admins only" |
| `web_admin.view_dashboard` | Dashboard |
| `geography.manage_master_data` | Geography |
| any `accounts.manage_district_admin`, `manage_mandal_admin`, `manage_village_admin`, `manage_panchayat_member` | Users; Add User and Add role offer only those roles. Add role never makes one person both a Distributor and an admin or Panchayat member (owner, 29 Dec 2026) |
| `posts.view_review_queue` | Posts (post buttons follow each post's `allowed_actions`) |
| `web_admin.view_reports` | Reports |
| `audit.view_audit_log` / `audit.export_audit_log` | Audit Log / its Export CSV |
| `web_public.manage_contact_messages` | Contact messages |
| `contacts.manage_contact` / `contacts.manage_contact_types` | Important numbers / its Types tab |
| any `posts.manage_settings`, `posts.manage_categories`, `notifications.manage_templates` | Settings (sidebar and profile menu) |
| any `accounts.manage_citizen_accounts`, `wallet.review_referrals`, `wallet.view_wallets` | Citizens & wallet (BVTGC-139); its Accounts tab needs `accounts.manage_citizen_accounts`, the panel's history `wallet.view_wallets` |

The first page after login is the first one the user may open. The source of these names is the BackEnd repo's `apps/accounts/role_matrix.py`.

### Error codes the console handles

| Code | What the console does |
|---|---|
| any 401 (`session_revoked`, `not_authenticated`: idle timeout, logout elsewhere, block, reset) | back to the login screen with "Your session has ended" |
| `password_change_required` (403) | shows the change-password screen |
| `contact_details_required` (403) | shows "Your email and mobile number" (official wallet); nothing else opens until the email is confirmed. Inside the grace period (`Me.contact_due_at` ahead) only the wallet answers it: a toast, the step stays closed |
| `not_console_user` (403) | toast "This console is for Super Admins only. Use the mobile app." |
| `account_blocked` (403) | toast "This account is blocked. Contact your administrator." |
| `locked_out` (429) | toast "Too many failed attempts. Try again in N minutes." from `retry_after_s` |
| `invalid_credentials` (400) | toast "Wrong username or password."; the password field is cleared |
| `duplicate` (409) | toast with the server's message (important number or contact type already listed) |
| `already_decided` (409) | toast "Already decided by <name> (<role>)", then reloads the post list and the post |
| `validation_error` (400) | toast with the message and the first field error |
| `throttled` (429) | toast with the server's message |
| `video_too_long` (400) | toast with the server's message ("Videos can be at most 60 seconds."; the form already refuses a longer video) |
| `media_conflict` (409) | toast with the server's message (a post has up to 3 photos or one video, never both; the form already prevents it) |
| `file_too_large` (413) | toast with the server's message (the geography import sends parts of about 4,000 rows, far below its 20 MB limit) |
| `server_error` (500) | toast with the server's message plus "(ref. …)", the first 8 characters of `request_id`, for the backend team's logs |
| CSV import errors | a dialog with the first five errors from the dry-run report |

Any other error shows the server's message in the toast. An object outside the user's area answers `404 not_found` (it used to be `403 out_of_area`); nothing in the console depends on either.
