import { IconSparkles } from "@tabler/icons-react";
import { motion } from "motion/react";
import { Streamdown } from "streamdown";

import type { PortfolioChatMessages } from "#/lib/chatbot-ai-hook";

interface ChatMessageProps {
	message: PortfolioChatMessages[number];
	streaming?: boolean;
}

function messageText(message: PortfolioChatMessages[number]) {
	return message.parts
		.filter((part) => part.type === "text")
		.map((part) => (part.type === "text" ? part.content : ""))
		.join("");
}

export default function ChatMessage({ message, streaming = false }: ChatMessageProps) {
	const isAssistant = message.role === "assistant";
	const text = messageText(message);
	if (!text) return null;

	return (
		<motion.div
			initial={{ opacity: 0, y: 10, scale: 0.98 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
			className={`flex gap-2.5 ${isAssistant ? "justify-start" : "justify-end"}`}
		>
			{isAssistant && (
				<div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary ring-1 ring-primary/10">
					<IconSparkles size={14} stroke={1.8} aria-hidden="true" />
				</div>
			)}
			<div
				className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
					isAssistant
						? "rounded-tl-md border border-border/60 bg-muted/45 text-foreground backdrop-blur-sm"
						: "rounded-tr-md bg-primary text-primary-foreground shadow-primary/10"
				}`}
			>
				{isAssistant ? (
					<div className="chatbot-markdown [&_p]:m-0 [&_p+p]:mt-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-0.5 [&_code]:rounded [&_code]:bg-background/60 [&_code]:px-1 [&_code]:py-0.5 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-background/70 [&_pre]:p-3">
						<Streamdown>{text}</Streamdown>
						{streaming && (
							<span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse rounded-[2px] bg-primary/60 align-middle" />
						)}
					</div>
				) : (
					<p className="whitespace-pre-wrap break-words">{text}</p>
				)}
			</div>
		</motion.div>
	);
}
