import {
	chatParamsFromRequestBody,
	defineChatMiddleware,
	EventType,
	type StreamChunk,
	toServerSentEventsResponse,
} from "@tanstack/ai";

import {
	CHAT_LIMITS,
	CHAT_QUOTA_MESSAGE,
	CHAT_UNAVAILABLE_MESSAGE,
} from "#/features/chatbot/chatbot.constants";
import {
	ChatRateLimitError,
	getErrorMessage,
	isQuotaError,
	toPublicProviderMessage,
} from "#/features/chatbot/chatbot.errors";
import type { ValidatedChatRequest } from "#/features/chatbot/chatbot.schema";
import { chatbotTools } from "#/features/chatbot/chatbot.tools";
import type {
	ChatPersistenceContext,
	ChatProvider,
	ChatProviderRunInput,
} from "#/features/chatbot/chatbot.types";
import { getChatProviders } from "#/features/chatbot/lib/providers";
import { createChatRepository } from "#/repositories/chat.repository";

function runErrorChunk(
	threadId: string,
	runId: string,
	message: string,
): StreamChunk {
	return {
		type: EventType.RUN_ERROR,
		threadId,
		runId,
		message,
		code: "CHAT_ERROR",
		timestamp: Date.now(),
	} as StreamChunk;
}

/** Try each free provider until text starts; never restart after partial output. */
async function* streamWithFallback(
	providers: ChatProvider[],
	input: ChatProviderRunInput,
): AsyncGenerator<StreamChunk> {
	let lastError: unknown = new Error(CHAT_UNAVAILABLE_MESSAGE);

	for (const provider of providers) {
		let contentStarted = false;
		let buffered: StreamChunk[] = [];

		try {
			for await (const chunk of provider.streamResponse(input)) {
				if (chunk.type === EventType.RUN_ERROR) {
					if (contentStarted) {
						yield runErrorChunk(
							input.threadId,
							input.runId,
							toPublicProviderMessage(chunk),
						);
						return;
					}
					throw new Error(getErrorMessage(chunk));
				}

				buffered.push(chunk);
				if (chunk.type === EventType.TEXT_MESSAGE_CONTENT) {
					contentStarted = true;
					yield* buffered;
					buffered = [];
				}
			}

			if (!contentStarted && buffered.length > 0) yield* buffered;
			return;
		} catch (error) {
			if (contentStarted) {
				yield runErrorChunk(
					input.threadId,
					input.runId,
					toPublicProviderMessage(error),
				);
				return;
			}
			lastError = error;
			if (!provider.isRetryableError(error)) break;
		}
	}

	yield runErrorChunk(
		input.threadId,
		input.runId,
		isQuotaError(lastError) ? CHAT_QUOTA_MESSAGE : CHAT_UNAVAILABLE_MESSAGE,
	);
}

export function createChatService() {
	const repo = createChatRepository();

	const persistenceMiddleware = defineChatMiddleware<ChatPersistenceContext>({
		name: "portfolio-chat-persistence",
		async onFinish(ctx, info) {
			const content = info.content.trim();
			if (!content) return;
			await repo.addMessage(ctx.context.conversationId, "assistant", content);
		},
	});

	async function createStream(
		validated: ValidatedChatRequest,
		abortController: AbortController,
	) {
		await repo.checkRateLimit(
			validated.sessionId,
			CHAT_LIMITS.rateLimit,
			CHAT_LIMITS.rateLimitWindowMs,
		);

		const conversation = await repo.getOrCreateConversation(
			validated.sessionId,
		);
		await repo.addMessage(
			validated.sessionId,
			"user",
			validated.latestUserText,
		);

		const params = await chatParamsFromRequestBody(validated.body);
		const providers = getChatProviders();

		const input: ChatProviderRunInput = {
			messages: params.messages,
			tools: chatbotTools as never,
			abortController,
			threadId: params.threadId,
			runId: params.runId,
			middleware: [persistenceMiddleware],
			context: { conversationId: conversation.id },
		};

		return streamWithFallback(providers, input);
	}

	async function getHistory(sessionId: string) {
		const messages = await repo.listMessages(
			sessionId,
			CHAT_LIMITS.maxHistoryMessages,
		);
		return messages.map((message) => ({
			id: message.id,
			role: message.role,
			content: message.content,
			createdAt:
				message.createdAt instanceof Date
					? message.createdAt.toISOString()
					: String(message.createdAt),
		}));
	}

	async function clearHistory(sessionId: string) {
		await repo.clearConversation(sessionId);
	}

	return { createStream, getHistory, clearHistory };
}

export { ChatRateLimitError, toServerSentEventsResponse };
