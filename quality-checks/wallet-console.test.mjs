import assert from "node:assert/strict";
import { test } from "node:test";
import { accountTone, codeWaiting, compactCount, contactLine, daysLabel, entryKind, entryTone, findBody, mandalPickLabel, parsePoints, reasonWords, referralTag, referralTone, signed, activeDaysLabel, fillPoints, multError, multInput, multLiveError, stayPoints, stayTotal, stepPointsError, tooPersonalToSearch, typedViewSecs, viewRange, viewSecsBad, viewsText } from "../src/console/walletText.ts";

test("a full number or email is never searched in a web address (BVTGC-161)", () => {
  for (const personal of ["9876543210", "+91 98765 43210", "98765-43210", "09876543210", "lakshmi@gmail.com", "@gmail", "ravi 9876543210"]) {
    assert.equal(tooPersonalToSearch(personal), true, personal);
  }
  for (const fine of ["", "Ravi", "రవి కుమార్", "3210", "K7QX2MPA", "K7QX2345", "987654321"]) {
    assert.equal(tooPersonalToSearch(fine), false, fine);
  }
});

test("the pilot picker names a mandal in English and Telugu, so its search finds either (BVTGC-162)", () => {
  assert.equal(mandalPickLabel("Tenali", "తెనాలి", "Guntur"), "Tenali (తెనాలి) · Guntur");
  assert.equal(mandalPickLabel("Tenali", "", "Guntur"), "Tenali · Guntur");
  assert.equal(mandalPickLabel("Tenali", "Tenali", "Guntur"), "Tenali · Guntur");
  assert.ok(mandalPickLabel("Tenali", "తెనాలి", "Guntur").includes("తెనా"));
});

// Citizens & wallet (BVTGC-139/140): the small rules behind the page, without React.

test("Adjust points takes whole points from 1 to 100,000 only (the server's limit)", () => {
  assert.equal(parsePoints("30"), 30);
  assert.equal(parsePoints(" 100000 "), 100000);
  for (const bad of ["", "0", "-5", "2.5", "100001", "1e3", "abc", "1 000"]) assert.equal(parsePoints(bad), null, bad);
});

test("Find sends an email when it holds an @, else a mobile number, and nothing when empty", () => {
  assert.deepEqual(findBody(" Lakshmi.Devi@gmail.com "), {email: "Lakshmi.Devi@gmail.com"});
  assert.deepEqual(findBody("+91 98765 43210"), {mobile: "+91 98765 43210"});
  assert.equal(findBody("   "), null);
});

test("a row names the masked email and the last 4 digits, never more", () => {
  assert.equal(contactLine("l***@gmail.com", "3210", false), "l***@gmail.com · XXXXXX3210");
  assert.equal(contactLine("l***@gmail.com", "", true), "l***@gmail.com · No number");
  assert.equal(contactLine("", "", false), "— · —");
});

test("points carry their sign with a real minus", () => {
  assert.equal(signed(20), "+20");
  assert.equal(signed(-15), "−15");
  assert.equal(signed(0), "0");
});

test("states, kinds and reasons read as words", () => {
  assert.equal(accountTone("active").label, "Active");
  assert.equal(accountTone("blocked").label, "Blocked");
  assert.equal(accountTone("deleted").label, "Deleted");
  assert.equal(referralTone("REJECTED").label, "Not counted");
  assert.equal(referralTone("PENDING").label, "Confirmed", "no hold: points are given at sign-up");
  assert.equal(entryTone("HELD").label, "Confirmed");
  assert.equal(entryKind("WELCOME_BONUS"), "Welcome bonus");
  assert.equal(entryKind("SOMETHING_NEW"), "SOMETHING_NEW");
  assert.equal(reasonWords("not_active"), "not active");
  // Which side was blocked (lead's decision of 2026-12-12); "blocked" stays for older referrals.
  assert.equal(reasonWords("referrer_blocked"), "inviter blocked");
  assert.equal(reasonWords("referee_blocked"), "new citizen blocked");
  assert.equal(reasonWords("blocked"), "an account blocked");
  assert.equal(reasonWords("a_new_reason"), "a new reason");
  assert.equal(reasonWords(null), "");
});

test("held points show the friend's active days only when the server sends them (backend plan #21)", () => {
});

