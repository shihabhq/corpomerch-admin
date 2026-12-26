import assert from "node:assert/strict";
import { test } from "node:test";

import { dhakaToday, inquiryWhere, overdueSince } from "./inquiry-filters.ts";

const at = (local: string) => new Date(`${local}:00+06:00`);
const since = (now: string) => overdueSince(at(now)).toISOString();

test("one working day, with Friday left out", () => {
  // 30 December 2026 is a Wednesday, 1 January 2027 a Friday.
  assert.equal(since("2026-12-30T15:00"), at("2026-12-29T15:00").toISOString());
  assert.equal(since("2026-12-31T00:00"), at("2026-12-30T00:00").toISOString());
  assert.equal(since("2027-01-01T12:00"), at("2026-12-31T00:00").toISOString());
  assert.equal(since("2027-01-02T15:00"), at("2026-12-31T15:00").toISOString());
  assert.equal(since("2027-01-03T00:00"), at("2027-01-02T00:00").toISOString());
});

test("today is the date in Dhaka", () => {
  assert.equal(
    dhakaToday(at("2027-01-05T02:00")).toISOString(),
    "2027-01-05T00:00:00.000Z",
  );
});

test("filters combine, and unknown values are ignored", () => {
  const now = at("2027-01-05T12:00");
  assert.deepEqual(inquiryWhere({}, now), {});
  assert.deepEqual(inquiryWhere({ channel: "x", purpose: "y", due: "z" }, now), {});
  assert.deepEqual(
    inquiryWhere({ channel: "google", purpose: "unknown", due: "7" }, now),
    {
      AND: [
        { channel: "google" },
        { useCase: null },
        {
          neededBy: {
            gte: new Date("2027-01-05T00:00:00Z"),
            lte: new Date("2027-01-12T00:00:00Z"),
          },
        },
      ],
    },
  );
});
