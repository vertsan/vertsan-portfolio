import { createGeminiChat } from "@tanstack/ai-gemini";
import { createOpenaiChatCompletions } from "@tanstack/ai-openai";

import {
	CHAT_NOT_CONFIGURED_MESSAGE,
	CHAT_PROVIDER,
} from "#/features/chatbot/chatbot.constants";
import { ChatConfigurationError } from "#/features/chatbot/chatbot.errors";
import type { ChatProvider } from "#/features/chatbot/chatbot.types";

import { createAiProvider } from "./ai-provider";

function createGeminiProvider(): ChatProvider | null {
	const apiKey = process.env.GEMINI_API_KEY;
	if (!apiKey) return null;
	const model = process.env.GEMINI_MODEL || CHAT_PROVIDER.gemini.defaultModel;
	return createAiProvider({
		id: CHAT_PROVIDER.gemini.id,
		model,
		adapter: createGeminiChat(model as never, apiKey),
	});
}

function createGroqProvider(): ChatProvider | null {
	const apiKey = process.env.GROQ_API_KEY;
	if (!apiKey) return null;
	const model = process.env.GROQ_MODEL || CHAT_PROVIDER.groq.defaultModel;
	return createAiProvider({
		id: CHAT_PROVIDER.groq.id,
		model,
		adapter: createOpenaiChatCompletions(model as never, apiKey, {
			baseURL: CHAT_PROVIDER.groq.baseUrl,
		}),
	});
}

export function getChatStatus() {
	const providers = [createGeminiProvider(), createGroqProvider()].filter(
		(provider): provider is ChatProvider => provider !== null,
	);
	return {
		available: providers.length > 0,
		providers: providers.map((provider) => provider.id),
	};
}

export function getChatProviders(): ChatProvider[] {
	const { providers } = getChatStatus();
	if (providers.length === 0) {
		throw new ChatConfigurationError(CHAT_NOT_CONFIGURED_MESSAGE);
	}
	return [createGeminiProvider(), createGroqProvider()].filter(
		(provider): provider is ChatProvider => provider !== null,
	);
}
