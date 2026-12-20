import { IconAlertCircle, IconSparkles } from "@tabler/icons-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { SUGGESTED_QUESTIONS } from "#/features/chatbot/chatbot.constants";
import {
	type PortfolioChatMessages,
	usePortfolioChat,
} from "#/lib/chatbot-ai-hook";

import ChatHeader from "./ChatHeader";
import ChatMessage from "./ChatMessage";
import PromptBar from "./PromptBar";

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
	const lastMessageText =
		lastMessage?.parts
			?.filter((part) => part.type === "text")
			.map((part) => (part.type === "text" ? part.content : ""))
			.join("") ?? "";

	const showTyping =
		isLoading &&
		(lastMessage?.role !== "assistant" || !lastMessageText.trim());

	return (
		<motion.section
			aria-label="Ask Vert chat"
			initial={{ opacity: 0, y: 16, scale: 0.96 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			exit={{ opacity: 0, y: 16, scale: 0.96 }}
			transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
			className="fixed inset-x-3 bottom-3 z-50 flex h-[min(78dvh,680px)] max-h-[calc(100dvh-1.5rem)] w-auto flex-col overflow-hidden rounded-3xl border border-border/70 bg-card/95 text-card-foreground shadow-2xl shadow-black/25 ring-1 ring-white/5 backdrop-blur-xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:h-[620px] sm:max-h-[calc(100dvh-6rem)] sm:w-[420px]"
		>
			<div className="pointer-events-none absolute -top-24 right-0 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
			<div className="pointer-events-none absolute -bottom-24 left-0 h-48 w-48 rounded-full bg-primary/5 blur-3xl" />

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
				className="relative flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-4 py-4 scroll-smooth"
			>
				{messages.length === 0 && !hydrating && (
					<div className="my-auto flex flex-col items-center px-2 py-6 text-center">
						<div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15 shadow-sm">
							<IconSparkles size={26} stroke={1.6} aria-hidden="true" />
						</div>
						<p className="text-base font-semibold tracking-tight text-foreground">
							Ask me about Vert
						</p>
						<p className="mt-1.5 max-w-[260px] text-xs leading-relaxed text-muted-foreground">
							Grounded answers from verified portfolio data - projects, skills, and experience.
						</p>

						<div className="mt-6 flex w-full flex-wrap justify-center gap-2">
							{SUGGESTED_QUESTIONS.map((question, index) => (
								<motion.button
									key={question}
									type="button"
									initial={{ opacity: 0, y: 8 }}
									animate={{ opacity: 1, y: 0 }}
									transition={{ delay: 0.04 * index, duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
									onClick={() => handleSend(question)}
									disabled={hydrating || isLoading}
									className="rounded-full border border-border/70 bg-background/70 px-3 py-1.5 text-left text-xs text-muted-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
								>
									{question}
								</motion.button>
							))}
						</div>
					</div>
				)}

				{hydrating && messages.length === 0 && (
					<div className="my-auto flex flex-col items-center gap-3 py-10 text-center">
						<div className="flex gap-1.5">
							<span className="size-2 animate-bounce rounded-full bg-primary/50 [animation-delay:-200ms]" />
							<span className="size-2 animate-bounce rounded-full bg-primary/50 [animation-delay:-100ms]" />
							<span className="size-2 animate-bounce rounded-full bg-primary/50" />
						</div>
						<p className="text-xs text-muted-foreground">Loading conversation...</p>
					</div>
				)}

				{messages.map((message, index) => (
					<ChatMessage
						key={message.id}
						message={message}
						streaming={
							isLoading &&
							index === messages.length - 1 &&
							message.role === "assistant"
						}
					/>
				))}

				{showTyping && (
					<motion.div
						initial={{ opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						className="flex items-center gap-2.5"
					>
						<div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/10">
							<IconSparkles size={14} stroke={1.8} aria-hidden="true" />
						</div>
						<div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md border border-border/60 bg-muted/45 px-3.5 py-2.5 text-xs text-muted-foreground">
							<span className="flex gap-1">
								<span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-200ms]" />
								<span className="size-1.5 animate-bounce rounded-full bg-primary/60 [animation-delay:-100ms]" />
								<span className="size-1.5 animate-bounce rounded-full bg-primary/60" />
							</span>
							<span>Thinking...</span>
						</div>
					</motion.div>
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

			<div className="border-t border-border/70 bg-card/80 p-3 backdrop-blur-sm">
				<PromptBar
					placeholder="Ask about Vert..."
					sources={[]}
					commands={[]}
					models={[]}
					efforts={[]}
					busy={isLoading || hydrating}
					onSend={(text: string) => handleSend(text)}
					background="var(--card)"
					color="var(--foreground)"
					menuBackground="var(--popover, var(--card))"
					sparkColor="var(--primary)"
					sparkBoost={0}
					width={420}
					radius={16}
					maxRows={4}
				/>
				<p className="mt-1.5 px-1 text-[10px] text-muted-foreground/70">
					Enter to send · Shift + Enter for a new line
				</p>
			</div>
		</motion.section>
	);
}
