import type {
	AnyServerTool,
	ChatStream,
	ModelMessage,
	UIMessage,
} from "@tanstack/ai";

export type { ChatProviderId } from "./chatbot.constants";

export interface ChatPersistenceContext {
	conversationId: string;
}

export interface ChatProviderRunInput {
	messages: Array<UIMessage | ModelMessage>;
	tools: readonly AnyServerTool[];
	abortController: AbortController;
	threadId: string;
	runId: string;
	middleware: readonly unknown[];
	context: ChatPersistenceContext;
}

export interface ChatProvider {
	readonly id: "gemini" | "groq";
	readonly model: string;
	streamResponse(input: ChatProviderRunInput): ChatStream;
	generateResponse(input: ChatProviderRunInput): Promise<string>;
	isRetryableError(error: unknown): boolean;
}

export interface ChatHistoryMessage {
	id: string;
	role: "user" | "assistant";
	content: string;
	createdAt: string;
}
