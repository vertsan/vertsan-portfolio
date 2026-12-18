import { createFileRoute } from "@tanstack/react-router";

import {
	CHAT_LIMITS,
	CHAT_SERVICE_ERROR_MESSAGE,
} from "#/features/chatbot/chatbot.constants";
import {
	ChatConfigurationError,
	ChatRateLimitError,
} from "#/features/chatbot/chatbot.errors";
import {
	clearRequestSchema,
	historyQuerySchema,
	type ValidatedChatRequest,
	validateChatRequest,
} from "#/features/chatbot/chatbot.schema";
import { getChatStatus } from "#/features/chatbot/lib/providers";
import {
	createChatService,
	toServerSentEventsResponse,
} from "#/services/chat.service";

export const Route = createFileRoute("/api/chat")({
	server: {
		handlers: {
			GET: async ({ request }) => {
				try {
					const { sessionId } = historyQuerySchema.parse({
						sessionId: new URL(request.url).searchParams.get("sessionId"),
					});
					const history = await createChatService().getHistory(sessionId);
					return Response.json(
						{ messages: history, ...getChatStatus() },
						{ headers: { "Cache-Control": "no-store" } },
					);
				} catch {
					return Response.json(
						{ error: "Invalid session" },
						{ status: 400, headers: { "Cache-Control": "no-store" } },
					);
				}
			},

			DELETE: async ({ request }) => {
				try {
					const body = clearRequestSchema.parse(await request.json());
					await createChatService().clearHistory(body.sessionId);
					return Response.json(
						{ ok: true },
						{ headers: { "Cache-Control": "no-store" } },
					);
				} catch {
					return Response.json(
						{ error: "Invalid request" },
						{ status: 400, headers: { "Cache-Control": "no-store" } },
					);
				}
			},

			POST: async ({ request }) => {
				if (request.signal.aborted) return new Response(null, { status: 499 });

				let validated: ValidatedChatRequest;
				try {
					validated = validateChatRequest(await request.json());
				} catch (error) {
					const message =
						error instanceof Error && error.message.length < 120
							? error.message
							: "Invalid chat request";
					return Response.json(
						{ error: message },
						{ status: 400, headers: { "Cache-Control": "no-store" } },
					);
				}

				const abortController = new AbortController();
				const timeoutId = setTimeout(
					() => abortController.abort(new Error("Chat request timed out")),
					CHAT_LIMITS.timeoutMs,
				);
				const forwardAbort = () => abortController.abort(request.signal.reason);
				request.signal.addEventListener("abort", forwardAbort, { once: true });

				const cleanup = () => {
					clearTimeout(timeoutId);
					request.signal.removeEventListener("abort", forwardAbort);
				};

				try {
					const stream = await createChatService().createStream(
						validated,
						abortController,
					);
					const managedStream = (async function* () {
						try {
							yield* stream;
						} finally {
							cleanup();
						}
					})();
					return toServerSentEventsResponse(managedStream, { abortController });
				} catch (error) {
					cleanup();
					if (error instanceof ChatRateLimitError) {
						return Response.json(
							{ error: error.message },
							{
								status: 429,
								headers: {
									"Cache-Control": "no-store",
									"Retry-After": String(error.retryAfterSeconds),
								},
							},
						);
					}
					if (error instanceof ChatConfigurationError) {
						return Response.json(
							{ error: error.message },
							{ status: 503, headers: { "Cache-Control": "no-store" } },
						);
					}
					console.error("Chat API error:", error);
					return Response.json(
						{ error: CHAT_SERVICE_ERROR_MESSAGE },
						{ status: 503, headers: { "Cache-Control": "no-store" } },
					);
				}
			},
		},
	},
});
