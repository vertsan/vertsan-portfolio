import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useId, useState } from "react";

import { cn } from "#/lib/utils";

const CASCADE_STAGGER = 0.025;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const SPRING_SWAP = {
	type: "spring",
	stiffness: 460,
	damping: 30,
	mass: 0.55,
} as const;

const TEXT_SHIMMER_KEYFRAMES =
	"@keyframes beui-text-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}" +
	"@media (prefers-reduced-motion: reduce){.beui-text-shimmer{animation:none !important}}";

const TEXT_SHIMMER_CLASS_NAME =
	"beui-text-shimmer bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,var(--muted-foreground)_30%,var(--foreground)_50%,var(--muted-foreground)_70%)]";

const TEXT_SHIMMER_HIGHLIGHT_CLASS_NAME =
	"beui-text-shimmer bg-[length:200%_100%] bg-clip-text text-transparent bg-[linear-gradient(110deg,transparent_30%,var(--foreground)_50%,transparent_70%)]";

const ASCII_LINE_FRAMES = ["|", "/", "-", "\\"];

function textShimmerStyle(duration: number) {
	return {
		animation: `beui-text-shimmer ${duration}s linear infinite`,
	};
}

function AsciiLoader({
	label,
	speed = 0.8,
	reduce,
}: {
	label: string;
	speed?: number;
	reduce: boolean;
}) {
	const [frame, setFrame] = useState(0);

	useEffect(() => {
		const step = ((reduce ? speed * 2.5 : speed) / ASCII_LINE_FRAMES.length) * 1000;
		const id = window.setInterval(() => {
			setFrame((current) => (current + 1) % ASCII_LINE_FRAMES.length);
		}, step);
		return () => window.clearInterval(id);
	}, [reduce, speed]);

	return (
		<span
			className="inline-flex size-3 shrink-0 items-center justify-center font-mono text-[13px] leading-none tabular-nums text-muted-foreground"
			aria-label={label}
		>
			{ASCII_LINE_FRAMES[frame % ASCII_LINE_FRAMES.length]}
		</span>
	);
}

export type ReasoningTextVariant = "cascade" | "swap";

export interface ReasoningTextProps {
	/** Phrases cycled through while the agent works. */
	phrases?: string[];
	/** Animation used when the active phrase changes. */
	variant?: ReasoningTextVariant;
	/** Milliseconds each phrase remains visible. */
	interval?: number;
	/** Seconds taken for one shimmer pass. */
	shimmerDuration?: number;
	/** Optional leading visual. Defaults to a terminal-style ASCII loader. Pass null to hide it. */
	indicator?: ReactNode | null;
	/** Classes merged onto the root element. */
	className?: string;
}

type PhraseProps = {
	phrase: string;
	reduce: boolean;
	shimmerDuration: number;
};

function CascadePhrase({ phrase, reduce, shimmerDuration }: PhraseProps) {
	const text = `${phrase}…`;

	if (reduce) {
		return (
			<span
				className={cn(
					"col-start-1 row-start-1 inline-block justify-self-start whitespace-pre",
					TEXT_SHIMMER_CLASS_NAME,
				)}
				style={textShimmerStyle(shimmerDuration)}
			>
				{text}
			</span>
		);
	}

	const settle = text.length * CASCADE_STAGGER + 0.2;

	return (
		<AnimatePresence initial={false}>
			<motion.span
				key={phrase}
				className="relative col-start-1 row-start-1 inline-block justify-self-start whitespace-pre [font-kerning:none] [font-variant-ligatures:none]"
				initial="initial"
				animate="animate"
				exit="exit"
			>
				{text.split("").map((character, characterIndex) => (
					<motion.span
						// biome-ignore lint/suspicious/noArrayIndexKey: position is the stable cascade slot identity.
						key={characterIndex}
						custom={characterIndex * CASCADE_STAGGER}
						initial="initial"
						animate="animate"
						exit="exit"
						variants={{
							initial: { opacity: 0, y: "100%" },
							animate: (delay: number) => ({
								opacity: 1,
								y: "0%",
								transition: { ...SPRING_SWAP, delay },
							}),
							exit: (delay: number) => ({
								opacity: 0,
								y: "-100%",
								transition: {
									duration: 0.14,
									ease: EASE_OUT,
									delay: delay * 0.45,
								},
							}),
						}}
						className="inline-block whitespace-pre text-muted-foreground will-change-[opacity,transform]"
					>
						{character}
					</motion.span>
				))}
				<motion.span
					aria-hidden="true"
					variants={{
						initial: { opacity: 0 },
						animate: {
							opacity: 1,
							transition: { duration: 0.3, ease: EASE_OUT, delay: settle },
						},
						exit: { opacity: 0, transition: { duration: 0.1, ease: EASE_OUT } },
					}}
					className={cn(
						"pointer-events-none absolute inset-0 whitespace-pre",
						TEXT_SHIMMER_HIGHLIGHT_CLASS_NAME,
					)}
					style={textShimmerStyle(shimmerDuration)}
				>
					{text}
				</motion.span>
			</motion.span>
		</AnimatePresence>
	);
}

