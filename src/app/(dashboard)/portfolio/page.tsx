import type { Metadata } from "next";

import { ContentManager } from "@/components/content/ContentManager";
import { PageHeader } from "@/components/layout/PageHeader";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Portfolio" };
export const dynamic = "force-dynamic";

export default async function PortfolioAdminPage() {
  const rows = await prisma.portfolioItem.findMany({
    orderBy: [{ sortOrder: "asc" }, { eventDate: "desc" }],
  });

  return (
    <>
      <PageHeader
        title="Portfolio"
        description="Case studies shown on /portfolio. These rank well for event-supplier searches, so write them for a reader, not a checklist."
      />
      <ContentManager
        kind="portfolio"
        rows={rows.map((row) => ({
          ...row,
          eventDate: row.eventDate ? row.eventDate.toISOString() : "",
          services: row.services.join(", "),
        }))}
        title="Portfolio entry"
        emptyTitle="No case studies yet"
        emptyDescription="Write up a recent event: what it was, what you supplied and in what quantities."
        defaults={{ status: "DRAFT", isFeatured: false, clientApproved: false }}
        fields={[
          {
            name: "title",
            label: "Title",
            type: "text",
            required: true,
            inList: true,
          },
          {
            name: "slug",
            label: "Slug",
            type: "text",
            hint: "Leave blank to generate from the title.",
          },
          { name: "client", label: "Client", type: "text", inList: true },
          {
            name: "clientApproved",
            label: "Client agreed to be named",
            type: "switch",
            hint: "While this is off, the website leaves the client's name out.",
          },
          {
            name: "industry",
            label: "Industry",
            type: "text",
            placeholder: "Consumer goods",
          },
          {
            name: "services",
            label: "What we did",
            type: "text",
            placeholder: "Sourcing, branding, packing",
            hint: "Separate with commas.",
          },
          {
            name: "quantityNote",
            label: "Quantity",
            type: "text",
            placeholder: "1,200 kits",
            hint: "The real figure only.",
          },
          {
            name: "leadTimeNote",
            label: "Time taken",
            type: "text",
            placeholder: "9 working days",
            hint: "The real figure only.",
          },
          {
            name: "eventType",
            label: "Event type",
            type: "text",
            placeholder: "Career fair",
          },
          { name: "eventDate", label: "Event date", type: "date" },
          { name: "summary", label: "Summary", type: "textarea", wide: true },
          {
            name: "description",
            label: "Full write-up",
            type: "textarea",
            wide: true,
          },
          {
            name: "seoTitle",
            label: "Google title",
            type: "text",
            wide: true,
            hint: "Under 60 characters, without the company name. Leave blank to use the title above.",
          },
          {
            name: "seoDescription",
            label: "Google description",
            type: "textarea",
            wide: true,
            hint: "120 to 155 characters. Leave blank to use the summary.",
          },
          {
            name: "coverPath",
            label: "Cover image path",
            type: "text",
            wide: true,
          },
          {
            name: "status",
            label: "Status",
            type: "select",
            inList: true,
            options: [
              { value: "DRAFT", label: "Draft" },
              { value: "PUBLISHED", label: "Published" },
              { value: "ARCHIVED", label: "Archived" },
            ],
          },
          { name: "isFeatured", label: "Show on the homepage", type: "switch" },
          { name: "sortOrder", label: "Sort order", type: "number" },
        ]}
      />
    </>
  );
}
