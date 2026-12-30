import { Briefcase, CalendarDays } from "lucide-react";
import { marked } from "marked";
import { useMemo } from "react";
import ActivityGallery from "#/components/sections/ActivityGallery";
import EditorialHeading from "#/components/sections/EditorialHeading";
import EditorialTimeline from "#/components/sections/EditorialTimeline";
import { Skeleton } from "#/components/ui/skeleton";
import { useLiveContent } from "#/lib/useLiveContent";
import { cn } from "#/lib/utils";
import {
	type ActivityImage,
	normalizeActivityGallery,
} from "#/types/activity-gallery";

interface Job {
	id?: number;
	jobTitle: string;
	company: string;
	location: string;
	summary: string;
	startDate: string;
	endDate: string | null;
	tags: string[];
	content: string;
	gallery?: ActivityImage[];
}

function ExperienceShimmer() {
	return (
		<section className="px-4 py-20 sm:px-6 md:py-28" aria-busy="true">
			<div className="mx-auto max-w-4xl space-y-14">
				<div className="space-y-4 text-center">
					<Skeleton className="mx-auto h-3 w-24" />
					<Skeleton className="mx-auto h-12 w-64" />
					<Skeleton className="mx-auto h-5 w-80 max-w-full" />
				</div>
				{[1, 2].map((item) => (
					<div key={item} className="ml-8 space-y-4 sm:ml-12">
						<Skeleton className="h-7 w-64" />
						<Skeleton className="h-4 w-48" />
						<Skeleton className="h-20 w-full" />
					</div>
				))}
			</div>
		</section>
	);
}

const renderContent = (content: string) =>
	marked(content, { async: false, breaks: true });

export default function ExperienceSection({
	embedded = false,
	className,
}: {
	/** When rendered inside another section (e.g. About), drop outer padding. */
	embedded?: boolean;
	className?: string;
}) {
	const { items: jobs, loading } = useLiveContent<Job>("jobs");
	const sortedJobs = useMemo(
		() =>
			[...jobs].sort(
				(a, b) =>
					new Date(b.startDate).getTime() - new Date(a.startDate).getTime(),
			),
		[jobs],
	);

	if (loading && jobs.length === 0) {
		if (embedded) {
			return (
				<div className={cn("py-10 md:py-14", className)} aria-busy="true">
					<div className="mx-auto max-w-4xl space-y-10">
						<div className="space-y-4 text-center">
							<Skeleton className="mx-auto h-3 w-24" />
							<Skeleton className="mx-auto h-10 w-56" />
							<Skeleton className="mx-auto h-5 w-72 max-w-full" />
						</div>
						{[1, 2].map((item) => (
							<div key={item} className="ml-8 space-y-4 sm:ml-12">
								<Skeleton className="h-7 w-64" />
								<Skeleton className="h-4 w-48" />
								<Skeleton className="h-20 w-full" />
							</div>
						))}
					</div>
				</div>
			);
		}
		return <ExperienceShimmer />;
	}

	return (
		<section
			id="experience"
			className={cn(
				"scroll-mt-20",
				embedded ? "py-10 md:py-14" : "px-4 py-20 sm:px-6 md:py-28 lg:px-8",
				className,
			)}
		>
			<div className="mx-auto w-full max-w-4xl space-y-12 md:space-y-16">
				<EditorialHeading
					eyebrow="Career"
					title="Experience"
					description="My professional journey in software development"
				/>
				{sortedJobs.length > 0 ? (
					<EditorialTimeline
						items={sortedJobs.map((job) => (
							<div
								key={job.id ?? `${job.company}-${job.jobTitle}`}
								className="space-y-5"
							>
								<header className="space-y-3">
									<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
										<div className="min-w-0 space-y-2">
											<div className="flex items-center gap-2 text-primary">
												<Briefcase
													className="size-4 shrink-0"
													aria-hidden="true"
												/>
												<h3 className="text-xl font-semibold leading-snug tracking-tight sm:text-2xl">
													{job.jobTitle}
												</h3>
											</div>
											<p className="text-sm font-medium text-foreground/85 sm:text-base">
												{job.company}
												<span
													className="px-2 text-muted-foreground/60"
													aria-hidden="true"
												>
													/
												</span>
												{job.location}
											</p>
										</div>
										<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:justify-end sm:text-sm">
											<span className="inline-flex items-center gap-1.5 whitespace-nowrap">
												<CalendarDays className="size-3.5" aria-hidden="true" />
												{job.startDate} — {job.endDate ?? "Present"}
											</span>
											<span className="text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground/75">
												{job.endDate ? "Previous" : "Present"}
											</span>
										</div>
									</div>
								</header>
								{job.summary && (
									<p className="max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
										{job.summary}
									</p>
								)}
								{job.content && (
									<div
										className="experience-prose max-w-3xl text-sm leading-7 text-muted-foreground sm:text-[0.95rem]"
										dangerouslySetInnerHTML={{
											__html: renderContent(job.content),
										}}
									/>
								)}
								{job.tags?.length > 0 && (
									<ul
										className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 pt-1"
										aria-label="Technologies and tools"
									>
										{job.tags.map((tag, index) => (
											<li
												key={tag}
												className="inline-flex items-center gap-2.5 text-[0.7rem] text-muted-foreground"
											>
												{index > 0 && (
													<span
														className="size-0.5 rounded-full bg-foreground/35"
														aria-hidden="true"
													/>
												)}
												{tag}
											</li>
										))}
									</ul>
								)}
								<ActivityGallery
									images={normalizeActivityGallery(job.gallery)}
									title="Professional"
								/>
							</div>
						))}
					/>
				) : (
					<p className="text-center text-sm text-muted-foreground">
						Professional experience details will appear here.
					</p>
				)}
			</div>
		</section>
	);
}
