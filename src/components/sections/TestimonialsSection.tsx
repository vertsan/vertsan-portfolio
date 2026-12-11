import { Send, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { FaGithub, FaGoogle } from "react-icons/fa";
import { Button } from "#/components/ui/button";
import SectionHeading from "#/components/ui/section-heading";
import { Skeleton } from "#/components/ui/skeleton";
import { Spinner } from "#/components/ui/spinner";
import { cn } from "#/lib/utils";
import { Marquee } from "#/registry/magicui/marquee";

interface TestimonialItem {
	id: number;
	userId: number;
	authorName: string;
	authorAvatar: string | null;
	authorProfileUrl: string | null;
	provider: string;
	company: string | null;
	content: string;
	createdAt: string;
}

interface OAuthUser {
	id: number;
	name: string;
	email?: string;
	avatar?: string;
	provider: string;
}

const ProviderIcon = ({
	provider,
	className,
}: {
	provider: string;
	className?: string;
}) => {
	if (provider === "github") {
		return <FaGithub className={cn("size-3.5", className)} />;
	}
	return <FaGoogle className={cn("size-3.5", className)} />;
};

const ReviewCard = ({
	authorName,
	authorAvatar,
	authorProfileUrl,
	content,
	provider,
	company,
	createdAt,
}: {
	authorName: string;
	authorAvatar: string | null;
	authorProfileUrl: string | null;
	content: string;
	provider: string;
	company: string | null;
	createdAt: string;
}) => {
	const dateStr = new Date(createdAt).toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});

	const cardContent = (
		<>
			<div className="flex items-start gap-3">
				{authorAvatar ? (
					<img
						className="rounded-full"
						width="32"
						height="32"
						alt={authorName}
						src={authorAvatar}
						loading="lazy"
						decoding="async"
					/>
				) : (
					<div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
						{authorName.charAt(0).toUpperCase()}
					</div>
				)}
				<div className="flex min-w-0 flex-1 flex-col">
					<figcaption className="truncate text-sm font-medium dark:text-white">
						{authorName}
					</figcaption>
					{company && (
						<p className="truncate text-xs font-medium text-primary/70 dark:text-primary/60">
							{company}
						</p>
					)}
					<p className="mt-0.5 text-xs font-medium dark:text-white/40">
						{dateStr}
					</p>
				</div>
				<span className="ml-auto shrink-0 rounded-full border border-border/60 bg-background/60 p-1.5 shadow-sm">
					<ProviderIcon provider={provider} className="text-muted-foreground" />
				</span>
			</div>
			<blockquote className="mt-3 text-sm leading-relaxed">
				{content}
			</blockquote>
		</>
	);

	if (authorProfileUrl) {
		return (
			<a
				href={authorProfileUrl}
				target="_blank"
				rel="noopener noreferrer"
				className={cn(
					"block relative h-full w-[15rem] sm:w-72 shrink-0 overflow-hidden rounded-2xl border p-4 transition-all duration-300",
					"border-border/60 bg-card/70 backdrop-blur-sm shadow-sm",
				)}
			>
				{cardContent}
			</a>
		);
	}

	return (
		<figure
			className={cn(
				"relative h-full w-[15rem] sm:w-72 shrink-0 overflow-hidden rounded-2xl border p-4 transition-all duration-300",
				"border-border/60 bg-card/70 backdrop-blur-sm shadow-sm",
			)}
		>
			{cardContent}
		</figure>
	);
};

