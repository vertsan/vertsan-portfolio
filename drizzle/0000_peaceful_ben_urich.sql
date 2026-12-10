-- Additive service marketplace tables. Existing portfolio tables are intentionally left untouched.
CREATE TABLE "service_categories" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT "service_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "services" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "category_id" uuid NOT NULL,
  "slug" text NOT NULL,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "starting_price_usd" integer,
  "starting_price_khr" integer,
  "pricing_type" text DEFAULT 'custom' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT "services_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "service_packages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "description" text NOT NULL,
  "currency" text DEFAULT 'USD' NOT NULL,
  "price" integer,
  "pricing_type" text DEFAULT 'custom' NOT NULL,
  "features" text[] DEFAULT '{}' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "is_active" boolean DEFAULT true NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "project_inquiries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "reference" text NOT NULL,
  "full_name" text NOT NULL,
  "email" text NOT NULL,
  "messenger" text,
  "company" text,
  "country" text NOT NULL,
  "project_title" text NOT NULL,
  "category_id" uuid,
  "service_id" uuid,
  "custom_service" text,
  "description" text NOT NULL,
  "problem" text,
  "features" text[] DEFAULT '{}' NOT NULL,
  "preferred_technologies" text,
  "budget_range" text,
  "currency" text DEFAULT 'USD' NOT NULL,
  "expected_timeline" text,
  "preferred_contact_method" text DEFAULT 'email' NOT NULL,
  "additional_notes" text,
  "status" text DEFAULT 'inquiry' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT "project_inquiries_reference_unique" UNIQUE("reference")
);
--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION;
--> statement-breakpoint
ALTER TABLE "project_inquiries" ADD CONSTRAINT "project_inquiries_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE SET NULL ON UPDATE NO ACTION;
--> statement-breakpoint
ALTER TABLE "project_inquiries" ADD CONSTRAINT "project_inquiries_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE SET NULL ON UPDATE NO ACTION;
--> statement-breakpoint
CREATE INDEX "service_categories_active_order_idx" ON "service_categories" USING btree ("is_active", "sort_order");
--> statement-breakpoint
CREATE INDEX "services_category_active_order_idx" ON "services" USING btree ("category_id", "is_active", "sort_order");
--> statement-breakpoint
CREATE INDEX "service_packages_active_order_idx" ON "service_packages" USING btree ("is_active", "sort_order");
--> statement-breakpoint
CREATE INDEX "project_inquiries_status_created_idx" ON "project_inquiries" USING btree ("status", "created_at");
--> statement-breakpoint
CREATE INDEX "project_inquiries_email_idx" ON "project_inquiries" USING btree ("email");
--> statement-breakpoint
INSERT INTO "service_categories" ("id", "slug", "name", "description", "sort_order") VALUES
  ('10000000-0000-4000-8000-000000000001', 'web-development', 'Web Development', 'Business websites, web apps, portals, and content-driven experiences.', 10),
  ('10000000-0000-4000-8000-000000000002', 'ecommerce-development', 'E-commerce Development', 'Online stores, marketplace experiences, payments, and order workflows.', 20),
  ('10000000-0000-4000-8000-000000000003', 'mobile-app-development', 'Mobile Application Development', 'Android, iOS, and cross-platform mobile products connected to your services.', 30),
  ('10000000-0000-4000-8000-000000000004', 'custom-software', 'Custom Software Development', 'Practical business systems shaped around your team and operations.', 40),
  ('10000000-0000-4000-8000-000000000005', 'api-system-integration', 'API & System Integration', 'Reliable integrations, APIs, automation, and data exchange.', 50),
  ('10000000-0000-4000-8000-000000000006', 'uiux-consulting', 'UI/UX & Technical Consulting', 'Design implementation, architecture guidance, optimization, and ongoing care.', 60);
