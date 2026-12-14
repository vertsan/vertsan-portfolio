import AboutHero from "#/components/about/AboutHero";
import BioCard from "#/components/about/BioCard";
import PortraitCard from "#/components/about/PortraitCard";
import { cn } from "#/lib/utils";
import EducationSection from "./EducationSection";
import ExperienceSection from "./ExperienceSection";

/**
 * About page — premium, minimal, dark-first.
 *
 * What changed and why:
 * - The dithered portrait used to sit behind the whole page and collided with
 *   the heading, breadcrumb and bio. It now lives inside a contained portrait
 *   frame, so it can never overlap text.
 * - The drifting photo collage was replaced by one clear focal portrait plus a
 *   quiet thumbnail row, removing the cluttered, uneven crop.
 * - Shared surface tokens (near-black canvas, #111114 cards, one indigo accent)
 *   keep spacing, contrast and hierarchy consistent across the page.
 * - GradientASCII stays as a faint, masked backdrop for depth without
 *   competing with the copy.
 */
export default function AboutSection({
	hideIntro = false,
}: {
	/** Home already tells this story inside the hero. */
	hideIntro?: boolean;
}) {
	return (
		<section
			id="about"
			className={cn(
				"relative scroll-mt-20 overflow-hidden",
				!hideIntro && "about-shell pt-16 pb-20 sm:pt-20 md:pt-24 md:pb-24",
			)}
		>
			<div className="relative z-10 mx-auto w-full max-w-[75rem] px-5 sm:px-6">
				{!hideIntro && (
					<>
						<AboutHero />

						<div className="mt-14 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-16">
							<div className="lg:col-span-5">
								<PortraitCard />
							</div>
							<div className="lg:col-span-7">
								<BioCard />
							</div>
						</div>
					</>
				)}

				<ExperienceSection />
				<div
					className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 py-2 text-center"
					aria-hidden="true"
				>
					<div className="h-px w-full bg-gradient-to-r from-transparent via-foreground/15 to-transparent" />
					<span className="text-[0.6rem] font-medium uppercase tracking-[0.24em] text-muted-foreground/65">
						A practice shaped by learning
					</span>
					<div className="h-8 w-px bg-foreground/15" />
				</div>
				<EducationSection />
			</div>
		</section>
	);
}
