import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Code2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "#/components/ui/button";
import PixelCard from "#/components/ui/PixelCard";
import { useIsDark } from "#/lib/useIsDark";

type Category = { id: string; name: string; description: string };
type Service = {
	id: string;
	categoryId: string;
	name: string;
	description: string;
	startingPriceUsd: number | null;
	startingPriceKhr: number | null;
	pricingType: string;
};
type Package = {
	id: string;
	name: string;
	description: string;
	currency: string;
	price: number | null;
	pricingType: string;
	features: string[];
};

export const Route = createFileRoute("/services")({
	head: () => ({
		meta: [
			{ title: "Services | VertSan" },
			{
				name: "description",
				content:
					"Custom web, mobile, e-commerce and business software development services from VertSan.",
			},
		],
	}),
	component: ServicesPage,
});

function ServicesPage() {
	const [catalog, setCatalog] = useState<{
		categories: Category[];
		services: Service[];
		packages: Package[];
	}>({ categories: [], services: [], packages: [] });
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [activeCategory, setActiveCategory] = useState("all");
	const isDark = useIsDark();

	useEffect(() => {
		fetch("/api/services")
			.then(async (response) => {
				const data = await response.json();
				if (!response.ok)
					throw new Error(
						data.error || "Services are temporarily unavailable.",
					);
				setCatalog(data);
			})
			.catch((cause: unknown) =>
				setError(
					cause instanceof Error
						? cause.message
						: "Could not load the service catalog.",
				),
			)
			.finally(() => setLoading(false));
	}, []);

	const visibleServices = useMemo(
		() =>
			activeCategory === "all"
				? catalog.services
				: catalog.services.filter(
						(service) => service.categoryId === activeCategory,
					),
		[activeCategory, catalog.services],
	);

	return (
		<main className="mx-auto w-full max-w-7xl px-5 pb-24 pt-20 sm:px-8 sm:pt-28">
			<section className="mx-auto max-w-3xl text-center">
				<div className="mx-auto mb-6 flex size-12 items-center justify-center rounded-2xl border border-border bg-card shadow-sm">
					<Code2 className="size-5 text-primary" />
				</div>
				<p className="mb-4 text-xs font-semibold uppercase tracking-[.24em] text-muted-foreground">
					Custom software, made around you
				</p>
				<h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-6xl">
					The right solution starts with{" "}
					<span className="text-muted-foreground">your problem.</span>
				</h1>
				<p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
					From a first MVP to the systems that keep a business moving, get a
					practical build shaped around your goals, team, and budget.
				</p>
				<div className="mt-8 flex flex-wrap items-center justify-center gap-3">
					<Button asChild>
						<Link to="/request-project">
							Tell me what you’re building{" "}
							<ArrowRight className="ml-2 size-4" />
						</Link>
					</Button>
					<span className="text-xs text-muted-foreground">
						No technical brief required
					</span>
				</div>
			</section>

			<section className="mt-20" aria-labelledby="catalog-heading">
				<div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
					<div>
						<p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">
							Services
						</p>
						<h2
							id="catalog-heading"
							className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"
						>
							Ways I can help
						</h2>
					</div>
					<p className="max-w-md text-sm leading-6 text-muted-foreground">
						Every engagement is scoped to the work that matters. If your idea
						doesn’t fit a category, send a custom request.
					</p>
				</div>
				{!loading && !error && catalog.categories.length > 0 && (
					<fieldset className="mt-7 flex gap-2 overflow-x-auto pb-2">
						<legend className="sr-only">Filter services by category</legend>
						<button
							type="button"
							onClick={() => setActiveCategory("all")}
							className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${activeCategory === "all" ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"}`}
						>
							All services
						</button>
						{catalog.categories.map((category) => (
							<button
								type="button"
								key={category.id}
								onClick={() => setActiveCategory(category.id)}
								className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${activeCategory === category.id ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground"}`}
							>
								{category.name}
							</button>
						))}
					</fieldset>
				)}
				{loading ? (
					<div
						className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
						aria-busy="true"
					>
						{[...Array(6)].map((_, i) => (
							<article
								key={i}
								data-awaiting="true"
								className="card-awaiting flex min-h-52 flex-col rounded-2xl border border-border/80 bg-card p-5"
							>
								<div className="mb-4 size-9 rounded-xl bg-muted" />
								<div className="h-2.5 w-20 rounded bg-muted" />
								<div className="mt-3 h-5 w-2/3 rounded bg-muted" />
								<div className="mt-3 flex-1 space-y-2">
									<div className="h-3.5 w-full rounded bg-muted" />
									<div className="h-3.5 w-5/6 rounded bg-muted" />
									<div className="h-3.5 w-2/3 rounded bg-muted" />
								</div>
								<div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
									<div className="h-3 w-20 rounded bg-muted" />
									<div className="h-3 w-14 rounded bg-muted" />
								</div>
							</article>
						))}
					</div>
				) : error ? (
					<div
						role="alert"
						className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 p-6 text-sm text-muted-foreground"
					>
						{error}
					</div>
				) : visibleServices.length ? (
					<div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
						{visibleServices.map((service) => {
							const category = catalog.categories.find(
								(item) => item.id === service.categoryId,
							);
							return (
								<article
									key={service.id}
									className="group flex min-h-52 flex-col rounded-2xl border border-border/80 bg-card p-5 transition hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-lg hover:shadow-black/[.03]"
								>
									<span className="mb-4 flex size-9 items-center justify-center rounded-xl bg-muted text-foreground">
										<Sparkles className="size-4" />
									</span>
									<p className="text-[11px] font-semibold uppercase tracking-[.16em] text-muted-foreground">
										{category?.name}
									</p>
									<h3 className="mt-1.5 text-lg font-semibold tracking-tight">
										{service.name}
									</h3>
									<p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
										{service.description}
									</p>
									<div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
										<span className="text-xs text-muted-foreground">
											{service.pricingType === "custom" ? (
												"Custom quote"
											) : (
												<>
													From{" "}
													{service.startingPriceUsd != null
														? `$${service.startingPriceUsd.toLocaleString()} USD`
														: `${(service.startingPriceKhr ?? 0).toLocaleString()} KHR`}
												</>
											)}
										</span>
										<Link
											to="/request-project"
											search={{ service: service.id }}
											className="inline-flex items-center gap-1 text-xs font-semibold text-foreground"
										>
											Discuss{" "}
											<ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
										</Link>
									</div>
								</article>
							);
						})}
					</div>
				) : (
					<p className="mt-8 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
						No services are published in this category yet. Send a custom
						request and we’ll scope it together.
					</p>
				)}
			</section>

			{(loading || catalog.packages.length > 0) && (
				<section
					id="pricing"
					className="mt-24 scroll-mt-24"
					aria-labelledby="packages-heading"
				>
					<div className="mx-auto max-w-3xl text-center">
						<p className="text-xs font-semibold uppercase tracking-[.22em] text-primary">
							Clear starting points
						</p>
						<h2
							id="packages-heading"
							className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl"
						>
							Pricing that starts with your goals
						</h2>
						<p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
							Choose a starting point, then we’ll shape the scope, milestones,
							and final quote around your project.
						</p>
					</div>
					{loading ? (
						<div
							className="mt-9 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4"
							aria-busy="true"
						>
							{[...Array(4)].map((_, i) => (
								<div
									key={i}
									data-awaiting="true"
									className="card-awaiting flex min-h-[24rem] flex-col rounded-3xl border border-border/80 bg-card p-6 sm:p-7"
								>
									<div className="h-2.5 w-24 rounded bg-muted" />
									<div className="mt-4 h-7 w-2/3 rounded bg-muted" />
									<div className="mt-3 h-4 w-full rounded bg-muted" />
									<div className="mt-2 h-4 w-4/5 rounded bg-muted" />
									<div className="mt-6 border-t border-border/70 pt-5">
										<div className="h-2.5 w-20 rounded bg-muted" />
										<div className="mt-2 h-8 w-28 rounded bg-muted" />
									</div>
									<div className="mt-5 flex-1 space-y-3">
										<div className="h-3.5 w-full rounded bg-muted" />
										<div className="h-3.5 w-5/6 rounded bg-muted" />
										<div className="h-3.5 w-4/5 rounded bg-muted" />
									</div>
									<div className="mt-7 h-10 w-full rounded-md bg-muted" />
								</div>
							))}
						</div>
					) : (
						<div className="mt-9 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
							{catalog.packages.map((item, index) => {
								const featured = item.name.toLowerCase() === "professional";
								const variants = ["default", "blue", "yellow", "pink"] as const;
								return (
									<PixelCard
										key={item.id}
										variant={
											featured ? "blue" : variants[index % variants.length]
										}
										theme={isDark ? "dark" : "light"}
										className="pricing-pixel-card"
										gap={7}
										pixelSize={2.25}
										spotlight={0.45}
										glow={0.35}
										opacity={isDark ? 0.3 : 0.16}
										fade={0.82}
										introDelay={index * 100}
										radius={24}
									>
										<article
											className="flex h-full min-h-[24rem] flex-col p-6 sm:p-7"
											aria-labelledby={`package-${item.id}`}
										>
											<div className="flex min-h-7 items-center justify-between gap-3">
												<p className="text-[10px] font-semibold uppercase tracking-[.18em] text-muted-foreground">
													{item.pricingType === "custom"
														? "Made to fit"
														: "Project package"}
												</p>
												{featured && (
													<span className="rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-foreground">
														Most popular
													</span>
												)}
											</div>
											<h3
												id={`package-${item.id}`}
												className="mt-3 text-xl font-semibold tracking-tight"
											>
												{item.name}
											</h3>
											<p className="mt-2 min-h-[3.5rem] text-sm leading-6 text-muted-foreground">
												{item.description}
											</p>
											<div className="mt-5 border-t border-border/70 pt-5">
												<p className="text-[10px] font-medium uppercase tracking-[.16em] text-muted-foreground">
													{item.price != null
														? item.pricingType === "starting_at"
															? "Starting from"
															: "Indicative price"
														: "Investment"}
												</p>
												<p className="mt-1 text-3xl font-semibold tracking-tight">
													{item.price != null
														? `${item.currency === "USD" ? "$" : "៛"}${item.price.toLocaleString()}`
														: "Custom quote"}
													{item.price != null && (
														<span className="ml-1.5 text-xs font-medium text-muted-foreground">
															{item.currency}
														</span>
													)}
												</p>
											</div>
											{item.features.length > 0 && (
												<ul className="mt-5 flex-1 space-y-3">
													{item.features.map((feature) => (
														<li
															key={feature}
															className="flex gap-2.5 text-xs leading-5 text-muted-foreground"
														>
															<CheckCircle2
																aria-hidden="true"
																className="mt-0.5 size-3.5 shrink-0 text-primary"
															/>
															{feature}
														</li>
													))}
												</ul>
											)}
											<Button
												asChild
												variant={featured ? "default" : "outline"}
												className="mt-7 w-full"
											>
												<Link to="/request-project">
													Discuss this package{" "}
													<ArrowRight
														aria-hidden="true"
														className="ml-2 size-4"
													/>
												</Link>
											</Button>
										</article>
									</PixelCard>
								);
							})}
						</div>
					)}
					<p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
						All prices are indicative starting points. Final pricing depends on
						your requirements, integrations, and delivery scope; USD and KHR
						estimates are available.
					</p>
				</section>
			)}

			<section className="mt-20 rounded-3xl border border-border bg-muted/40 px-6 py-10 text-center sm:px-12 sm:py-14">
				<p className="text-xs font-semibold uppercase tracking-[.2em] text-muted-foreground">
					Have a different idea?
				</p>
				<h2 className="mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight">
					You don’t need a complete spec to get started.
				</h2>
				<p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
					Tell me what’s slowing you down or what you wish existed. We’ll turn
					that into a clear next step together.
				</p>
				<Button asChild className="mt-7">
					<Link to="/request-project">
						Start a project request <ArrowRight className="ml-2 size-4" />
					</Link>
				</Button>
			</section>
		</main>
	);
}
