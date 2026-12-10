import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, LoaderCircle, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

type Inquiry = {
	id: string;
	reference: string;
	fullName: string;
	email: string;
	messenger: string | null;
	company: string | null;
	country: string;
	projectTitle: string;
	categoryId: string | null;
	serviceId: string | null;
	categoryName?: string | null;
	serviceName?: string | null;
	customService: string | null;
	description: string;
	problem: string | null;
	features: string[];
	preferredTechnologies: string | null;
	budgetRange: string | null;
	currency: string;
	expectedTimeline: string | null;
	preferredContactMethod: string;
	additionalNotes: string | null;
	status: string;
	createdAt: string;
};
const statuses = [
	{ value: "inquiry", label: "New" },
	{ value: "under_review", label: "Under review" },
	{ value: "quotation_sent", label: "Quotation sent" },
	{ value: "approved", label: "Approved" },
	{ value: "archived", label: "Archived" },
];
const statusStyle: Record<string, string> = {
	inquiry: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
	under_review: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
	quotation_sent: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
	approved: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
	archived: "bg-muted text-muted-foreground",
};

export const Route = createFileRoute("/admin/inquiries")({
	component: AdminInquiries,
});

function AdminInquiries() {
	const [items, setItems] = useState<Inquiry[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [filter, setFilter] = useState("all");
	const [updating, setUpdating] = useState("");
	const load = useCallback(async () => {
		setLoading(true);
		setError("");
		try {
			const response = await fetch("/api/inquiries");
			const data = await response.json();
			if (!response.ok)
				throw new Error(data.error || "Could not load project inquiries.");
			setItems(data.items ?? []);
		} catch (cause) {
			setError(
				cause instanceof Error
					? cause.message
					: "Could not load project inquiries.",
			);
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		void load();
	}, [load]);
	const visible = useMemo(
		() =>
			filter === "all" ? items : items.filter((item) => item.status === filter),
		[filter, items],
	);
	async function updateStatus(id: string, status: string) {
		setUpdating(id);
		setError("");
		try {
			const response = await fetch("/api/inquiries", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ id, status }),
			});
			const data = await response.json();
			if (!response.ok)
				throw new Error(data.error || "Could not update status.");
			setItems((current) =>
				current.map((item) => (item.id === id ? { ...item, status } : item)),
			);
		} catch (cause) {
			setError(
				cause instanceof Error ? cause.message : "Could not update status.",
			);
		} finally {
			setUpdating("");
		}
	}
	const counts = statuses.map((status) => ({
		...status,
		count: items.filter((item) => item.status === status.value).length,
	}));
	return (
		<div className="mx-auto max-w-7xl space-y-7">
			<header className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">
						Client acquisition
					</p>
					<h1 className="mt-1 text-3xl font-bold tracking-tight">
						Project inquiries
					</h1>
					<p className="mt-2 text-sm text-muted-foreground">
						Review requests, follow up, and track where each conversation
						stands.
					</p>
				</div>
				<button
					type="button"
					onClick={() => void load()}
					className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm"
				>
					<RefreshCw className="size-4" />
					Refresh
				</button>
			</header>
			{error && (
				<p
					role="alert"
					className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
				>
					{error}
				</p>
			)}
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
				<button
					type="button"
					onClick={() => setFilter("all")}
					className={`rounded-xl border p-4 text-left transition ${filter === "all" ? "border-foreground/30 bg-muted/50" : "border-border bg-card"}`}
				>
					<p className="text-xs text-muted-foreground">All requests</p>
					<p className="mt-1 text-2xl font-semibold">{items.length}</p>
				</button>
				{counts.map((item) => (
					<button
						type="button"
						key={item.value}
						onClick={() => setFilter(item.value)}
						className={`rounded-xl border p-4 text-left transition ${filter === item.value ? "border-foreground/30 bg-muted/50" : "border-border bg-card"}`}
					>
						<p className="text-xs text-muted-foreground">{item.label}</p>
						<p className="mt-1 text-2xl font-semibold">{item.count}</p>
					</button>
				))}
			</div>
			<section className="overflow-hidden rounded-2xl border border-border bg-card">
				<div className="flex items-center justify-between border-b border-border px-5 py-4">
					<div>
						<h2 className="font-semibold">Requests</h2>
						<p className="mt-0.5 text-xs text-muted-foreground">
							Showing up to the latest 250 submissions
						</p>
					</div>
					<span className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
						{visible.length} shown
					</span>
				</div>
				{loading ? (
					<div className="p-12 text-center text-sm text-muted-foreground">
						<LoaderCircle className="mr-2 inline size-4 animate-spin" />
						Loading inquiries…
					</div>
				) : visible.length === 0 ? (
					<div className="p-12 text-center">
						<p className="font-medium">No inquiries to show</p>
						<p className="mt-1 text-sm text-muted-foreground">
							New project requests will appear here.
						</p>
					</div>
				) : (
					<div className="divide-y divide-border">
						{visible.map((item) => (
							<article key={item.id} className="p-5 sm:p-6">
								<div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
									<div className="min-w-0 flex-1">
										<div className="flex flex-wrap items-center gap-2">
											<span className="font-mono text-[11px] text-muted-foreground">
												{item.reference}
											</span>
											<span
												className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle[item.status] ?? statusStyle.inquiry}`}
											>
												{statuses.find((status) => status.value === item.status)
													?.label ?? item.status}
											</span>
											<span className="text-xs text-muted-foreground">
												{new Date(item.createdAt).toLocaleString()}
											</span>
										</div>
										<h3 className="mt-2 text-lg font-semibold tracking-tight">
											{item.projectTitle}
										</h3>
										<p className="mt-1 text-sm text-muted-foreground">
											{item.fullName}
											{item.company ? ` · ${item.company}` : ""} ·{" "}
											{item.country}
										</p>
										<div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
											<a
												href={`mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`Re: ${item.reference} — ${item.projectTitle}`)}`}
												className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
											>
												{item.email}
												<ArrowUpRight className="size-3" />
											</a>
											{item.messenger && (
												<span className="text-muted-foreground">
													{item.preferredContactMethod}: {item.messenger}
												</span>
											)}
										</div>
										<details className="mt-4 rounded-xl border border-border bg-muted/20 p-4">
											<summary className="cursor-pointer text-xs font-semibold">
												Review full brief
											</summary>
											<div className="mt-4 space-y-4 text-sm">
												<div>
													<p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
														Description
													</p>
													<p className="mt-1 whitespace-pre-wrap leading-6">
														{item.description}
													</p>
												</div>
												{item.problem && (
													<div>
														<p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
															Problem to solve
														</p>
														<p className="mt-1 whitespace-pre-wrap leading-6">
															{item.problem}
														</p>
													</div>
												)}
												{item.features?.length > 0 && (
													<div>
														<p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
															Requested features
														</p>
														<ul className="mt-1 list-inside list-disc text-sm leading-6">
															{item.features.map((feature) => (
																<li key={feature}>{feature}</li>
															))}
														</ul>
													</div>
												)}
												<div className="grid gap-3 sm:grid-cols-2">
													<p>
														<span className="text-muted-foreground">
															Service:{" "}
														</span>
														{item.serviceName ||
															item.customService ||
															item.categoryName ||
															"Custom request"}
													</p>
													<p>
														<span className="text-muted-foreground">
															Budget:{" "}
														</span>
														{item.budgetRange
															? `${item.budgetRange} ${item.currency}`
															: "Not specified"}
													</p>
													<p>
														<span className="text-muted-foreground">
															Timeline:{" "}
														</span>
														{item.expectedTimeline || "Flexible"}
													</p>
													<p>
														<span className="text-muted-foreground">
															Technologies:{" "}
														</span>
														{item.preferredTechnologies || "Not specified"}
													</p>
												</div>
												{item.additionalNotes && (
													<div>
														<p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
															Additional notes
														</p>
														<p className="mt-1 whitespace-pre-wrap leading-6">
															{item.additionalNotes}
														</p>
													</div>
												)}
											</div>
										</details>
									</div>
									<div className="flex shrink-0 flex-row items-center gap-2 md:flex-col md:items-end">
										<label className="sr-only" htmlFor={`status-${item.id}`}>
											Update status for {item.projectTitle}
										</label>
										<select
											id={`status-${item.id}`}
											disabled={updating === item.id}
											value={item.status}
											onChange={(event) =>
												void updateStatus(item.id, event.target.value)
											}
											className="h-9 rounded-lg border border-input bg-background px-2.5 text-xs"
										>
											{statuses.map((status) => (
												<option key={status.value} value={status.value}>
													{status.label}
												</option>
											))}
										</select>
										{updating === item.id && (
											<LoaderCircle className="size-4 animate-spin text-muted-foreground" />
										)}
									</div>
								</div>
							</article>
						))}
					</div>
				)}
			</section>
		</div>
	);
}
