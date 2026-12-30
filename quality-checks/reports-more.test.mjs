// Reports › Wallet, Referrals by area, Top referrers and Banners (BVTGC-243): the cards' rows once the server has the
// reports (BVTGC-233), "Coming soon" before that (404), left out without the permission (403).
import assert from "node:assert/strict";
import { test } from "node:test";
import { repMoreRows, SOON } from "../src/console/reportsMoreText.ts";

const area = {level: "DISTRICT", id: 1, name: "Guntur"};
const role = (k) => ({VILLAGE_ADMIN: "Village Admin", CITIZEN: "Citizen"})[k] || k;
const kind = (k) => ({REFERRAL_REWARD: "Referral reward", ADJUSTMENT: "Adjustment"})[k] || k;
const loaded = {
  topType: "official", hidden: [],
  wallet: {days: 7, accounts: {new: 120, total: 2400, deleted: 3}, referrals: {confirmed: 85, rejected: 4, by_officials: 30, by_citizens: 55}, points_given: {REFERRAL_REWARD: 4250, ADJUSTMENT: -40}, points_balance: 51230},
  areas: [{district: area, referrals: 85, new_accounts: 120, points: 4250, mandals: [{mandal: {level: "MANDAL", id: 2, name: "Tenali"}, referrals: 60, new_accounts: 90, points: 3000}]},
    {district: {level: "DISTRICT", id: 9, name: "Krishna"}, referrals: 0, new_accounts: 0, points: 0, mandals: []}], // nothing: not shown
  top: {official: [{name: "Suresh", role: "VILLAGE_ADMIN", area, referrals: 14, points: 1400, referral_code: "SURE2345"}], citizen: [{name: "Lakshmi", role: "CITIZEN", area, referrals: 9, points: 450, referral_code: ""}]},
  banners: [{id: 1, title: "Seed fair", area: null, kind: "video", views: 900, citizen_views: 880, official_views: 20, clicks: 7}],
};

test("every card shows the server's numbers, Indian style", () => {
  const v = repMoreRows(loaded, 7, role, kind);
  assert.equal(v.rmWalletEmpty, "");
  assert.deepEqual(v.rmWalletTiles.map((t) => t.value), ["120", "2,400", "3", "85", "4", "30 · 55"]);
  assert.deepEqual(v.rmPoints.map((p) => p.label + " " + p.value), ["Points given · Referral reward +4,250", "Points given · Adjustment -40", "Points in all wallets now 51,230"]);
  assert.deepEqual(v.rmAreas.map((r) => r.name + " " + r.refs + " " + r.indent), ["Guntur 85 0px", "Tenali 60 20px"]);
  assert.deepEqual(v.rmTop[0], {rank: 1, name: "Suresh", who: "Village Admin · Guntur", code: "SURE2345", refs: "14", points: "1,400"});
  assert.deepEqual(v.rmBanners[0], {title: "Seed fair", where: "Everyone · Video", views: "900", citizens: "880", officials: "20", taps: "7"});
  assert.deepEqual(v.rmCanExport, {wallet: true, areas: true, top: true, banners: true});
  const c = repMoreRows({...loaded, topType: "citizen"}, 7, role, kind).rmTop[0];
  assert.equal(c.who, "Citizen · Guntur");
  assert.equal(c.code, "—");
});

test("loading, not on the server yet, nothing in the period, and no permission", () => {
  const loading = repMoreRows({top: {}, topType: "official", hidden: []}, 30, role, kind);
  assert.equal(loading.rmWalletEmpty, "Loading…");
  assert.equal(loading.rmTopEmpty, "Loading…");
  const soon = repMoreRows({wallet: null, areas: null, top: {official: null}, topType: "official", banners: null, hidden: ["banners"]}, 30, role, kind);
  assert.equal(soon.rmWalletEmpty, SOON);
  assert.equal(soon.rmAreasEmpty, SOON);
  assert.equal(soon.rmTopEmpty, SOON);
  assert.equal(soon.rmBannersShow, false, "403: the card is left out");
  assert.deepEqual(soon.rmCanExport, {wallet: false, areas: false, top: false, banners: false});
  const none = repMoreRows({...loaded, areas: [], top: {official: []}, banners: []}, 90, role, kind);
  assert.equal(none.rmAreasEmpty, "Nothing in the last 90 days.");
  assert.equal(none.rmBannersEmpty, "No banners ran in the last 90 days.");
});
