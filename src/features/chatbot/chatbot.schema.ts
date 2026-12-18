import { z } from "zod";

import { CHAT_LIMITS } from "./chatbot.constants";

const SESSION_ID_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;

export const sessionIdSchema = z
	.string()
	.min(8)
	.max(128)
	.regex(SESSION_ID_PATTERN, "Invalid session id");

const chatRoleSchema = z.enum([
	"system",
	"developer",
	"user",
	"assistant",
	"tool",
	"reasoning",
	"activity",
]);

const chatMessageSchema = z.looseObject({
	id: z.string().max(120),
	role: chatRoleSchema,
	content: z.union([z.string(), z.array(z.unknown())]).optional(),
	toolCallId: z.string().max(120).optional(),
	activityType: z.string().max(80).optional(),
});

export const chatRequestSchema = z.looseObject({
	threadId: z.string().max(120),
	runId: z.string().max(120),
	parentRunId: z.string().max(120).optional(),
	messages: z.array(chatMessageSchema).min(1).max(CHAT_LIMITS.maxMessages),
	tools: z.array(z.unknown()).max(30).optional(),
	context: z.array(z.unknown()).max(30).optional(),
	state: z.unknown().optional(),
	resume: z.array(z.unknown()).max(30).optional(),
	forwardedProps: z.looseObject({
		sessionId: sessionIdSchema,
	}),
	data: z.unknown().optional(),
});

export const historyQuerySchema = z.object({
	sessionId: sessionIdSchema,
});

export const clearRequestSchema = z.object({
	sessionId: sessionIdSchema,
});

const CONTROL_CHARACTERS = new Set([
	0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
	24, 25, 26, 27, 28, 29, 30, 31, 127, 0x200b, 0x200c, 0x200d, 0x200e,
	0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2060, 0xfeff,
]);

/** Remove control/zero-width characters that are useful for prompt injection. */
export function sanitizeUserText(value: string): string {
	const cleaned = Array.from(value.replace(/\r\n?/g, "\n"))
		.filter((character) => !CONTROL_CHARACTERS.has(character.codePointAt(0) ?? 0))
		.join("");
	return cleaned.replace(/\n{4,}/g, "\n\n\n").trim();
}

function textFromPart(part: unknown): string {
	if (typeof part === "string") return part;
	if (typeof part !== "object" || part === null) return "";
	const record = part as Record<string, unknown>;
	for (const key of ["content", "text", "value"]) {
		if (typeof record[key] === "string") return record[key] as string;
	}
	return "";
}

export function extractMessageText(content: unknown): string {
	if (typeof content === "string") return content;
	if (Array.isArray(content)) return content.map(textFromPart).join("\n");
	return "";
}

function sanitizeMessageContent(content: unknown): unknown {
	if (typeof content === "string") return sanitizeUserText(content);
	if (!Array.isArray(content)) return content;
	return content.map((part) => {
		if (typeof part === "string") return sanitizeUserText(part);
		if (typeof part !== "object" || part === null) return part;
		const record = part as Record<string, unknown>;
		const next = { ...record };
		for (const key of ["content", "text", "value"]) {
			if (typeof next[key] === "string") {
				next[key] = sanitizeUserText(next[key] as string);
			}
		}
		return next;
	});
}

export interface ValidatedChatRequest {
	body: Record<string, unknown>;
	sessionId: string;
	latestUserText: string;
}

export function validateChatRequest(raw: unknown): ValidatedChatRequest {
	const parsed = chatRequestSchema.safeParse(raw);
	if (!parsed.success) {
		throw new Error("Invalid chat request");
	}

	const body = parsed.data as unknown as Record<string, unknown> & {
		messages: Array<Record<string, unknown>>;
		forwardedProps: { sessionId: string };
	};
	const messages = body.messages.map((message) =>
		message.role === "user"
			? { ...message, content: sanitizeMessageContent(message.content) }
			: message,
	);

	const latestUser = [...messages]
		.reverse()
		.find((message) => message.role === "user");
	if (!latestUser) throw new Error("A user message is required");
	const latestUserText = sanitizeUserText(
		extractMessageText(latestUser.content),
	);
	if (!latestUserText) throw new Error("Message cannot be empty");
	if (latestUserText.length > CHAT_LIMITS.maxMessageChars) {
		throw new Error(
			`Message must be ${CHAT_LIMITS.maxMessageChars} characters or fewer`,
		);
	}

	for (const message of messages) {
		const text = extractMessageText(message.content);
		if (text.length > CHAT_LIMITS.maxMessageChars) {
			throw new Error(
				`Message must be ${CHAT_LIMITS.maxMessageChars} characters or fewer`,
			);
		}
	}

	return {
		body: { ...body, messages },
		sessionId: body.forwardedProps.sessionId,
		latestUserText,
	};
}