function SwapPhrase({ phrase, reduce, shimmerDuration }: PhraseProps) {
	return (
		<AnimatePresence initial={false}>
			<motion.span
				key={phrase}
				className={cn(
					"col-start-1 row-start-1 inline-block justify-self-start whitespace-nowrap will-change-[opacity,transform]",
					TEXT_SHIMMER_CLASS_NAME,
				)}
				style={textShimmerStyle(shimmerDuration)}
				initial={reduce ? { opacity: 0 } : { opacity: 0, y: 3 }}
				animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
				exit={reduce ? { opacity: 0 } : { opacity: 0, y: -3 }}
				transition={{
					duration: reduce ? 0.12 : 0.2,
					ease: EASE_OUT,
				}}
			>
				{phrase}…
			</motion.span>
		</AnimatePresence>
	);
}

const DEFAULT_PHRASES = [
	"Thinking",
	"Reading portfolio context",
	"Connecting the details",
	"Crafting a response",
];

export function ReasoningText({
	phrases,
	variant = "cascade",
	interval = 1800,
	shimmerDuration = 2.2,
	indicator,
	className,
}: ReasoningTextProps) {
	const reduce = useReducedMotion() ?? false;
	const [index, setIndex] = useState(0);
	const statusId = useId();
	const safePhrases = phrases && phrases.length > 0 ? phrases : DEFAULT_PHRASES;
	const phrase = safePhrases[index % safePhrases.length] ?? "Thinking";
	const longestPhrase = safePhrases.reduce((longest, current) =>
		current.length > longest.length ? current : longest,
	);
	const phraseProps = { phrase, reduce, shimmerDuration };

	useEffect(() => {
		if (safePhrases.length < 2) return;

		const timer = window.setInterval(() => {
			setIndex((current) => (current + 1) % safePhrases.length);
		}, Math.max(600, interval));

		return () => window.clearInterval(timer);
	}, [interval, safePhrases.length]);

	return (
		<>
			<style>{TEXT_SHIMMER_KEYFRAMES}</style>
			<span
				role="status"
				aria-live="polite"
				aria-labelledby={statusId}
				className={cn(
					"inline-flex items-center gap-2 text-sm font-medium text-muted-foreground",
					className,
				)}
			>
				{indicator !== undefined ? (
					indicator ? (
						<span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
							{indicator}
						</span>
					) : null
				) : (
					<span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
						<AsciiLoader label="Reasoning" reduce={reduce} />
					</span>
				)}

				<span aria-hidden="true" className="grid overflow-hidden text-left">
					<span className="invisible col-start-1 row-start-1 whitespace-nowrap">
						{longestPhrase}…
					</span>
					{variant === "swap" ? (
						<SwapPhrase {...phraseProps} />
					) : (
						<CascadePhrase {...phraseProps} />
					)}
				</span>

				<span id={statusId} className="sr-only">
					{phrase}
				</span>
			</span>
		</>
	);
}
