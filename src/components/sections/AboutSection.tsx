import AboutHero from "#/components/about/AboutHero";
import BioCard from "#/components/about/BioCard";
import PortraitCard from "#/components/about/PortraitCard";
import { Separator } from "#/components/ui/separator";
import { cn } from "#/lib/utils";
import EducationSection from "./EducationSection";
import ExperienceSection from "./ExperienceSection";

/**
 * About page — premium, minimal, dark-first.
 *
 * Layout is owned here (single container + vertical rhythm). The intro pairs a
 * contained DitherVeil portrait with a shadcn Card bio; experience/education
 * render as embedded timeline chapters below, separated by hairline rules.
 */
export default function AboutSection({
	hideIntro = false,
	className,
}: {
	/** Home already tells this story inside the hero. */
	hideIntro?: boolean;
	className?: string;
}) {
	return (
		<section
			id="about"
			aria-label="About"
			className={cn(
				"relative scroll-mt-20 overflow-hidden",
				!hideIntro && "about-shell py-16 sm:py-20 md:py-24",
				hideIntro && "py-8 sm:py-10",
				className,
			)}
		>
			<div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-6">
				{!hideIntro && (
					<div className="space-y-10 sm:space-y-12 lg:space-y-16">
						<AboutHero />

						<div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
							<div className="lg:col-span-5">
								<PortraitCard />
							</div>
							<div className="lg:col-span-7">
								<BioCard />
							</div>
						</div>
					</div>
				)}

				<div className={cn(!hideIntro && "mt-12 sm:mt-16 lg:mt-20")}>
					{!hideIntro && (
						<Separator className="mb-2 bg-border/60" aria-hidden="true" />
					)}
					<ExperienceSection embedded />
					<Separator
						className="mx-auto max-w-4xl bg-border/60"
						aria-hidden="true"
					/>
					<EducationSection embedded />
				</div>
			</div>
		</section>
	);
}
