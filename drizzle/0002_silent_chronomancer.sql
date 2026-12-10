ALTER TABLE "service_packages" ALTER COLUMN "pricing_type" SET DEFAULT 'custom';--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE INDEX "projects_sort_order_idx" ON "projects" USING btree ("sort_order","start_date");