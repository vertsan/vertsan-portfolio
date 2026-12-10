import {
	Cloud,
	Database,
	type LucideIcon,
	Monitor,
	Palette,
	Server,
	Smartphone,
} from "lucide-react";
import type { CSSProperties } from "react";
import { GlowingEffect } from "#/components/ui/glowing-effect";
import SectionHeading from "#/components/ui/section-heading";

interface Service {
	icon: LucideIcon;
	title: string;
	description: string;
}

const services: Service[] = [
	{
		icon: Monitor,
		title: "Frontend Development",
		description:
			"Responsive, accessible interfaces built with React and TypeScript.",
	},
	{
		icon: Server,
		title: "Backend Development",
		description: "Secure APIs and application logic built for reliable growth.",
	},
	{
		icon: Smartphone,
		title: "Mobile Development",
		description:
			"Cross-platform iOS and Android apps with native-like experiences.",
	},
	{
		icon: Database,
		title: "Database Design",
		description: "Reliable data models, queries, and PostgreSQL integrations.",
	},
	{
		icon: Cloud,
		title: "Cloud & DevOps",
		description: "Cloud infrastructure, CI/CD, and dependable deployments.",
	},
	{
		icon: Palette,
		title: "UI/UX Design",
		description:
			"Intuitive, accessible interfaces with a consistent visual system.",
	},
];

export default function WhatICanDoSection() {
	return (
		<section
			id="what-i-can-do"
			className="relative z-10 scroll-mt-20 px-4 py-10 sm:px-6 md:py-12"
		>
			<div className="mx-auto w-full max-w-5xl space-y-7">
				<SectionHeading
					eyebrow="Services"
					title="What I Can Do"
					description="Services and expertise I bring to every project"
				/>

				<div>
					<ul className="grid grid-cols-1 gap-3 min-[520px]:grid-cols-2 lg:grid-cols-3 md:gap-4">
						{services.map(({ icon: Icon, title, description }, index) => (
							<li
								key={title}
								data-reveal
								style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}
								className="min-h-[9rem] list-none"
							>
								<div className="relative h-full rounded-2xl border p-1.5">
									<GlowingEffect
										blur={0}
										borderWidth={3}
										spread={80}
										glow={true}
										disabled={false}
										proximity={64}
										inactiveZone={0.01}
									/>
									<div className="relative flex h-full items-start gap-3 overflow-hidden rounded-xl p-4">
										<div className="shrink-0 rounded-lg border border-border bg-background/40 p-2">
											<Icon className="size-4 text-muted-foreground" />
										</div>
										<div className="space-y-1.5">
											<h3 className="font-sans text-base font-semibold leading-snug text-balance text-foreground md:text-lg">
												{title}
											</h3>
											<p className="font-sans text-xs leading-5 text-muted-foreground sm:text-sm">
												{description}
											</p>
										</div>
									</div>
								</div>
							</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}
