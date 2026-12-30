import assert from "node:assert/strict";
import { test } from "node:test";
import { areasText, discountError, distributorReward, offerText, pointsWorth, priceError, subscriberPrice } from "../src/console/offer.ts";

// Products, subscriber discounts and the ₹ value of points (29 Dec 2026). The app and the server use the same rules.

test("points are worth ₹1 for every 10, never rounded up", () => {
  assert.equal(pointsWorth(0, 10), "₹0");
  assert.equal(pointsWorth(50, 10), "₹5");
  assert.equal(pointsWorth(45, 10), "₹4.50");
  assert.equal(pointsWorth(1234567, 10), "₹1,23,456.70");
  assert.equal(pointsWorth(20, 3), "₹6.66");
  for (const none of ["", null, undefined, 0]) assert.equal(pointsWorth(100, none), "₹10", "10 until the server sends a rate");
});

test("the Distributor's reward follows the two numbers typed in Settings", () => {
  assert.equal(distributorReward(50, 2), "Now 100 points for each new citizen. 1–10.");
  assert.equal(distributorReward(1000, 10), "Now 10,000 points for each new citizen. 1–10.");
  for (const [r, m] of [["", 2], [50, ""], [0, 2], [50, null]]) assert.equal(distributorReward(r, m), "1–10.");
});

test("a subscriber's price is rounded to the nearest rupee, half up", () => {
  assert.equal(subscriberPrice(250, 10), 225);
  assert.equal(subscriberPrice(25, 10), 23);
  assert.equal(subscriberPrice(99, 0), 99);
  assert.equal(subscriberPrice(99, 100), 0);
});

test("the offer line names the price and the discount, whichever there is", () => {
  assert.equal(offerText(250, 10), "₹250 · subscribers ₹225 (10% off)");
  assert.equal(offerText(250, 0), "₹250");
  assert.equal(offerText(null, 10), "10% off for subscribers");
  assert.equal(offerText(null, null), "");
});

test("no areas means every village", () => {
  assert.equal(areasText([]), "Every village");
  assert.equal(areasText([{level: "MANDAL", name: "Tenali"}]), "Tenali mandal");
});

test("price and discount boxes take whole numbers within the server's limits", () => {
  for (const ok of ["1", "250", "100000"]) assert.equal(priceError(ok), "", ok);
  for (const bad of ["", "0", "100001", "2.5", "-1"]) assert.notEqual(priceError(bad), "", bad);
  for (const ok of ["", "0", "100"]) assert.equal(discountError(ok), "", ok);
  for (const bad of ["101", "2.5", "x"]) assert.notEqual(discountError(bad), "", bad);
});
