import { IconSparkles } from "@tabler/icons-react";
import { Streamdown } from "streamdown";

import type { PortfolioChatMessages } from "#/lib/chatbot-ai-hook";

interface ChatMessageProps {
	message: PortfolioChatMessages[number];
}

function messageText(message: PortfolioChatMessages[number]) {
	return message.parts
		.filter((part) => part.type === "text")
		.map((part) => (part.type === "text" ? part.content : ""))
		.join("");
}

export default function ChatMessage({ message }: ChatMessageProps) {
	const isAssistant = message.role === "assistant";
	const text = messageText(message);
	if (!text) return null;

	return (
		<div
			className={`flex gap-2.5 ${isAssistant ? "justify-start" : "justify-end"}`}
		>
			{isAssistant && (
				<div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
					<IconSparkles size={14} stroke={1.8} aria-hidden="true" />
				</div>
			)}
			<div
				className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
					isAssistant
						? "rounded-tl-sm border border-border/70 bg-muted/55 text-foreground"
						: "rounded-tr-sm bg-primary text-primary-foreground"
				}`}
			>
				{isAssistant ? (
					<div className="chatbot-markdown">
						<Streamdown>{text}</Streamdown>
					</div>
				) : (
					<p className="whitespace-pre-wrap break-words">{text}</p>
				)}
			</div>
		</div>
	);
}
