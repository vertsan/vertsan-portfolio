import { sql } from "drizzle-orm";
import {
	boolean,
	check,
	index,
	integer,
	jsonb,
	pgTable,
	serial,
	text,
	timestamp,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";
import type { ActivityImage } from "#/types/activity-gallery";

export type VisitorSession = typeof visitorSessions.$inferSelect;
export type ProjectVote = typeof projectVotes.$inferSelect;

export const serviceCategories = pgTable(
	"service_categories",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		slug: text("slug").notNull().unique(),
		name: text("name").notNull(),
		description: text("description").notNull().default(""),
		sortOrder: integer("sort_order").notNull().default(0),
		isActive: boolean("is_active").notNull().default(true),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("service_categories_active_order_idx").on(
			table.isActive,
			table.sortOrder,
		),
	],
);

export const services = pgTable(
	"services",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		categoryId: uuid("category_id")
			.notNull()
			.references(() => serviceCategories.id, { onDelete: "restrict" }),
		slug: text("slug").notNull().unique(),
		name: text("name").notNull(),
		description: text("description").notNull(),
		startingPriceUsd: integer("starting_price_usd"),
		startingPriceKhr: integer("starting_price_khr"),
		pricingType: text("pricing_type").notNull().default("custom"),
		sortOrder: integer("sort_order").notNull().default(0),
		isActive: boolean("is_active").notNull().default(true),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("services_category_active_order_idx").on(
			table.categoryId,
			table.isActive,
			table.sortOrder,
		),
		check(
			"services_pricing_type_check",
			sql`${table.pricingType} IN ('custom', 'starting_at', 'fixed', 'hourly')`,
		),
		check(
			"services_price_nonnegative_check",
			sql`(${table.startingPriceUsd} IS NULL OR ${table.startingPriceUsd} >= 0) AND (${table.startingPriceKhr} IS NULL OR ${table.startingPriceKhr} >= 0)`,
		),
	],
);

export const servicePackages = pgTable(
	"service_packages",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		name: text("name").notNull(),
		description: text("description").notNull(),
		currency: text("currency").notNull().default("USD"),
		price: integer("price"),
		pricingType: text("pricing_type").notNull().default("custom"),
		features: text("features").array().notNull().default([]),
		sortOrder: integer("sort_order").notNull().default(0),
		isActive: boolean("is_active").notNull().default(true),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("service_packages_active_order_idx").on(
			table.isActive,
			table.sortOrder,
		),
		check(
			"service_packages_currency_check",
			sql`${table.currency} IN ('USD', 'KHR')`,
		),
		check(
			"service_packages_pricing_type_check",
			sql`${table.pricingType} IN ('custom', 'starting_at', 'fixed')`,
		),
		check(
			"service_packages_price_nonnegative_check",
			sql`${table.price} IS NULL OR ${table.price} >= 0`,
		),
	],
);

export const projectInquiries = pgTable(
	"project_inquiries",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		reference: text("reference").notNull().unique(),
		fullName: text("full_name").notNull(),
		email: text("email").notNull(),
		messenger: text("messenger"),
		company: text("company"),
		country: text("country").notNull(),
		projectTitle: text("project_title").notNull(),
		categoryId: uuid("category_id").references(() => serviceCategories.id, {
			onDelete: "set null",
		}),
		serviceId: uuid("service_id").references(() => services.id, {
			onDelete: "set null",
		}),
		customService: text("custom_service"),
		description: text("description").notNull(),
		problem: text("problem"),
		features: text("features").array().notNull().default([]),
		preferredTechnologies: text("preferred_technologies"),
		budgetRange: text("budget_range"),
		currency: text("currency").notNull().default("USD"),
		expectedTimeline: text("expected_timeline"),
		preferredContactMethod: text("preferred_contact_method")
			.notNull()
			.default("email"),
		additionalNotes: text("additional_notes"),
		status: text("status").notNull().default("inquiry"),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("project_inquiries_status_created_idx").on(
			table.status,
			table.createdAt,
		),
		index("project_inquiries_email_idx").on(table.email),
		check(
			"project_inquiries_currency_check",
			sql`${table.currency} IN ('USD', 'KHR')`,
		),
		check(
			"project_inquiries_status_check",
			sql`${table.status} IN ('inquiry', 'under_review', 'quotation_sent', 'approved', 'archived')`,
		),
		check(
			"project_inquiries_contact_method_check",
			sql`${table.preferredContactMethod} IN ('email', 'telegram', 'whatsapp')`,
		),
	],
);

