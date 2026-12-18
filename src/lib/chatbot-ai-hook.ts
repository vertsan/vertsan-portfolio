import type { InferChatMessages } from "@tanstack/ai-react";
import {
	createChatClientOptions,
	fetchServerSentEvents,
	useChat,
} from "@tanstack/ai-react";

async function chatFetchClient(input: RequestInfo | URL, init?: RequestInit) {
	const response = await fetch(input, init);
	const contentType = response.headers.get("content-type") ?? "";
	if (!response.ok && !contentType.includes("text/event-stream")) {
		const payload = (await response.json().catch(() => null)) as {
			error?: unknown;
		} | null;
		throw new Error(
			typeof payload?.error === "string"
				? payload.error
				: "The assistant is temporarily unavailable. Please try again shortly.",
		);
	}
	return response;
}

const defaultChatOptions = createChatClientOptions({
	connection: fetchServerSentEvents("/api/chat", {
		fetchClient: chatFetchClient,
	}),
});

export type PortfolioChatMessages = InferChatMessages<
	typeof defaultChatOptions
>;

export function usePortfolioChat(
	sessionId: string,
	initialMessages: PortfolioChatMessages = [],
) {
	const chatOptions = createChatClientOptions({
		connection: fetchServerSentEvents("/api/chat", {
			fetchClient: chatFetchClient,
		}),
		forwardedProps: { sessionId },
		initialMessages: initialMessages as never,
	});

	return useChat(chatOptions);
}
