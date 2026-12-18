import { createFileRoute } from "@tanstack/react-router";

/**
 * Retired endpoint. The portfolio chatbot now uses /api/chat with
 * DB-grounded retrieval, persistence, and free-tier providers only.
 */
export const Route = createFileRoute("/api/resume-chat")({
	server: {
		handlers: {
			POST: () =>
				Response.json(
					{ error: "This endpoint has been retired. Use /api/chat." },
					{ status: 410, headers: { "Cache-Control": "no-store" } },
				),
		},
	},
});