export const jobs = pgTable("jobs", {
	id: serial("id").primaryKey(),
	jobTitle: text("job_title").notNull(),
	company: text("company").notNull(),
	location: text("location").notNull(),
	summary: text("summary").notNull(),
	startDate: text("start_date").notNull(),
	endDate: text("end_date"),
	tags: text("tags").array().notNull().default([]),
	content: text("content").notNull().default(""),
	gallery: jsonb("gallery").$type<ActivityImage[]>().notNull().default([]),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const education = pgTable("education", {
	id: serial("id").primaryKey(),
	school: text("school").notNull(),
	summary: text("summary").notNull(),
	degree: text("degree"),
	fieldOfStudy: text("field_of_study"),
	location: text("location"),
	startDate: text("start_date").notNull(),
	endDate: text("end_date"),
	tags: text("tags").array().notNull().default([]),
	content: text("content").notNull().default(""),
	gallery: jsonb("gallery").$type<ActivityImage[]>().notNull().default([]),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const projects = pgTable(
	"projects",
	{
		id: serial("id").primaryKey(),
		title: text("title").notNull(),
		slug: text("slug").notNull().unique(),
		summary: text("summary").notNull(),
		status: text("status").notNull(),
		startDate: text("start_date").notNull(),
		endDate: text("end_date").notNull(),
		image: text("image"),
		link: text("link"),
		github: text("github"),
		downloadAndroid: text("download_android"),
		downloadIos: text("download_ios"),
		tags: text("tags").array().notNull().default([]),
		content: text("content").notNull().default(""),
		profit: integer("profit").notNull().default(0),
		sortOrder: integer("sort_order").notNull().default(0),
		createdAt: timestamp("created_at").notNull().defaultNow(),
		updatedAt: timestamp("updated_at").notNull().defaultNow(),
	},
	(table) => [
		index("projects_sort_order_idx").on(table.sortOrder, table.startDate),
	],
);

export const certificates = pgTable("certificates", {
	id: serial("id").primaryKey(),
	title: text("title").notNull(),
	issuer: text("issuer").notNull(),
	date: text("date").notNull(),
	summary: text("summary").notNull(),
	credentialUrl: text("credential_url"),
	tags: text("tags").array().notNull().default([]),
	content: text("content").notNull().default(""),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const technologies = pgTable("technologies", {
	id: serial("id").primaryKey(),
	category: text("category").notNull(),
	items: text("items").array().notNull().default([]),
	content: text("content").notNull().default(""),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
	id: serial("id").primaryKey(),
	username: text("username").notNull().unique(),
	password: text("password").notNull(),
	name: text("name").notNull(),
	role: text("role").notNull().default("reader"),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const oauthUsers = pgTable(
	"oauth_users",
	{
		id: serial("id").primaryKey(),
		provider: text("provider").notNull(),
		providerId: text("provider_id").notNull(),
		name: text("name").notNull(),
		email: text("email"),
		avatar: text("avatar"),
		profileUrl: text("profile_url"),
		createdAt: timestamp("created_at").notNull().defaultNow(),
		updatedAt: timestamp("updated_at").notNull().defaultNow(),
	},
	(table) => [
		uniqueIndex("oauth_provider_id_idx").on(table.provider, table.providerId),
	],
);

export const testimonials = pgTable("testimonials", {
	id: serial("id").primaryKey(),
	userId: integer("user_id")
		.notNull()
		.references(() => oauthUsers.id, { onDelete: "cascade" }),
	authorName: text("author_name").notNull(),
	authorAvatar: text("author_avatar"),
	authorProfileUrl: text("author_profile_url"),
	provider: text("provider").notNull(),
	company: text("company"),
	content: text("content").notNull(),
	approved: boolean("approved").notNull().default(true),
	createdAt: timestamp("created_at").notNull().defaultNow(),
	updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const projectVotes = pgTable(
	"project_votes",
	{
		id: serial("id").primaryKey(),
		projectSlug: text("project_slug").notNull(),
		sessionId: text("session_id").notNull(),
		value: integer("value").notNull(),
		updatedAt: timestamp("updated_at").notNull().defaultNow(),
	},
	(table) => [
		uniqueIndex("project_vote_slug_session_idx").on(
			table.projectSlug,
			table.sessionId,
		),
	],
);

export const visitorSessions = pgTable(
	"visitor_sessions",
	{
		id: serial("id").primaryKey(),
		sessionId: text("session_id").notNull(),
		name: text("name"),
		firstSeenAt: timestamp("first_seen_at").notNull().defaultNow(),
		lastSeenAt: timestamp("last_seen_at").notNull().defaultNow(),
	},
	(table) => [uniqueIndex("visitor_session_id_idx").on(table.sessionId)],
);

export const siteStats = pgTable("site_stats", {
	id: serial("id").primaryKey(),
	totalViews: integer("total_views").notNull().default(0),
	updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const visitorCountries = pgTable(
	"visitor_countries",
	{
		id: serial("id").primaryKey(),
		countryCode: text("country_code").notNull(),
		countryName: text("country_name").notNull(),
		visitors: integer("visitors").notNull().default(0),
		views: integer("views").notNull().default(0),
		lastSeenAt: timestamp("last_seen_at").notNull().defaultNow(),
	},
	(table) => [uniqueIndex("visitor_country_code_idx").on(table.countryCode)],
);

/**
 * Verified portfolio facts used by the grounded assistant. This table is
 * seeded with one row and intentionally contains no invented claims.
 */
export const portfolioProfile = pgTable("portfolio_profile", {
	id: integer("id").primaryKey().default(1),
	fullName: text("full_name").notNull(),
	headline: text("headline").notNull(),
	summary: text("summary").notNull(),
	email: text("email").notNull(),
	githubUrl: text("github_url").notNull(),
	linkedinUrl: text("linkedin_url").notNull(),
	telegramUrl: text("telegram_url").notNull(),
	websiteUrl: text("website_url").notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const chatConversations = pgTable(
	"chat_conversations",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		sessionId: text("session_id").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [uniqueIndex("chat_conversation_session_idx").on(table.sessionId)],
);

export const chatMessages = pgTable(
	"chat_messages",
	{
		id: uuid("id").defaultRandom().primaryKey(),
		conversationId: uuid("conversation_id")
			.notNull()
			.references(() => chatConversations.id, { onDelete: "cascade" }),
		role: text("role", { enum: ["user", "assistant"] }).notNull(),
		content: text("content").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
	},
	(table) => [
		index("chat_message_conversation_created_idx").on(
			table.conversationId,
			table.createdAt,
		),
	],
);

export const chatRateLimits = pgTable("chat_rate_limits", {
	sessionId: text("session_id").primaryKey(),
	windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
	count: integer("count").notNull().default(0),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
	id: integer("id").primaryKey().default(1),
	christmasEnabled: boolean("christmas_enabled").notNull().default(false),
	updatedAt: timestamp("updated_at", { withTimezone: true })
		.notNull()
		.defaultNow(),
});
