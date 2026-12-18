export const CHAT_PROVIDER = {
	gemini: {
		id: "gemini" as const,
		label: "Gemini",
		defaultModel: "gemini-3.5-flash-lite",
		modelEnv: "GEMINI_MODEL",
		apiKeyEnv: "GEMINI_API_KEY",
	},
	groq: {
		id: "groq" as const,
		label: "Groq",
		defaultModel: "llama-3.3-70b-versatile",
		modelEnv: "GROQ_MODEL",
		apiKeyEnv: "GROQ_API_KEY",
		baseUrl: "https://api.groq.com/openai/v1",
	},
} as const;

export type ChatProviderId =
	(typeof CHAT_PROVIDER)[keyof typeof CHAT_PROVIDER]["id"];

export const CHAT_LIMITS = {
	maxMessages: 40,
	maxMessageChars: 2000,
	maxHistoryMessages: 30,
	rateLimit: 12,
	rateLimitWindowMs: 60_000,
	timeoutMs: 30_000,
} as const;

/** Facts confirmed from this portfolio's own content. Never add unverified claims. */
export const VERIFIED_PROFILE = {
	fullName: "Vert San",
	headline: "Software Engineer",
	summary:
		"I build accessible, scalable, and secure web and mobile applications with modern architecture and thoughtful UX.",
	email: "itsanvert@gmail.com",
	githubUrl: "https://github.com/vertsan",
	linkedinUrl: "https://linkedin.com/in/vertsan",
	telegramUrl: "https://t.me/vertsan",
	websiteUrl: "https://vertsan.netlify.app",
} as const;

export const SUGGESTED_QUESTIONS = [
	"What does Vert do?",
	"Which technologies has Vert worked with?",
	"Tell me about Vert's projects.",
	"How can I contact Vert?",
] as const;

export const CHAT_UNAVAILABLE_MESSAGE =
	"The assistant is temporarily unavailable. Please try again shortly.";
export const CHAT_QUOTA_MESSAGE =
	"The free-tier AI quota has been reached. Please try again shortly.";
export const CHAT_NOT_CONFIGURED_MESSAGE =
	"The assistant is not configured yet. Ask the site owner to add a free-tier AI provider key.";
export const CHAT_SERVICE_ERROR_MESSAGE =
	"The assistant could not start right now. Please try again shortly.";
