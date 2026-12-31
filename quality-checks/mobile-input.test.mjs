import assert from "node:assert/strict";
import { test } from "node:test";
import { tenDigits } from "../src/shared/mobile.ts";

test("a mobile number field never holds more than ten digits", () => {
  assert.equal(tenDigits("98765432101"), "9876543210");
  assert.equal(tenDigits("98765-abc"), "98765");
});

test("a pasted +91, 91 or 0 is dropped, not the end of the number", () => {
  for (const raw of ["+91 98765 43210", "919876543210", "09876543210"]) assert.equal(tenDigits(raw), "9876543210", raw);
  assert.equal(tenDigits("9198765432"), "9198765432", "ten digits starting with 91 are a number of their own");
});
