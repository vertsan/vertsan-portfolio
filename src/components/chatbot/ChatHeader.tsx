import { IconSparkles, IconTrash, IconX } from "@tabler/icons-react";

interface ChatHeaderProps {
	available: boolean;
	canClear: boolean;
	onClear: () => void;
	onClose: () => void;
}

export default function ChatHeader({
	available,
	canClear,
	onClear,
	onClose,
}: ChatHeaderProps) {
	return (
		<header className="flex items-center gap-3 border-b border-border/80 bg-card px-4 py-3">
			<div className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
				<IconSparkles size={18} stroke={1.8} aria-hidden="true" />
				<span
					className={`absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-card ${
						available ? "bg-emerald-500" : "bg-amber-500"
					}`}
					aria-hidden="true"
				/>
			</div>
			<div className="min-w-0 flex-1">
				<h2 className="truncate text-sm font-semibold text-foreground">
					Portfolio Assistant
				</h2>
				<p className="truncate text-[11px] text-muted-foreground">
					{available
						? "Online · answers from verified portfolio data"
						: "AI provider key not configured"}
				</p>
			</div>
			<button
				type="button"
				onClick={onClear}
				disabled={!canClear}
				aria-label="Clear conversation"
				title="Clear conversation"
				className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35"
			>
				<IconTrash size={17} stroke={1.7} aria-hidden="true" />
			</button>
			<button
				type="button"
				onClick={onClose}
				aria-label="Close chat"
				title="Close chat"
				className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
			>
				<IconX size={18} stroke={1.8} aria-hidden="true" />
			</button>
		</header>
	);
}
