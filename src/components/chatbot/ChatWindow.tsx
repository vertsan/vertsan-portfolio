
import { IconAlertCircle, IconSend } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";

import { SUGGESTED_QUESTIONS } from "#/features/chatbot/chatbot.constants";
import {
	type PortfolioChatMessages,
	usePortfolioChat,
} from "#/lib/chatbot-ai-hook";

import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";

interface ChatWindowProps {
	sessionId: string;
	onClose: () => void;
}

interface RestoredMessage {
	id: string;
	role: "user" | "assistant";
	content: string;
}

interface ChatHistoryResponse {
	messages?: unknown;
	available?: unknown;
}

function isRestoredMessage(value: unknown): value is RestoredMessage {
	if (typeof value !== "object" || value === null) {
		return false;
	}

	const message = value as Record<string, unknown>;

	return (
		typeof message.id === "string" &&
		(message.role === "user" || message.role === "assistant") &&
		typeof message.content === "string"
	);
}

export default function ChatWindow({
	sessionId,
	onClose,
}: ChatWindowProps) {
	const [input, setInput] = useState("");
	const [available, setAvailable] = useState(true);
	const [hydrating, setHydrating] = useState(true);
	const [historyError, setHistoryError] = useState<string | null>(null);

	const messagesEndRef = useRef<HTMLDivElement>(null);

	const chat = usePortfolioChat(sessionId);

	const {
		messages,
		sendMessage,
		isLoading,
		error,
		setMessages,
		clear,
	} = chat;

	// Restore conversation history.
	// Safe under React Strict Mode and when sessionId changes.
	useEffect(() => {
		const controller = new AbortController();

		let active = true;
		let timedOut = false;

		setHydrating(true);
		setHistoryError(null);
		setAvailable(true);
		setMessages([] as PortfolioChatMessages);

		const timeoutId = window.setTimeout(() => {
			timedOut = true;
			controller.abort();
		}, 15000);

		async function hydrateConversation() {
			try {
				const response = await fetch(
					`/api/chat?sessionId=${encodeURIComponent(sessionId)}`,
					{
						method: "GET",
						cache: "no-store",
						signal: controller.signal,
						headers: {
							Accept: "application/json",
						},
					},
				);

				if (!response.ok) {
					throw new Error(
						`Unable to restore conversation (${response.status}).`,
					);
				}

				const data =
					(await response.json()) as ChatHistoryResponse;

				if (!active) return;

				if (typeof data.available === "boolean") {
					setAvailable(data.available);
				}

				const restored = Array.isArray(data.messages)
					? data.messages
							.filter(isRestoredMessage)
							.map((message) => ({
								id: message.id,
								role: message.role,
								parts: [
									{
										type: "text" as const,
										content: message.content,
									},
								],
							}))
					: [];

				setMessages(
					restored as never as PortfolioChatMessages,
				);
			} catch (err) {
				if (!active) return;

				if (timedOut) {
					setHistoryError(
						"Conversation loading timed out. You can still type your message.",
					);
				} else if (!controller.signal.aborted) {
					console.error(
						"Conversation initialization failed:",
						err,
					);

					setHistoryError(
						err instanceof Error
							? err.message
							: "Unable to load conversation history.",
					);
				}
			} finally {
				window.clearTimeout(timeoutId);

				if (active) {
					setHydrating(false);
				}
			}
		}

		void hydrateConversation();

		return () => {
			active = false;
			controller.abort();
			window.clearTimeout(timeoutId);
		};
	}, [sessionId, setMessages]);

	// Scroll to the latest message.
	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "end",
		});
	}, [messages, isLoading]);

	// Submit a message.
	const handleSend = (text: string) => {
		const value = text.trim();

		if (!value || isLoading || hydrating) return;

		setInput("");
		setHistoryError(null);

		void sendMessage(value);
	};

	// Clear conversation history.
	const handleClear = async () => {
		try {
			const response = await fetch("/api/chat", {
				method: "DELETE",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ sessionId }),
			});

			if (!response.ok) {
				throw new Error(
					`Unable to clear conversation (${response.status}).`,
				);
			}

			clear();
			setHistoryError(null);
		} catch (err) {
			console.error("Failed to clear conversation:", err);

			setHistoryError(
				err instanceof Error
					? err.message
					: "Unable to clear conversation. Please try again.",
			);
		}
	};

	const lastMessage = messages.at(-1);

	const showTyping =
		isLoading &&
		lastMessage?.role !== "assistant" &&
		messages.length > 0;

	return (
		<section
			aria-label="Portfolio assistant chat"
			className="fixed inset-x-3 bottom-3 z-50 flex h-[min(78dvh,640px)] max-h-[calc(100dvh-1.5rem)] w-auto flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-card-foreground shadow-2xl shadow-black/20 animate-[chat-in_180ms_ease-out] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:h-[600px] sm:max-h-[calc(100dvh-6rem)] sm:w-[400px]"
		>
			<ChatHeader
				available={available}
				canClear={messages.length > 0}
				onClear={handleClear}
				onClose={onClose}
			/>

			<div
				role="log"
				aria-live="polite"
				aria-busy={isLoading}
				className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4"
			>
				{messages.length === 0 && !hydrating && (
					<div className="my-auto px-2 text-center">
						<p className="text-sm font-medium text-foreground">
							Ask me about Vert's portfolio
						</p>

						<p className="mt-1 text-xs text-muted-foreground">
							Answers come only from published portfolio information.
						</p>

						<div className="mt-5 flex flex-wrap justify-center gap-2">
							{SUGGESTED_QUESTIONS.map((question) => (
								<button
									key={question}
									type="button"
									onClick={() => handleSend(question)}
									disabled={hydrating || isLoading}
									className="rounded-full border border-border bg-background/60 px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
								>
									{question}
								</button>
							))}
						</div>
					</div>
				)}

				{messages.map((message) => (
					<ChatMessage key={message.id} message={message} />
				))}

				{showTyping && (
					<div className="flex items-center gap-2 text-xs text-muted-foreground">
						<span className="flex gap-1">
							<span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-200ms]" />
							<span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-100ms]" />
							<span className="size-1.5 animate-bounce rounded-full bg-primary/60" />
						</span>
						Thinking…
					</div>
				)}

				{historyError && (
					<div
						role="alert"
						className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs text-destructive"
					>
						<IconAlertCircle
							size={15}
							className="mt-0.5 shrink-0"
							aria-hidden="true"
						/>
						<span>{historyError}</span>
					</div>
				)}

				{error && (
					<div
						role="alert"
						className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs text-destructive"
					>
						<IconAlertCircle
							size={15}
							className="mt-0.5 shrink-0"
							aria-hidden="true"
						/>
						<span>{error.message}</span>
					</div>
				)}

				<div ref={messagesEndRef} />
			</div>

			<form
				className="border-t border-border/80 bg-card p-3"
				onSubmit={(event) => {
					event.preventDefault();
					handleSend(input);
				}}
			>
				<div className="flex items-end gap-2 rounded-xl border border-input bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-ring/30">
					<textarea
						value={input}
						onChange={(event) => setInput(event.target.value)}
						onKeyDown={(event) => {
							if (
								event.key === "Enter" &&
								!event.shiftKey &&
								!event.nativeEvent.isComposing
							) {
								event.preventDefault();
								handleSend(input);
							}
						}}
						rows={1}
						maxLength={2000}
						placeholder="Ask a question…"
						aria-label="Message the portfolio assistant"
						className="max-h-28 min-h-6 flex-1 resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
					/>

					<button
						type="submit"
						disabled={!input.trim() || isLoading || hydrating}
						aria-label="Send message"
						className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-35"
					>
						<IconSend
							size={15}
							stroke={1.8}
							aria-hidden="true"
						/>
					</button>
				</div>

				<p className="mt-1.5 px-1 text-[10px] text-muted-foreground/70">
					Enter to send · Shift + Enter for a new line
				</p>
			</form>
		</section>
	);
}
