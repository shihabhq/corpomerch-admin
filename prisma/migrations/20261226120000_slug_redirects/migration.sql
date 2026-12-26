-- Redirects from published addresses that changed or were archived.
-- Additive only: nothing existing is altered.
CREATE TABLE "slug_redirects" (
    "id" UUID NOT NULL,
    "from_path" TEXT NOT NULL,
    "to_path" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "slug_redirects_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "slug_redirects_from_path_key" ON "slug_redirects"("from_path");

-- Deny by default, like every other table. Prisma connects as a privileged role.
ALTER TABLE "slug_redirects" ENABLE ROW LEVEL SECURITY;