export default function TestimonialsSection() {
	const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [authUser, setAuthUser] = useState<OAuthUser | null>(null);
	const [authLoading, setAuthLoading] = useState(true);
	const [newContent, setNewContent] = useState("");
	const [newCompany, setNewCompany] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [submitMessage, setSubmitMessage] = useState<{
		type: "success" |"error";
		text: string;
	} | null>(null);

	const fetchTestimonials = useCallback(async () => {
		try {
			const res = await fetch("/api/testimonials");
			const data = await res.json();
			if (data.items) setTestimonials(data.items);
		} catch {
			// silent
		} finally {
			setLoading(false);
		}
	}, []);

	const checkAuth = useCallback(async () => {
		try {
			const res = await fetch("/api/auth/check", {
				method: "POST",
				headers: { "Content-Type":"application/json" },
				credentials: "include",
			});
			const data = await res.json();
			if (data.authenticated && data.user) {
				setAuthUser(data.user);
			} else {
				setAuthUser(null);
			}
		} catch {
			setAuthUser(null);
		} finally {
			setAuthLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchTestimonials();
		checkAuth();
	}, [fetchTestimonials, checkAuth]);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!newContent.trim() || submitting) return;

		setSubmitting(true);
		setSubmitMessage(null);

		try {
			const res = await fetch("/api/testimonials", {
				method: "POST",
				headers: { "Content-Type":"application/json" },
				body: JSON.stringify({
					action: "create",
					content: newContent.trim(),
					company: newCompany.trim() || undefined,
				}),
			});
			const data = await res.json();

			if (!res.ok) {
				setSubmitMessage({
					type: "error",
					text: data.error || "Failed to submit",
				});
				return;
			}

			if (data.item) {
				setTestimonials((prev) => [data.item, ...prev]);
			}
			setNewContent("");
			setNewCompany("");
			setSubmitMessage({ type: "success", text:"Testimonial submitted!" });
		} catch {
			setSubmitMessage({ type: "error", text:"Connection error" });
		} finally {
			setSubmitting(false);
		}
	};

	const handleDelete = async (id: number) => {
		try {
			const res = await fetch("/api/testimonials", {
				method: "POST",
				headers: { "Content-Type":"application/json" },
				body: JSON.stringify({ action: "delete", testimonialId: id }),
			});
			if (res.ok) {
				setTestimonials((prev) => prev.filter((t) => t.id !== id));
			}
		} catch {
			// silent
		}
	};

	const handleLogout = async () => {
		try {
			await fetch("/api/auth/logout", {
				method: "POST",
				credentials: "include",
			});
		} catch {
			// silent
		}
		setAuthUser(null);
	};

	const firstRow = testimonials.slice(0, Math.ceil(testimonials.length / 2));
	const secondRow = testimonials.slice(Math.ceil(testimonials.length / 2));

	return (
		<section className="relative overflow-hidden px-4 py-16 sm:px-6 md:py-24 lg:px-8">
			<div className="mx-auto max-w-5xl w-full space-y-10 md:space-y-16">
				<SectionHeading
					eyebrow="Feedback"
					title="Testimonials"
					description="What people say about working with me"
				/>

				{loading ? (
					<div className="flex flex-wrap items-stretch justify-center gap-4 overflow-hidden" aria-busy="true" aria-label="Loading testimonials">
						{[...Array(3)].map((_, i) => (
							<div
								key={i}
								data-awaiting="true"
								className="card-awaiting w-[15rem] sm:w-72 shrink-0 rounded-2xl border border-border/60 bg-card/70 p-4 shadow-sm backdrop-blur-sm"
							>
								<div className="flex items-start gap-3">
									<Skeleton className="size-8 rounded-full" />
									<div className="flex-1 space-y-2">
										<Skeleton className="h-3.5 w-24" />
										<Skeleton className="h-3 w-16" />
									</div>
								</div>
								<div className="mt-4 space-y-2">
									<Skeleton className="h-3.5 w-full" />
									<Skeleton className="h-3.5 w-11/12" />
									<Skeleton className="h-3.5 w-3/4" />
								</div>
							</div>
						))}
					</div>
				) : testimonials.length === 0 ? (
					<div className="text-center py-12 text-muted-foreground">
						<p className="text-lg">No testimonials yet.</p>
						<p className="mt-1 text-sm">
							Be the first to leave a review by signing in below.
						</p>
					</div>
				) : (
					<div className="relative flex w-full flex-col items-center justify-center overflow-hidden">
						<Marquee className="[--duration:20s]">
							{firstRow.map((review) => (
								<ReviewCard
									key={review.id}
									authorName={review.authorName}
									authorAvatar={review.authorAvatar}
									authorProfileUrl={review.authorProfileUrl}
									content={review.content}
									provider={review.provider}
									company={review.company}
									createdAt={review.createdAt}
								/>
							))}
						</Marquee>
						{secondRow.length > 0 && (
							<Marquee reverse className="[--duration:20s]">
								{secondRow.map((review) => (
									<ReviewCard
										key={review.id}
										authorName={review.authorName}
										authorAvatar={review.authorAvatar}
										authorProfileUrl={review.authorProfileUrl}
										content={review.content}
										provider={review.provider}
										company={review.company}
										createdAt={review.createdAt}
									/>
								))}
							</Marquee>
						)}
						<div className="from-background pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r" />
						<div className="from-background pointer-events-none absolute inset-y-0 right-0 w-1/4 bg-gradient-to-l" />
					</div>
				)}

				<div className="mx-auto max-w-lg space-y-6">
					{authLoading ? (
						<div className="flex justify-center py-4">
							<Spinner className="size-6" />
						</div>
					) : authUser ? (
						<div className="space-y-5">
							<div className="flex items-center justify-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
								{authUser.avatar ? (
									<img
										src={authUser.avatar}
										alt={authUser.name}
										className="size-12 rounded-full ring-2 ring-primary/20"
										loading="lazy"
										decoding="async"
									/>
								) : (
									<div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
										{authUser.name.charAt(0).toUpperCase()}
									</div>
								)}
								<div className="flex-1 text-left">
									<p className="text-sm font-semibold">{authUser.name}</p>
									<p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
										<ProviderIcon
											provider={authUser.provider}
											className="text-muted-foreground/70"
										/>
										Signed in
									</p>
								</div>
								<Button
									variant="ghost"
									size="sm"
									onClick={handleLogout}
									className="text-xs text-muted-foreground"
								>
									Sign out
								</Button>
							</div>

							{submitMessage?.type === "success" ? (
								<div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center dark:border-green-900/50 dark:bg-green-950/30">
									<p className="text-sm font-medium text-green-700 dark:text-green-400">
										Thank you! Your testimonial has been submitted.
									</p>
									<Button
										type="button"
										variant="link"
										size="sm"
										onClick={() => {
											setSubmitMessage(null);
											setNewContent("");
											setNewCompany("");
										}}
										className="mt-2 h-auto p-0 text-xs text-green-600 underline dark:text-green-500"
									>
										Write another
									</Button>
								</div>
							) : (
								<form onSubmit={handleSubmit} className="space-y-3">
									<textarea
										value={newContent}
										onChange={(e) => setNewContent(e.target.value)}
										placeholder="Share your experience working with me..."
										maxLength={500}
										rows={4}
										className="w-full resize-none rounded-xl border bg-card px-4 py-3 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
									/>
									<input
										type="text"
										value={newCompany}
										onChange={(e) => setNewCompany(e.target.value)}
										placeholder="Where do you work? (optional)"
										maxLength={80}
										className="w-full rounded-xl border bg-card px-4 py-3 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
									/>
									<div className="flex items-center justify-between">
										<p className="text-xs text-muted-foreground">
											{newContent.length}/500
										</p>
										<Button
											type="submit"
											size="sm"
											disabled={!newContent.trim() || submitting}
											className="gap-1.5"
										>
											{submitting ? (
												<div className="size-4 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground animate-spin" />
											) : (
												<Send className="size-3.5" />
											)}
											Submit
										</Button>
									</div>
									{submitMessage?.type === "error" && (
										<p className="text-center text-xs text-red-600 dark:text-red-400">
											{submitMessage.text}
										</p>
									)}
								</form>
							)}

							{testimonials.some((t) => t.userId === authUser.id) && (
								<div className="space-y-2">
									<p className="text-center text-xs text-muted-foreground">
										Your testimonials
									</p>
									<div className="space-y-2">
										{testimonials
											.filter((t) => t.userId === authUser.id)
											.map((t) => (
												<div
													key={t.id}
													className="flex items-start justify-between gap-2 rounded-lg border bg-background/50 px-3 py-2"
												>
													<p className="line-clamp-2 flex-1 text-xs">
														{t.content}
													</p>
													<Button
														type="button"
														variant="ghost"
														size="icon"
														onClick={() => handleDelete(t.id)}
														className="size-6 shrink-0 p-0 text-muted-foreground transition-colors"
														aria-label="Delete testimonial"
													>
														<Trash2 className="size-3.5" />
													</Button>
												</div>
											))}
									</div>
								</div>
							)}
						</div>
					) : (
						<div className="space-y-4">
							<p className="text-center text-sm text-muted-foreground">
								Sign in to leave a testimonial
							</p>
							<div className="flex flex-col sm:flex-row items-center justify-center gap-3">
								<Button
									variant="outline"
									size="sm"
									onClick={() => (window.location.href = "/api/auth/github")}
									className="gap-2"
								>
									<FaGithub className="size-4" />
									GitHub
								</Button>
								<Button
									variant="outline"
									size="sm"
									onClick={() => (window.location.href = "/api/auth/google")}
									className="gap-2"
								>
									<FaGoogle className="size-4" />
									Google
								</Button>
							</div>
						</div>
					)}
				</div>
			</div>
		</section>
	);
}
