import assert from "node:assert/strict";
import { test } from "node:test";

import { LIVE_STOREFRONT, resolveStorefrontUrl } from "./storefront-url.ts";

test("every form of the live domain becomes https www", () => {
  for (const raw of [
    "http://corpomerch.com",
    "https://corpomerch.com/",
    "https://www.corpomerch.com/",
    " https://CorpoMerch.com ",
  ]) {
    assert.equal(resolveStorefrontUrl(raw), LIVE_STOREFRONT);
  }
});

test("local and preview addresses are kept, unusable ones are null", () => {
  assert.equal(
    resolveStorefrontUrl("http://localhost:3000/"),
    "http://localhost:3000"
  );
  assert.equal(
    resolveStorefrontUrl("https://x.vercel.app"),
    "https://x.vercel.app"
  );
  assert.equal(
    resolveStorefrontUrl("https://notcorpomerch.com"),
    "https://notcorpomerch.com"
  );
  assert.equal(resolveStorefrontUrl(""), null);
  assert.equal(resolveStorefrontUrl("corpomerch"), null);
});
