import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/PageHeader";
import { InquiriesTable } from "@/components/inquiries/InquiriesTable";
import { inquiryWhere, overdueSince } from "@/lib/inquiry-filters";
import { labelFor, SOURCE_LABELS, USE_CASES, CHANNELS } from "@/lib/inquiry-labels";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Inquiries" };
export const dynamic = "force-dynamic";

const PER_PAGE = 30;

export default async function InquiriesPage(props: PageProps<"/inquiries">) {
  const sp = await props.searchParams;
  const one = (key: string) => {
    const v = sp[key];
    return Array.isArray(v) ? v[0] : v;
  };

  const status = one("status");
  const page = Math.max(1, Number(one("page")) || 1);

  const now = new Date();
  const overdue = overdueSince(now);
  const filters = inquiryWhere(
    {
      q: one("q"),
      channel: one("channel"),
      purpose: one("purpose"),
      due: one("due"),
      waiting: one("waiting"),
    },
    now,
  );
  const where = {
    AND: [filters, status ? { status: status as never } : {}],
  };

  const [rows, total, counts, waiting] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
      select: {
        id: true,
        ref: true,
        status: true,
        source: true,
        name: true,
        company: true,
        phone: true,
        useCase: true,
        neededBy: true,
        channel: true,
        totalEstimate: true,
        createdAt: true,
        items: { select: { productNameSnapshot: true, quantity: true } },
      },
    }),
    prisma.inquiry.count({ where }),
    // Same filters, so the numbers on the status tabs match the list.
    prisma.inquiry.groupBy({
      by: ["status"],
      where: filters,
      _count: { _all: true },
    }),
    prisma.inquiry.count({
      where: { status: "NEW", createdAt: { lte: overdue } },
    }),
  ]);

  return (
    <>
      <PageHeader
        title="Inquiries"
        description="Every brief sent from the website. Questions sent through a plain WhatsApp link are not listed here."
      />
      <InquiriesTable
        inquiries={rows.map((r) => ({
          id: r.id,
          ref: r.ref,
          status: r.status,
          source: SOURCE_LABELS[r.source],
          name: r.name,
          company: r.company,
          phone: r.phone,
          purpose: labelFor(USE_CASES, r.useCase),
          channel: labelFor(CHANNELS, r.channel),
          neededBy: r.neededBy?.toISOString() ?? null,
          overdue: r.status === "NEW" && r.createdAt <= overdue,
          totalEstimate: r.totalEstimate?.toNumber() ?? null,
          createdAt: r.createdAt.toISOString(),
          summary: r.items
            .map((i) =>
              i.quantity.isZero()
                ? i.productNameSnapshot
                : `${i.productNameSnapshot} ×${i.quantity.toString()}`,
            )
            .join(", "),
        }))}
        total={total}
        waiting={waiting}
        page={page}
        perPage={PER_PAGE}
        statusCounts={Object.fromEntries(counts.map((c) => [c.status, c._count._all]))}
      />
    </>
  );
}
