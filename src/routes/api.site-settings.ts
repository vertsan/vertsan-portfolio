import { createFileRoute } from "@tanstack/react-router";
import { hasAdminSession, unauthorizedResponse } from "#/lib/admin/server-auth";
import { createSiteSettingsService } from "#/services/site-settings.service";

export const Route = createFileRoute("/api/site-settings")({
	server: {
		handlers: {
			GET: async () => {
				try {
					const service = createSiteSettingsService();
					const settings = await service.getThemeSettings();
					return Response.json(settings, {
						headers: { "Cache-Control": "no-store" },
					});
				} catch (err: unknown) {
					const message = err instanceof Error ? err.message : "Unknown error";
					console.error("Site settings GET error:", err);
					return Response.json({ error: message }, { status: 500 });
				}
			},
			POST: async ({ request }) => {
				if (!hasAdminSession(request)) return unauthorizedResponse();

				try {
					const body = (await request.json()) as {
						christmasEnabled?: unknown;
					};

					if (
						body.christmasEnabled !== undefined &&
						typeof body.christmasEnabled !== "boolean"
					) {
						return Response.json(
							{ error: "christmasEnabled must be a boolean" },
							{ status: 400 },
						);
					}

					const service = createSiteSettingsService();
					const settings = await service.updateThemeSettings({
						christmasEnabled:
							typeof body.christmasEnabled === "boolean"
								? body.christmasEnabled
								: undefined,
					});

					return Response.json(settings);
				} catch (err: unknown) {
					const code =
						(err as { code?: string; cause?: { code?: string } })?.code ??
						(err as { cause?: { code?: string } })?.cause?.code;
					if (code === "42P01") {
						return Response.json(
							{
								error:
									"site_settings table is missing. Run `npm run db:push` (or apply migrations), then try again.",
							},
							{ status: 503 },
						);
					}
					const message = err instanceof Error ? err.message : "Unknown error";
					console.error("Site settings POST error:", err);
					return Response.json({ error: message }, { status: 500 });
				}
			},
		},
	},
});