--> statement-breakpoint
INSERT INTO "services" ("category_id", "slug", "name", "description", "sort_order") VALUES
  ('10000000-0000-4000-8000-000000000001', 'business-websites', 'Business & corporate websites', 'Professional websites that explain your offer, build trust, and help customers take action.', 10),
  ('10000000-0000-4000-8000-000000000001', 'portfolio-websites', 'Portfolio websites', 'Personal and professional portfolios for showcasing your work and expertise.', 20),
  ('10000000-0000-4000-8000-000000000001', 'landing-pages', 'Landing pages', 'Focused campaign and product pages designed around a clear conversion goal.', 30),
  ('10000000-0000-4000-8000-000000000001', 'web-applications', 'Web applications', 'Interactive browser-based products for customers, teams, and business workflows.', 40),
  ('10000000-0000-4000-8000-000000000001', 'admin-dashboards', 'Admin dashboards', 'Purpose-built workspaces for managing data, operations, and business activity.', 50),
  ('10000000-0000-4000-8000-000000000001', 'customer-portals', 'Customer portals', 'Secure, useful self-service spaces for your customers and partners.', 60),
  ('10000000-0000-4000-8000-000000000001', 'cms-development', 'CMS development', 'Content management tools that let your team update the site without developer help.', 70),
  ('10000000-0000-4000-8000-000000000002', 'online-shopping-websites', 'Online shopping websites', 'Customer-friendly stores with product discovery, checkout, and order management.', 10),
  ('10000000-0000-4000-8000-000000000002', 'multi-vendor-marketplaces', 'Multi-vendor marketplaces', 'Marketplace platforms connecting multiple sellers with a consistent buyer experience.', 20),
  ('10000000-0000-4000-8000-000000000002', 'digital-product-stores', 'Digital product stores', 'Sell and deliver downloads, memberships, or other digital products online.', 30),
  ('10000000-0000-4000-8000-000000000002', 'game-top-up-platforms', 'Game top-up platforms', 'Digital top-up storefronts with clear product selection and order flows.', 40),
  ('10000000-0000-4000-8000-000000000002', 'payment-gateway-integration', 'Payment gateway integration', 'Connect suitable local or international payment services to your customer journey.', 50),
  ('10000000-0000-4000-8000-000000000002', 'inventory-order-management', 'Inventory & order management', 'Track stock, orders, and fulfillment from a centralized operational workspace.', 60),
  ('10000000-0000-4000-8000-000000000003', 'android-applications', 'Android applications', 'Native Android experiences tailored to your users and product requirements.', 10),
  ('10000000-0000-4000-8000-000000000003', 'ios-applications', 'iOS applications', 'Polished iPhone and iPad apps with thoughtful flows and maintainable foundations.', 20),
  ('10000000-0000-4000-8000-000000000003', 'cross-platform-applications', 'Cross-platform applications', 'Mobile products that reach multiple platforms from a shared codebase.', 30),
  ('10000000-0000-4000-8000-000000000003', 'flutter-applications', 'Flutter applications', 'Flutter app delivery for teams seeking a consistent cross-platform experience.', 40),
  ('10000000-0000-4000-8000-000000000003', 'api-integrated-mobile-apps', 'API-integrated mobile apps', 'Mobile applications connected securely to your APIs and existing services.', 50),
  ('10000000-0000-4000-8000-000000000004', 'business-management-systems', 'Business management systems', 'Centralize the day-to-day tools and data your team needs to operate.', 10),
  ('10000000-0000-4000-8000-000000000004', 'erp-systems', 'ERP systems', 'Connect important business processes and information in one tailored system.', 20),
  ('10000000-0000-4000-8000-000000000004', 'crm-systems', 'CRM systems', 'Organize customer relationships, sales activity, and follow-up workflows.', 30),
  ('10000000-0000-4000-8000-000000000004', 'hr-management-systems', 'HR management systems', 'Support employee records, HR processes, and team administration.', 40),
  ('10000000-0000-4000-8000-000000000004', 'school-management-systems', 'School management systems', 'Bring academic, administrative, and communication workflows together.', 50),
  ('10000000-0000-4000-8000-000000000004', 'pos-systems', 'POS systems', 'Point-of-sale workflows for recording sales and coordinating daily operations.', 60),
  ('10000000-0000-4000-8000-000000000004', 'attendance-management-systems', 'Attendance management systems', 'Manage attendance records, schedules, and reporting for your organization.', 70),
  ('10000000-0000-4000-8000-000000000004', 'booking-reservation-systems', 'Booking & reservation systems', 'Let customers discover availability and request or manage bookings online.', 80),
  ('10000000-0000-4000-8000-000000000005', 'rest-api-development', 'REST API development', 'Well-structured APIs that let your applications and services communicate.', 10),
  ('10000000-0000-4000-8000-000000000005', 'third-party-api-integration', 'Third-party API integration', 'Connect external platforms and services to your existing product workflows.', 20),
  ('10000000-0000-4000-8000-000000000005', 'payment-integration', 'Payment integration', 'Integrate payment options around supported providers and verified transactions.', 30),
  ('10000000-0000-4000-8000-000000000005', 'database-integration', 'Database integration', 'Connect data sources with reliable, consistent application workflows.', 40),
  ('10000000-0000-4000-8000-000000000005', 'automation-webhooks', 'Automation & webhooks', 'Reduce repetitive work with event-based integrations and workflow automation.', 50),
  ('10000000-0000-4000-8000-000000000006', 'ui-ux-implementation', 'UI/UX implementation', 'Turn clear designs into responsive, accessible product interfaces.', 10),
  ('10000000-0000-4000-8000-000000000006', 'database-architecture', 'Database architecture', 'Plan structured, maintainable data foundations for your application.', 20),
  ('10000000-0000-4000-8000-000000000006', 'system-architecture', 'System architecture', 'Make informed technical decisions around product structure and growth.', 30),
  ('10000000-0000-4000-8000-000000000006', 'software-optimization', 'Software optimization', 'Improve performance, maintainability, and reliability in an existing product.', 40),
  ('10000000-0000-4000-8000-000000000006', 'technical-consultation', 'Technical consultation', 'Get practical technical guidance for product decisions and delivery planning.', 50),
  ('10000000-0000-4000-8000-000000000006', 'system-maintenance', 'Existing system maintenance', 'Keep existing software healthy with focused fixes, updates, and support.', 60);
--> statement-breakpoint
INSERT INTO "service_packages" ("name", "description", "currency", "pricing_type", "features", "sort_order") VALUES
  ('Starter', 'A focused first release for a clear, small web presence.', 'USD', 'custom', ARRAY['Landing page or simple website', 'Responsive layout', 'Contact and inquiry flow'], 10),
  ('Professional', 'A richer business presence or a practical web application.', 'USD', 'custom', ARRAY['Multi-page website or web app', 'Content and data workflows', 'Integration planning'], 20),
  ('Business', 'A tailored business system or e-commerce experience.', 'USD', 'custom', ARRAY['Custom operational workflows', 'Role-aware interface planning', 'Launch and handover support'], 30),
  ('Enterprise', 'Complex applications, integrations, and phased delivery.', 'USD', 'custom', ARRAY['Discovery and technical architecture', 'Phased milestones', 'Integration and support planning'], 40);
