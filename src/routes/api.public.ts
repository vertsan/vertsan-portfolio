import { createFileRoute } from "@tanstack/react-router";
import {
	fetchAllPublicData,
	fetchPublicCollection,
	isPublicCollection,
} from "#/lib/public-data.server";

const CACHE_HEADERS = {
	"Cache-Control": "public, s-maxage=55, stale-while-revalidate=600",
};

function json(data: unknown, status = 200) {
	return Response.json(data, { status, headers: CACHE_HEADERS });
}

export const Route = createFileRoute("/api/public")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				try {
					const body = await request.json();
					const { collection } = body as { collection?: string };

					if (collection) {
						if (!isPublicCollection(collection)) {
							return Response.json(
								{ error: "Unknown collection" },
								{ status: 400 },
							);
						}
						return json(await fetchPublicCollection(collection));
					}

					return json(await fetchAllPublicData());
				} catch (err: unknown) {
					const message = err instanceof Error ? err.message : "Unknown error";
					console.error("Public API error:", err);
					return Response.json({ error: message }, { status: 500 });
				}
			},
		},
	},
});
