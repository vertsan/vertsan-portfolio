import { IconRobot } from "@tabler/icons-react";
import { lazy, Suspense, useEffect, useState } from "react";

import { getSessionId } from "#/lib/session-id";

const ChatWindow = lazy(() => import("./ChatWindow"));

export default function ChatbotWidget() {
	const [isOpen, setIsOpen] = useState(false);
	const [sessionId, setSessionId] = useState("");

	useEffect(() => {
		setSessionId(getSessionId());
	}, []);

	useEffect(() => {
		if (!isOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setIsOpen(false);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [isOpen]);

	return (
		<>
			{!isOpen && (
				<div className="group fixed right-4 bottom-4 z-50 sm:right-5 sm:bottom-5">
					<span
						id="chatbot-fab-tooltip"
						role="tooltip"
						className="pointer-events-none absolute right-full bottom-1/2 mr-3 translate-x-1 translate-y-1/2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs whitespace-nowrap text-foreground opacity-0 shadow-lg transition-all group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:translate-x-0 group-focus-within:opacity-100"
					>
						Ask the portfolio assistant
					</span>
					<button
						type="button"
						onClick={() => setIsOpen(true)}
						aria-label="Open portfolio assistant"
						aria-expanded={false}
						aria-describedby="chatbot-fab-tooltip"
						className="relative flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-15"
					>
						<span className="absolute inset-0 animate-ping rounded-full bg-primary/25 [animation-duration:2.8s]" />
						<IconRobot
							size={24}
							stroke={1.7}
							className="relative"
							aria-hidden="true"
						/>
					</button>
				</div>
			)}

			{isOpen && sessionId && (
				<Suspense fallback={null}>
					<ChatWindow sessionId={sessionId} onClose={() => setIsOpen(false)} />
				</Suspense>
			)}
		</>
	);
}