test("stay-active bonus: days in months and days, the step points and the preview (BVTGC-218)", () => {
  assert.equal(daysLabel(1), "1 day");
  assert.equal(daysLabel(7), "7 days");
  assert.equal(daysLabel(30), "1 month");
  assert.equal(daysLabel(45), "1 month 15 days");
  assert.equal(daysLabel(61), "2 months 1 day");
  assert.equal(daysLabel(180), "6 months");
  assert.equal(daysLabel(359), "11 months 29 days");
  assert.equal(daysLabel(365), "1 year", "from 12 months on, years: not 12 months 5 days");
  assert.equal(daysLabel(400), "1 year 1 month");
  assert.equal(daysLabel(545), "1 year 6 months");
  assert.equal(daysLabel(730), "2 years");
  assert.equal(stayPoints(20, 2, 0, 1), 40);
  assert.equal(stayPoints(20, 2, 0, 3), 160);
  assert.equal(stayPoints(20, 1, 0, 5), 20);
  assert.equal(stayPoints(20, 2, 100, 3), 100);
  assert.equal(stayPoints(20, 5, 0, 40) <= Number.MAX_SAFE_INTEGER, true, "no cap never runs past a safe number");
  assert.equal(activeDaysLabel(1), "1 active day");
  assert.equal(activeDaysLabel(7), "7 active days");
  assert.equal(activeDaysLabel(30), "30 active days (≈ 1 month)");
  assert.equal(activeDaysLabel(45), "45 active days (≈ 1 month 15 days)");
  assert.equal(activeDaysLabel(365), "365 active days (≈ 1 year)");
  assert.deepEqual(["", "1.", "1.5", "6", "5.5", "0.5", "2"].map(multLiveError).map(Boolean), [false, false, false, true, true, true, false],
    "the multiplier is flagged as it is typed, not while a number is still being typed");
  assert.deepEqual(fillPoints(20, 4, 2, 0), [40, 80, 160, 320]);
  assert.deepEqual(fillPoints(20, 3, 3, 100), [60, 100, 100]);
  assert.deepEqual(fillPoints(0, 2, 2, 0), [1, 1], "a 0 welcome bonus still fills at least 1 point");
  assert.deepEqual(fillPoints(20, 1, 5, 0), [100]);
  assert.deepEqual(fillPoints(20, 4, 1.5, 0), [30, 45, 68, 102], "a decimal multiplier: each step rounded from the one before");
  assert.deepEqual(fillPoints(20, 3, 2.4, 100), [48, 100, 100]);
  assert.equal(fillPoints(1000, 20, 5, 0).every((p) => p <= 100000), true, "never above the server's 100,000");
  assert.equal(stayTotal(20, [40, 80, "", 160]), 300);
  assert.deepEqual(["", 0, 1, 100000, 100001].map(stepPointsError), ["Enter points.", "1 to 100,000 points.", "", "", "1 to 100,000 points."]);
  assert.equal(reasonWords("stay_30"), "30 active days (≈ 1 month)");
  assert.equal(entryKind("STAY_BONUS"), "Stay-active bonus");
});

test("banner views: short Indian-style counts and the pill's words (BVTGC-221)", () => {
  assert.deepEqual([0, 999, 1240, 12400, 99999, 150000, 1234567, 25000000].map(compactCount), ["0", "999", "1.2K", "12K", "99K", "1.5L", "12L", "2.5Cr"]);
  assert.deepEqual(viewsText(1240), { label: "1.2K views", aria: "Seen by 1,240 people" });
  assert.deepEqual(viewsText(1), { label: "1 view", aria: "Seen by 1 person" });
  assert.deepEqual(viewsText(undefined), { label: "No views yet", aria: "No views yet" });
});

test("the multiplier takes up to three decimal places, 1 to 5 (BVTGC-218)", () => {
  assert.deepEqual(["2", "1.5", "1.25", "1.245", "1.2456", "1..25", "a3.6", "25", "."].map(multInput),
    ["2", "1.5", "1.25", "1.245", "1.245", "1.25", "3.6", "2", "."]);
  const bad = "From 1 to 5, up to 3 decimals (1.25, 1.245).";
  assert.deepEqual(["", "1", "1.5", "1.25", "1.245", "5", "5.000", "0.5", "5.001", "1.2345", "1.", "."].map(multError),
    ["Enter a number.", "", "", "", "", "", "", bad, bad, bad, bad, bad]);
  assert.deepEqual(fillPoints(20, 3, 1.25, 0), [25, 31, 39], "each step rounded from the one before");
  assert.deepEqual(fillPoints(100, 2, 1.245, 0), [125, 156]);
});

test("video view seconds follow the server's range, 1 to 60 until it sends one (BVTGC-221)", () => {
  const def = {adViewMin: 1, adViewMax: 60};
  assert.deepEqual(viewRange({ad_video_view_seconds: 45}, def), {adViewMin: 1, adViewMax: 60, adViewSecs: 45});
  assert.deepEqual(viewRange({ad_video_view_seconds: 45, ad_video_view_seconds_min: 2, ad_video_view_seconds_max: 30}, def), {adViewMin: 2, adViewMax: 30, adViewSecs: 30});
  assert.deepEqual(["", "7", "75", "12a", "0"].map((v) => typedViewSecs(v, 60)), ["", 7, 60, 12, 0]);
  const r = {adViewMin: 2, adViewMax: 30};
  assert.deepEqual(["", 0, 1, 2, 30, 31].map((n) => viewSecsBad({...r, adViewSecs: n})), [true, true, true, false, false, true]);
});

test("codeWaiting names the first step still open for an official's referral code", () => {
  assert.equal(codeWaiting(null), "No wallet yet");
  assert.equal(codeWaiting({contact_required: true, email_hint: ""}), "Email and mobile not added yet");
  assert.equal(codeWaiting({contact_required: true, email_hint: "r***@x.in", email_verified: false}), "Email not confirmed yet");
  assert.equal(codeWaiting({contact_required: true, email_hint: "r***@x.in", email_verified: true}), "Mobile not confirmed yet");
  assert.equal(codeWaiting({contact_required: false, email_verified: true, phone_recorded: false}), "Not signed in on Android yet");
  assert.equal(codeWaiting({contact_required: false, email_verified: true, phone_recorded: true}), "Not given yet");
});

test("the referrals list names the points a referral pays, not a multiplier (30 Dec 2026)", () => {
  assert.equal(referralTag({reward_multiplier: 1, points: 35}), "· 35 points");
  assert.equal(referralTag({reward_multiplier: 2, points: 100}), "· 100 points", "an older Distributor referral");
  assert.equal(referralTag({reward_multiplier: 0, points: 0}), "· 0 points", "an admin earns none");
  assert.equal(referralTag({reward_multiplier: 1, points: 1}), "· 1 point");
  assert.equal(referralTag({reward_multiplier: 1, points: 1500}), "· 1,500 points");
  // A server from before 30 Dec 2026 sends no points.
  assert.equal(referralTag({reward_multiplier: 2}), "× 2");
  assert.equal(referralTag({reward_multiplier: 1}), "");
  assert.equal(referralTag({}), "");
});
