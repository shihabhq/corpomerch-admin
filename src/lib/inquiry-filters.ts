import type { Prisma } from "@prisma/client";

import { CHANNELS, USE_CASES } from "./inquiry-labels.ts";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
/** Bangladesh is UTC+6 all year. */
const DHAKA = 6 * HOUR;
const FRIDAY = 5;

/**
 * New inquiries received at or before this moment have waited more than one
 * working day. The office is closed on Fridays, so Friday hours do not count.
 */
export function overdueSince(now: Date): Date {
  // Shift to Dhaka so that UTC day boundaries are Dhaka's.
  let cursor = now.getTime() + DHAKA;
  let left = DAY;

  while (left > 0) {
    const startOfDay = Math.floor((cursor - 1) / DAY) * DAY;
    if (new Date(startOfDay).getUTCDay() === FRIDAY) {
      cursor = startOfDay;
      continue;
    }
    const step = Math.min(left, cursor - startOfDay);
    cursor -= step;
    left -= step;
  }
  return new Date(cursor - DHAKA);
}

/** Today in Dhaka as the UTC midnight that a DATE column uses. */
export function dhakaToday(now: Date): Date {
  return new Date(Math.floor((now.getTime() + DHAKA) / DAY) * DAY);
}

export const DUE_OPTIONS: Record<string, string> = {
  "7": "Needed within 7 days",
  "30": "Needed within 30 days",
  later: "Needed later",
  passed: "Date has passed",
  none: "No date given",
};

export interface InquiryFilters {
  q?: string;
  channel?: string;
  purpose?: string;
  due?: string;
  waiting?: string;
}

/** Shared by the list and the CSV export. Unknown values are ignored. */
export function inquiryWhere(
  { q, channel, purpose, due, waiting }: InquiryFilters,
  now: Date,
): Prisma.InquiryWhereInput {
  const and: Prisma.InquiryWhereInput[] = [];
  const text = q?.trim();

  if (text) {
    and.push({
      OR: [
        { ref: { contains: text.replace(/^#/, ""), mode: "insensitive" } },
        { name: { contains: text, mode: "insensitive" } },
        { company: { contains: text, mode: "insensitive" } },
        { phone: { contains: text } },
      ],
    });
  }
  if (channel === "unknown") and.push({ channel: null });
  else if (channel && channel in CHANNELS) and.push({ channel });

  if (purpose === "unknown") and.push({ useCase: null });
  else if (purpose && purpose in USE_CASES) and.push({ useCase: purpose });

  const today = dhakaToday(now);
  const inDays = (days: number) => new Date(today.getTime() + days * DAY);
  if (due === "7" || due === "30") {
    and.push({ neededBy: { gte: today, lte: inDays(Number(due)) } });
  } else if (due === "later") and.push({ neededBy: { gt: inDays(30) } });
  else if (due === "passed") and.push({ neededBy: { lt: today } });
  else if (due === "none") and.push({ neededBy: null });

  if (waiting === "1") {
    and.push({ status: "NEW", createdAt: { lte: overdueSince(now) } });
  }
  return and.length > 0 ? { AND: and } : {};
}
