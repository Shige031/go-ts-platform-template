-- +goose Up
-- +goose StatementBegin

-- Enums
CREATE TYPE "ItemStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- Tables
CREATE TABLE "items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "status" "ItemStatus" NOT NULL DEFAULT 'DRAFT',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "items_status_created_at_idx" ON "items"("status", "created_at");

-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin

DROP TABLE "items";
DROP TYPE "ItemStatus";

-- +goose StatementEnd
