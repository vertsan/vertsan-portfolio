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
		<header className="relative flex items-center gap-3 border-b border-border/70 bg-card/90 px-4 py-3 backdrop-blur-sm">
			<div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
			<div className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
				<IconSparkles size={18} stroke={1.8} aria-hidden="true" />
				<span
					className={`absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-card ${
						available ? "bg-emerald-500" : "bg-amber-500"
					}`}
					aria-hidden="true"
				/>
				{available && (
					<span
						className="absolute -right-0.5 -bottom-0.5 size-2.5 animate-ping rounded-full bg-emerald-400/70"
						aria-hidden="true"
					/>
				)}
			</div>
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					<h2 className="truncate text-sm font-semibold tracking-tight text-foreground">
						Ask Vert
					</h2>
					<span className="rounded-full border border-border/70 bg-muted/60 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
						AI
					</span>
				</div>
				<p className="truncate text-[11px] text-muted-foreground">
					{available
						? "Grounded answers from verified portfolio data"
						: "AI provider key not configured"}
				</p>
			</div>
			<button
				type="button"
				onClick={onClear}
				disabled={!canClear}
				aria-label="Clear conversation"
				title="Clear conversation"
				className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95 disabled:pointer-events-none disabled:opacity-35"
			>
				<IconTrash size={17} stroke={1.7} aria-hidden="true" />
			</button>
			<button
				type="button"
				onClick={onClose}
				aria-label="Close chat"
				title="Close chat"
				className="rounded-lg p-2 text-muted-foreground transition-all hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-95"
			>
				<IconX size={18} stroke={1.8} aria-hidden="true" />
			</button>
		</header>
	);
}