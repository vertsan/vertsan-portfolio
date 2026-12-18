import { desc, eq, sql } from "drizzle-orm";

import { type DbInstance, getDb } from "#/db/index";
import { chatConversations, chatMessages, chatRateLimits } from "#/db/schema";
import {
	ChatProviderError,
	ChatRateLimitError,
} from "#/features/chatbot/chatbot.errors";
import type { ChatHistoryMessage } from "#/features/chatbot/chatbot.types";

export function createChatRepository(dbInstance: DbInstance = getDb()) {
	async function getOrCreateConversation(sessionId: string) {
		await dbInstance
			.insert(chatConversations)
			.values({ sessionId })
			.onConflictDoNothing();

		const [conversation] = await dbInstance
			.select()
			.from(chatConversations)
			.where(eq(chatConversations.sessionId, sessionId))
			.limit(1);

		if (!conversation) {
			throw new ChatProviderError("Could not open a chat conversation");
		}
		return conversation;
	}

	async function findConversation(sessionId: string) {
		const [conversation] = await dbInstance
			.select()
			.from(chatConversations)
			.where(eq(chatConversations.sessionId, sessionId))
			.limit(1);
		return conversation ?? null;
	}

	async function addMessage(
		sessionId: string,
		role: "user" | "assistant",
		content: string,
	) {
		const conversation = await getOrCreateConversation(sessionId);
		await dbInstance.insert(chatMessages).values({
			conversationId: conversation.id,
			role,
			content,
		});
		await dbInstance
			.update(chatConversations)
			.set({ updatedAt: new Date() })
			.where(eq(chatConversations.id, conversation.id));
	}

	async function listMessages(sessionId: string, limit: number) {
		const conversation = await findConversation(sessionId);
		if (!conversation) return [];

		const rows = await dbInstance
			.select({
				id: chatMessages.id,
				role: chatMessages.role,
				content: chatMessages.content,
				createdAt: chatMessages.createdAt,
			})
			.from(chatMessages)
			.where(eq(chatMessages.conversationId, conversation.id))
			.orderBy(desc(chatMessages.createdAt))
			.limit(limit);

		return rows.reverse().map((row) => ({
			id: row.id,
			role: row.role,
			content: row.content,
			createdAt: row.createdAt.toISOString(),
		})) satisfies ChatHistoryMessage[];
	}

	async function clearConversation(sessionId: string) {
		const conversation = await findConversation(sessionId);
		if (!conversation) return;
		await dbInstance
			.delete(chatMessages)
			.where(eq(chatMessages.conversationId, conversation.id));
		await dbInstance
			.delete(chatConversations)
			.where(eq(chatConversations.id, conversation.id));
	}

	/** Atomic fixed-window rate limit keyed only by the server-derived session id. */
	async function checkRateLimit(
		sessionId: string,
		limit: number,
		windowMs: number,
	) {
		const windowStart = new Date(Math.floor(Date.now() / windowMs) * windowMs);
		const [row] = await dbInstance
			.insert(chatRateLimits)
			.values({ sessionId, windowStart, count: 1 })
			.onConflictDoUpdate({
				target: chatRateLimits.sessionId,
				set: {
					count: sql`case when ${chatRateLimits.windowStart} < ${windowStart.toISOString()}::timestamptz then 1 else ${chatRateLimits.count} + 1 end`,
					windowStart: sql`case when ${chatRateLimits.windowStart} < ${windowStart.toISOString()}::timestamptz then ${windowStart.toISOString()}::timestamptz else ${chatRateLimits.windowStart} end`,
					updatedAt: new Date(),
				},
			})
			.returning({ count: chatRateLimits.count });

		if (row && row.count > limit) {
			const retryAfterSeconds = Math.max(
				1,
				Math.ceil((windowStart.getTime() + windowMs - Date.now()) / 1000),
			);
			throw new ChatRateLimitError(retryAfterSeconds);
		}
	}

	return {
		getOrCreateConversation,
		findConversation,
		addMessage,
		listMessages,
		clearConversation,
		checkRateLimit,
	};
}
