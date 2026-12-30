import type { CSSProperties } from "react";
import { Badge } from "#/components/ui/badge";

const reveal = (delay: number) =>
	({ "--reveal-delay": `${delay}ms` }) as CSSProperties;

/**
 * Centered About hero: eyebrow label, headline and a comfortably narrow
 * subtitle. Every element fades up on a 60ms stagger.
 */
export default function AboutHero() {
	return (
		<header className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
			<div data-reveal style={reveal(0)}>
				<Badge
					variant="outline"
					className="rounded-full border-border/70 bg-background/50 px-3.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground backdrop-blur-sm"
				>
					About me
				</Badge>
			</div>

			<h1
				data-reveal
				style={reveal(60)}
				className="mt-6 text-balance text-4xl font-bold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl md:text-6xl"
			>
				Who I Am
			</h1>

			<p
				data-reveal
				style={reveal(120)}
				className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg"
			>
				Software engineer crafting accessible, performant web applications with
				modern technologies and clean architecture.
			</p>
		</header>
	);
}
