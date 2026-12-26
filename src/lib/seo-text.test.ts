import assert from "node:assert/strict";
import { test } from "node:test";

import { fillPriceToken, hasTypedPrice } from "./seo-text.ts";

test("{price} is filled, and is null when there is no price", () => {
  assert.equal(fillPriceToken("Mug from {price}", "৳200"), "Mug from ৳200");
  assert.equal(fillPriceToken("Mug from {price}", null), null);
  assert.equal(fillPriceToken("Gift box", null), "Gift box");
});

test("typed taka amounts are recognised", () => {
  for (const text of [
    "from ৳200",
    "Tk 30",
    "Tk. 30",
    "BDT 1,200",
    "200 taka",
    "200/- each",
    "৳ ২০০",
  ]) {
    assert.ok(hasTypedPrice(text), text);
  }
});

test("other numbers are not", () => {
  for (const text of [
    "from {price}",
    "MOQ 50 pcs",
    "350ml mug",
    "A5 notebook, 80 pages",
    "",
    null,
  ]) {
    assert.ok(!hasTypedPrice(text), String(text));
  }
});
