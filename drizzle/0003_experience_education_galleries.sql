ALTER TABLE "education" ADD COLUMN "degree" text;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "field_of_study" text;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "location" text;--> statement-breakpoint
ALTER TABLE "education" ADD COLUMN "gallery" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "jobs" ADD COLUMN "gallery" jsonb DEFAULT '[]'::jsonb NOT NULL;