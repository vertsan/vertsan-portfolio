import crypto from "node:crypto";
import { createFileRoute } from "@tanstack/react-router";
import { desc, eq } from "drizzle-orm";
import { getDb } from "#/db";
import { projectInquiries, serviceCategories, services } from "#/db/schema";
import { hasAdminSession, unauthorizedResponse } from "#/lib/admin/server-auth";
import { inquiryInputSchema } from "#/lib/inquiry-validation";

const inquiryStatuses = [
	"inquiry",
	"under_review",
	"quotation_sent",
	"approved",
	"archived",
] as const;
const recentSubmissions = new Map<string, number[]>();
const RATE_LIMIT_WINDOW = 60 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;

function clientKey(request: Request): string {
	return (
		request.headers.get("x-nf-client-connection-ip") ||
		request.headers.get("x-real-ip") ||
		"unknown"
	);
}

function isRateLimited(key: string): boolean {
	const now = Date.now();
	const recent = (recentSubmissions.get(key) ?? []).filter(
		(time) => now - time < RATE_LIMIT_WINDOW,
	);
	if (recent.length >= MAX_SUBMISSIONS_PER_WINDOW) {
		recentSubmissions.set(key, recent);
		return true;
	}
	recent.push(now);
	recentSubmissions.set(key, recent);
	return false;
}

function newReference(): string {
	return `VS-${new Date().getFullYear()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export const Route = createFileRoute("/api/inquiries")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				if (!hasAdminSession(request)) return unauthorizedResponse();
				try {
					const db = getDb();
					const [items, categories, catalogServices] = await Promise.all([
						db
							.select()
							.from(projectInquiries)
							.orderBy(desc(projectInquiries.createdAt))
							.limit(250),
						db
							.select({
								id: serviceCategories.id,
								name: serviceCategories.name,
							})
							.from(serviceCategories),
						db.select({ id: services.id, name: services.name }).from(services),
					]);
					const categoryNames = new Map(
						categories.map((category) => [category.id, category.name]),
					);
					const serviceNames = new Map(
						catalogServices.map((service) => [service.id, service.name]),
					);
					return Response.json({
						items: items.map((item) => ({
							...item,
							categoryName: item.categoryId
								? (categoryNames.get(item.categoryId) ?? null)
								: null,
							serviceName: item.serviceId
								? (serviceNames.get(item.serviceId) ?? null)
								: null,
						})),
					});
				} catch (error) {
					console.error("Inquiry list failed:", error);
					return Response.json(
						{ error: "Could not load inquiries" },
						{ status: 503 },
					);
				}
			},
			POST: async ({ request }) => {
				const key = clientKey(request);
				if (isRateLimited(key))
					return Response.json(
						{ error: "Too many requests. Please try again later." },
						{ status: 429 },
					);
				try {
					const body = await request.json();
					const parsed = inquiryInputSchema.safeParse(body);
					if (!parsed.success) {
						return Response.json(
							{
								error: "Please check the required fields and try again.",
								fields: parsed.error.flatten().fieldErrors,
							},
							{ status: 400 },
						);
					}
					const data = parsed.data;
					if (data.companyWebsite)
						return Response.json(
							{ success: true, reference: newReference() },
							{ status: 201 },
						);
					const db = getDb();
					let categoryId = data.categoryId || null;
					if (categoryId) {
						const [category] = await db
							.select({
								id: serviceCategories.id,
								isActive: serviceCategories.isActive,
							})
							.from(serviceCategories)
							.where(eq(serviceCategories.id, categoryId))
							.limit(1);
						if (!category?.isActive)
							return Response.json(
								{
									error:
										"The selected service category is no longer available.",
								},
								{ status: 400 },
							);
					}
					if (data.serviceId) {
						const [service] = await db
							.select({
								id: services.id,
								categoryId: services.categoryId,
								isActive: services.isActive,
							})
							.from(services)
							.where(eq(services.id, data.serviceId))
							.limit(1);
						if (!service?.isActive)
							return Response.json(
								{ error: "The selected service is no longer available." },
								{ status: 400 },
							);
						if (categoryId && categoryId !== service.categoryId)
							return Response.json(
								{
									error:
										"The selected service does not belong to that category.",
								},
								{ status: 400 },
							);
						categoryId = service.categoryId;
					}
					const features = [
						...new Set(
							data.features
								.split(/[\n,]/)
								.map((feature) => feature.trim())
								.filter(Boolean),
						),
					].slice(0, 30);
					const values = {
						reference: newReference(),
						fullName: data.fullName,
						email: data.email.toLowerCase(),
						messenger: data.messenger || null,
						company: data.company || null,
						country: data.country,
						projectTitle: data.projectTitle,
						categoryId,
						serviceId: data.serviceId || null,
						customService: data.customService || null,
						description: data.description,
						problem: data.problem || null,
						features,
						preferredTechnologies: data.preferredTechnologies || null,
						budgetRange: data.budgetRange || null,
						currency: data.currency,
						expectedTimeline: data.expectedTimeline || null,
						preferredContactMethod: data.preferredContactMethod,
						additionalNotes: data.additionalNotes || null,
					};
					const [item] = await db
						.insert(projectInquiries)
						.values(values)
						.returning({ reference: projectInquiries.reference });
					return Response.json(
						{ success: true, reference: item.reference },
						{ status: 201 },
					);
				} catch (error) {
					console.error("Inquiry submission failed:", error);
					return Response.json(
						{
							error:
								"We could not submit your request right now. Please try again or email itsanvert@gmail.com.",
						},
						{ status: 503 },
					);
				}
			},
			PATCH: async ({ request }) => {
				if (!hasAdminSession(request)) return unauthorizedResponse();
				try {
					const body = (await request.json()) as {
						id?: string;
						status?: string;
					};
					if (
						!body.id ||
						!inquiryStatuses.includes(
							body.status as (typeof inquiryStatuses)[number],
						)
					) {
						return Response.json(
							{ error: "Valid inquiry ID and status are required" },
							{ status: 400 },
						);
					}
					const [item] = await getDb()
						.update(projectInquiries)
						.set({
							status: body.status as (typeof inquiryStatuses)[number],
							updatedAt: new Date(),
						})
						.where(eq(projectInquiries.id, body.id))
						.returning({
							id: projectInquiries.id,
							status: projectInquiries.status,
						});
					if (!item)
						return Response.json(
							{ error: "Inquiry not found" },
							{ status: 404 },
						);
					return Response.json({ item });
				} catch (error) {
					console.error("Inquiry status update failed:", error);
					return Response.json(
						{ error: "Could not update inquiry" },
						{ status: 500 },
					);
				}
			},
		},
	},
});
