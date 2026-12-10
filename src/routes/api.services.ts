import { createFileRoute } from "@tanstack/react-router";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "#/db";
import { serviceCategories, servicePackages, services } from "#/db/schema";
import { hasAdminSession, unauthorizedResponse } from "#/lib/admin/server-auth";

const categoryInput = z.object({
	slug: z
		.string()
		.trim()
		.min(2)
		.max(80)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
	name: z.string().trim().min(2).max(100),
	description: z.string().trim().max(500).default(""),
	sortOrder: z.number().int().min(0).max(10000).default(0),
	isActive: z.boolean().default(true),
});
const serviceInput = z.object({
	categoryId: z.string().uuid(),
	slug: z
		.string()
		.trim()
		.min(2)
		.max(100)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
	name: z.string().trim().min(2).max(120),
	description: z.string().trim().min(10).max(1200),
	startingPriceUsd: z
		.number()
		.int()
		.min(0)
		.max(100000000)
		.nullable()
		.default(null),
	startingPriceKhr: z
		.number()
		.int()
		.min(0)
		.max(100000000000)
		.nullable()
		.default(null),
	pricingType: z
		.enum(["custom", "starting_at", "fixed", "hourly"])
		.default("custom"),
	sortOrder: z.number().int().min(0).max(10000).default(0),
	isActive: z.boolean().default(true),
});

function parsePayload<T>(schema: z.ZodType<T>, value: unknown): T | null {
	const result = schema.safeParse(value);
	return result.success ? result.data : null;
}

export const Route = createFileRoute("/api/services")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				try {
					const admin = hasAdminSession(request);
					const db = getDb();
					const [categories, allServices, packages] = await Promise.all([
						db
							.select()
							.from(serviceCategories)
							.orderBy(
								asc(serviceCategories.sortOrder),
								asc(serviceCategories.name),
							),
						db
							.select()
							.from(services)
							.orderBy(asc(services.sortOrder), asc(services.name)),
						db
							.select()
							.from(servicePackages)
							.orderBy(
								asc(servicePackages.sortOrder),
								asc(servicePackages.name),
							),
					]);
					const activeCategoryIds = new Set(
						categories
							.filter((category) => category.isActive)
							.map((category) => category.id),
					);
					return Response.json({
						categories: admin
							? categories
							: categories.filter((category) => category.isActive),
						services: admin
							? allServices
							: allServices.filter(
									(service) =>
										service.isActive &&
										activeCategoryIds.has(service.categoryId),
								),
						packages: admin
							? packages
							: packages.filter((item) => item.isActive),
					});
				} catch (error) {
					console.error("Service catalog read failed:", error);
					return Response.json(
						{ error: "Service catalog is temporarily unavailable" },
						{ status: 503 },
					);
				}
			},
			POST: async ({ request }) => {
				if (!hasAdminSession(request)) return unauthorizedResponse();
				try {
					const body = (await request.json()) as {
						action?: string;
						entity?: string;
						id?: string;
						data?: unknown;
					};
					const db = getDb();
					const table =
						body.entity === "category"
							? "category"
							: body.entity === "service"
								? "service"
								: null;
					if (!table)
						return Response.json(
							{ error: "Choose a category or service" },
							{ status: 400 },
						);
					const target = table === "category" ? serviceCategories : services;
					const validator = table === "category" ? categoryInput : serviceInput;
					if (body.action === "delete") {
						if (!body.id)
							return Response.json({ error: "Missing id" }, { status: 400 });
						if (table === "service") {
							await db
								.update(services)
								.set({ isActive: false, updatedAt: new Date() })
								.where(eq(services.id, body.id));
							return Response.json({ success: true });
						}
						const [dependent] = await db
							.select({ id: services.id })
							.from(services)
							.where(eq(services.categoryId, body.id))
							.limit(1);
						if (dependent)
							return Response.json(
								{
									error:
										"Move or archive this category's services before deleting it.",
								},
								{ status: 409 },
							);
						await db
							.delete(serviceCategories)
							.where(eq(serviceCategories.id, body.id));
						return Response.json({ success: true });
					}
					const data = parsePayload(validator, body.data);
					if (!data)
						return Response.json(
							{ error: "Please check the required fields and try again." },
							{ status: 400 },
						);
					if (body.action === "create") {
						const [item] = await db
							.insert(target)
							.values(data as never)
							.returning();
						return Response.json({ item }, { status: 201 });
					}
					if (body.action === "update") {
						if (!body.id)
							return Response.json({ error: "Missing id" }, { status: 400 });
						const [item] = await db
							.update(target)
							.set({ ...data, updatedAt: new Date() } as never)
							.where(eq(target.id, body.id))
							.returning();
						if (!item)
							return Response.json({ error: "Not found" }, { status: 404 });
						return Response.json({ item });
					}
					return Response.json({ error: "Unknown action" }, { status: 400 });
				} catch (error) {
					console.error("Service catalog update failed:", error);
					return Response.json(
						{
							error:
								"Could not save changes. Check for duplicate slugs and try again.",
						},
						{ status: 500 },
					);
				}
			},
		},
	},
});
