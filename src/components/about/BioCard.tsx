import { Sparkles } from "lucide-react";
import type { CSSProperties } from "react";
import { Badge } from "#/components/ui/badge";
import { Card, CardContent } from "#/components/ui/card";
import { Separator } from "#/components/ui/separator";
import StatCard from "./StatCard";

const techStack = [
	"React",
	"TypeScript",
	"Tailwind CSS",
	"Node.js",
	"PostgreSQL",
];

/**
 * Bio panel: a calm shadcn Card that holds the intro copy, tech stack,
 * and key metrics. It stays readable on its own and pairs with the portrait.
 */
export default function BioCard() {
	return (
		<Card
			aria-labelledby="about-bio-heading"
			data-reveal
			style={{ "--reveal-delay": "120ms" } as CSSProperties}
			className="h-full gap-0 border-border/60 bg-card/40 py-0 shadow-sm backdrop-blur-sm hover:translate-y-0 hover:shadow-sm"
		>
			<CardContent className="flex h-full flex-col p-6 sm:p-8">
				<div className="max-w-xl space-y-4">
					<p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
						Background
					</p>
					<h2
						id="about-bio-heading"
						className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
					>
						A bit about me
					</h2>
					<p className="text-base leading-relaxed text-muted-foreground sm:text-[17px]">
						I focus on building interfaces that are fast, accessible, and
						visually clean. I enjoy working across the full stack — from
						pixel-perfect frontends to robust backends.
					</p>
				</div>

				<div className="mt-6">
					<p className="mb-3 text-xs font-medium text-muted-foreground">
						Tech I work with
					</p>
					<ul aria-label="Tech stack" className="flex flex-wrap gap-2">
						{techStack.map((tech) => (
							<li key={tech}>
								<Badge
									variant="secondary"
									className="rounded-full px-3 py-1 text-xs font-medium"
								>
									{tech}
								</Badge>
							</li>
						))}
					</ul>
				</div>

				<Separator className="my-8 bg-border/60" />

				<div className="grid grid-cols-2 gap-6 sm:gap-8">
					<StatCard
						value={2.5}
						decimals={1}
						suffix="+"
						label="Years of experience"
						delay={180}
					/>
					<StatCard
						value={10}
						suffix="+"
						label="Projects delivered"
						delay={240}
					/>
				</div>

				<div className="mt-auto flex items-center gap-2 pt-8 text-sm text-muted-foreground">
					<Sparkles
						className="size-4 shrink-0 text-primary/80"
						aria-hidden="true"
					/>
					<span>Always learning, always building.</span>
				</div>
			</CardContent>
		</Card>
	);
}
