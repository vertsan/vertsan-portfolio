import {
	type AnyTextAdapter,
	type ChatStream,
	chat,
	maxIterations,
	streamToText,
} from "@tanstack/ai";
import { isRetryableProviderError } from "#/features/chatbot/chatbot.errors";
import { SYSTEM_PROMPT } from "#/features/chatbot/chatbot.prompt";
import type {
	ChatProvider,
	ChatProviderRunInput,
} from "#/features/chatbot/chatbot.types";

export function createAiProvider(config: {
	id: ChatProvider["id"];
	model: string;
	adapter: AnyTextAdapter;
}): ChatProvider {
	function streamResponse(input: ChatProviderRunInput): ChatStream {
		return chat({
			adapter: config.adapter as never,
			tools: input.tools as never,
			systemPrompts: [SYSTEM_PROMPT],
			agentLoopStrategy: maxIterations(5),
			messages: input.messages as never,
			abortController: input.abortController,
			threadId: input.threadId,
			runId: input.runId,
			middleware: input.middleware as never,
			context: input.context as never,
		}) as ChatStream;
	}

	return {
		id: config.id,
		model: config.model,
		streamResponse,
		async generateResponse(input: ChatProviderRunInput) {
			return streamToText(streamResponse(input) as never);
		},
		isRetryableError: isRetryableProviderError,
	};
}
