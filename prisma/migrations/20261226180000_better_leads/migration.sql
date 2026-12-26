-- The answers from the brief, where each visitor came from, and the facts shown
-- on a case study. Additive only: every new column is empty or has a default,
-- so the website that is live now keeps working.

ALTER TYPE "InquirySource" ADD VALUE 'BRIEF';

ALTER TABLE "inquiries"
    ADD COLUMN "client_key" UUID,
    ADD COLUMN "use_case" TEXT,
    ADD COLUMN "quantity_band" TEXT,
    ADD COLUMN "needed_by" DATE,
    ADD COLUMN "budget_note" TEXT,
    ADD COLUMN "delivery_scope" TEXT,
    ADD COLUMN "artwork_ready" BOOLEAN,
    ADD COLUMN "heard_from" TEXT,
    ADD COLUMN "channel" TEXT,
    ADD COLUMN "landing_path" TEXT,
    ADD COLUMN "first_referrer" TEXT,
    ADD COLUMN "utm" JSONB;

-- One request is one row, however many times it is sent.
CREATE UNIQUE INDEX "inquiries_client_key_key" ON "inquiries"("client_key");
CREATE INDEX "inquiries_needed_by_idx" ON "inquiries"("needed_by");

ALTER TABLE "portfolio_items"
    ADD COLUMN "industry" TEXT,
    ADD COLUMN "services" TEXT[] DEFAULT ARRAY[]::TEXT[],
    ADD COLUMN "quantity_note" TEXT,
    ADD COLUMN "lead_time_note" TEXT,
    ADD COLUMN "is_featured" BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN "client_approved" BOOLEAN NOT NULL DEFAULT false;

-- Case studies that are public today keep showing their client's name.
UPDATE "portfolio_items" SET "client_approved" = true WHERE "status" = 'PUBLISHED';
