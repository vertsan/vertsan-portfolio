import { createFileRoute } from "@tanstack/react-router";
import {
	Check,
	LoaderCircle,
	Plus,
	RotateCcw,
	Tag,
	Wrench,
} from "lucide-react";
import { type FormEvent, useCallback, useEffect, useState } from "react";

type Category = {
	id: string;
	slug: string;
	name: string;
	description: string;
	sortOrder: number;
	isActive: boolean;
};
type Service = {
	id: string;
	categoryId: string;
	slug: string;
	name: string;
	description: string;
	startingPriceUsd: number | null;
	startingPriceKhr: number | null;
	pricingType: string;
	sortOrder: number;
	isActive: boolean;
};
type Catalog = {
	categories: Category[];
	services: Service[];
	packages: unknown[];
};
type Notice = { kind: "success" | "error"; text: string } | null;
const control =
	"mt-1.5 min-h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20";

export const Route = createFileRoute("/admin/services")({
	component: AdminServices,
});

function AdminServices() {
	const [catalog, setCatalog] = useState<Catalog>({
		categories: [],
		services: [],
		packages: [],
	});
	const [loading, setLoading] = useState(true);
	const [busy, setBusy] = useState(false);
	const [notice, setNotice] = useState<Notice>(null);
	const [editingCategory, setEditingCategory] = useState<Category | null>(null);
	const [editingService, setEditingService] = useState<Service | null>(null);

	const load = useCallback(async () => {
		setLoading(true);
		try {
			const response = await fetch("/api/services");
			const data = await response.json();
			if (!response.ok)
				throw new Error(data.error || "Could not load service data.");
			setCatalog(data);
		} catch (error) {
			setNotice({
				kind: "error",
				text:
					error instanceof Error
						? error.message
						: "Could not load service data.",
			});
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		void load();
	}, [load]);

	async function save(
		entity: "category" | "service",
		action: "create" | "update" | "delete",
		id?: string,
		data?: Record<string, unknown>,
	) {
		setBusy(true);
		setNotice(null);
		try {
			const response = await fetch("/api/services", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ entity, action, id, data }),
			});
			const result = await response.json();
			if (!response.ok)
				throw new Error(result.error || "Could not save changes.");
			setNotice({
				kind: "success",
				text:
					action === "delete"
						? "Category removed or service archived."
						: "Changes saved. The public catalog is updated.",
			});
			setEditingCategory(null);
			setEditingService(null);
			await load();
		} catch (error) {
			setNotice({
				kind: "error",
				text:
					error instanceof Error ? error.message : "Could not save changes.",
			});
		} finally {
			setBusy(false);
		}
	}

	async function submitCategory(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		const payload = {
			slug: String(form.get("slug")),
			name: String(form.get("name")),
			description: String(form.get("description")),
			sortOrder: Number(form.get("sortOrder")),
			isActive: form.get("isActive") === "on",
		};
		await save(
			"category",
			editingCategory ? "update" : "create",
			editingCategory?.id,
			payload,
		);
	}
	async function submitService(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		const usd = String(form.get("startingPriceUsd") ?? "");
		const khr = String(form.get("startingPriceKhr") ?? "");
		const payload = {
			categoryId: String(form.get("categoryId")),
			slug: String(form.get("slug")),
			name: String(form.get("name")),
			description: String(form.get("description")),
			startingPriceUsd: usd ? Number(usd) : null,
			startingPriceKhr: khr ? Number(khr) : null,
			pricingType: String(form.get("pricingType")),
			sortOrder: Number(form.get("sortOrder")),
			isActive: form.get("isActive") === "on",
		};
		await save(
			"service",
			editingService ? "update" : "create",
			editingService?.id,
			payload,
		);
	}

	return (
		<div className="mx-auto max-w-6xl space-y-7">
			<header className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">
						Business content
					</p>
					<h1 className="mt-1 text-3xl font-bold tracking-tight">
						Services & categories
					</h1>
					<p className="mt-2 text-sm text-muted-foreground">
						Maintain the live public catalog and indicative starting prices.
					</p>
				</div>
				<button
					type="button"
					onClick={() => void load()}
					className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm"
				>
					<RotateCcw className="size-4" />
					Refresh
				</button>
			</header>
			{notice && (
				<output
					className={`rounded-xl border px-4 py-3 text-sm ${notice.kind === "error" ? "border-destructive/30 bg-destructive/5 text-destructive" : "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300"}`}
				>
					{notice.text}
				</output>
			)}
			<div className="grid gap-6 xl:grid-cols-2">
				<section className="rounded-2xl border border-border bg-card">
					<div className="flex items-center justify-between border-b border-border p-5">
						<div className="flex items-center gap-3">
							<span className="flex size-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600">
								<Tag className="size-4" />
							</span>
							<div>
								<h2 className="font-semibold">Categories</h2>
								<p className="text-xs text-muted-foreground">
									{catalog.categories.length} categories
								</p>
							</div>
						</div>
						<button
							type="button"
							onClick={() =>
								setEditingCategory({
									id: "",
									slug: "",
									name: "",
									description: "",
									sortOrder: catalog.categories.length,
									isActive: true,
								})
							}
							className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-muted"
						>
							<Plus className="size-4" />
							Add
						</button>
					</div>
					{(editingCategory || (!catalog.categories.length && !loading)) && (
						<form
							key={editingCategory?.id || "new-category"}
							onSubmit={submitCategory}
							className="grid gap-3 border-b border-border bg-muted/20 p-5 sm:grid-cols-2"
						>
							<label className="text-xs font-medium">
								Name
								<input
									name="name"
									className={control}
									defaultValue={editingCategory?.name}
									required
									maxLength={100}
								/>
							</label>
							<label className="text-xs font-medium">
								URL slug
								<input
									name="slug"
									className={control}
									defaultValue={editingCategory?.slug}
									pattern="[a-z0-9]+(-[a-z0-9]+)*"
									required
									maxLength={80}
								/>
							</label>
							<label className="text-xs font-medium sm:col-span-2">
								Description
								<input
									name="description"
									className={control}
									defaultValue={editingCategory?.description}
									maxLength={500}
								/>
							</label>
							<label className="text-xs font-medium">
								Sort order
								<input
									name="sortOrder"
									type="number"
									min="0"
									className={control}
									defaultValue={editingCategory?.sortOrder ?? 0}
								/>
							</label>
							<label className="flex items-center gap-2 pt-5 text-xs">
								<input
									type="checkbox"
									name="isActive"
									defaultChecked={editingCategory?.isActive ?? true}
								/>
								Published
							</label>
							<div className="flex gap-2 sm:col-span-2">
								<button
									type="submit"
									disabled={busy}
									className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
								>
									{editingCategory?.id ? "Save category" : "Create category"}
								</button>
								<button
									type="button"
									onClick={() => setEditingCategory(null)}
									className="rounded-lg border border-border px-4 py-2 text-xs"
								>
									Cancel
								</button>
							</div>
						</form>
					)}
					<div className="divide-y divide-border">
						{loading ? (
							<div className="p-6 text-center text-sm text-muted-foreground">
								<LoaderCircle className="mr-2 inline size-4 animate-spin" />
								Loading…
							</div>
						) : (
							catalog.categories.map((category) => (
								<div
									key={category.id}
									className="flex items-start justify-between gap-4 p-4"
								>
									<div className="min-w-0">
										<p className="font-medium">
											{category.name}
											<span
												className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${category.isActive ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}
											>
												{category.isActive ? "Live" : "Hidden"}
											</span>
										</p>
										<p className="mt-1 truncate text-xs text-muted-foreground">
											/{category.slug} ·{" "}
											{
												catalog.services.filter(
													(service) => service.categoryId === category.id,
												).length
											}{" "}
											services
										</p>
									</div>
									<div className="flex shrink-0 gap-3 text-xs">
										<button
											type="button"
											onClick={() => setEditingCategory(category)}
											className="font-medium hover:underline"
										>
											Edit
										</button>
										<button
											type="button"
											onClick={() => {
												if (window.confirm(`Delete “${category.name}”?`))
													void save("category", "delete", category.id);
											}}
											className="text-destructive hover:underline"
										>
											Delete
										</button>
									</div>
								</div>
							))
						)}
					</div>
				</section>

				<section className="rounded-2xl border border-border bg-card">
					<div className="flex items-center justify-between border-b border-border p-5">
						<div className="flex items-center gap-3">
							<span className="flex size-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
								<Wrench className="size-4" />
							</span>
							<div>
								<h2 className="font-semibold">Service offerings</h2>
								<p className="text-xs text-muted-foreground">
									{catalog.services.length} services
								</p>
							</div>
						</div>
						<button
							type="button"
							disabled={!catalog.categories.length}
							onClick={() =>
								setEditingService({
									id: "",
									categoryId: catalog.categories[0]?.id ?? "",
									slug: "",
									name: "",
									description: "",
									startingPriceUsd: null,
									startingPriceKhr: null,
									pricingType: "custom",
									sortOrder: catalog.services.length,
									isActive: true,
								})
							}
							className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold hover:bg-muted disabled:opacity-40"
						>
							<Plus className="size-4" />
							Add
						</button>
					</div>
					{editingService && (
						<form
							key={editingService.id || "new-service"}
							onSubmit={submitService}
							className="grid gap-3 border-b border-border bg-muted/20 p-5 sm:grid-cols-2"
						>
							<label className="text-xs font-medium sm:col-span-2">
								Category
								<select
									name="categoryId"
									className={control}
									defaultValue={editingService.categoryId}
									required
								>
									{catalog.categories.map((category) => (
										<option key={category.id} value={category.id}>
											{category.name}
										</option>
									))}
								</select>
							</label>
							<label className="text-xs font-medium">
								Name
								<input
									name="name"
									className={control}
									defaultValue={editingService.name}
									required
									maxLength={120}
								/>
							</label>
							<label className="text-xs font-medium">
								URL slug
								<input
									name="slug"
									className={control}
									defaultValue={editingService.slug}
									pattern="[a-z0-9]+(-[a-z0-9]+)*"
									required
									maxLength={100}
								/>
							</label>
							<label className="text-xs font-medium sm:col-span-2">
								Description
								<textarea
									name="description"
									className={`${control} min-h-20 resize-y`}
									defaultValue={editingService.description}
									required
									minLength={10}
									maxLength={1200}
								/>
							</label>
							<label className="text-xs font-medium">
								Starting price (USD)
								<input
									name="startingPriceUsd"
									type="number"
									min="0"
									className={control}
									defaultValue={editingService.startingPriceUsd ?? ""}
								/>
							</label>
							<label className="text-xs font-medium">
								Starting price (KHR)
								<input
									name="startingPriceKhr"
									type="number"
									min="0"
									className={control}
									defaultValue={editingService.startingPriceKhr ?? ""}
								/>
							</label>
							<label className="text-xs font-medium">
								Pricing type
								<select
									name="pricingType"
									className={control}
									defaultValue={editingService.pricingType}
								>
									<option value="custom">Custom quote</option>
									<option value="starting_at">Starting at</option>
									<option value="fixed">Fixed</option>
									<option value="hourly">Hourly</option>
								</select>
							</label>
							<label className="text-xs font-medium">
								Sort order
								<input
									name="sortOrder"
									type="number"
									min="0"
									className={control}
									defaultValue={editingService.sortOrder}
								/>
							</label>
							<label className="flex items-center gap-2 text-xs">
								<input
									type="checkbox"
									name="isActive"
									defaultChecked={editingService.isActive}
								/>
								Published
							</label>
							<div className="flex gap-2 sm:col-span-2">
								<button
									type="submit"
									disabled={busy}
									className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
								>
									{editingService.id ? "Save service" : "Create service"}
								</button>
								<button
									type="button"
									onClick={() => setEditingService(null)}
									className="rounded-lg border border-border px-4 py-2 text-xs"
								>
									Cancel
								</button>
							</div>
						</form>
					)}
					<div className="divide-y divide-border">
						{loading ? (
							<div className="p-6 text-center text-sm text-muted-foreground">
								<LoaderCircle className="mr-2 inline size-4 animate-spin" />
								Loading…
							</div>
						) : (
							catalog.services.map((service) => (
								<div
									key={service.id}
									className="flex items-start justify-between gap-4 p-4"
								>
									<div className="min-w-0">
										<p className="truncate font-medium">
											{service.name}
											<span
												className={`ml-2 rounded-full px-2 py-0.5 text-[10px] ${service.isActive ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" : "bg-muted text-muted-foreground"}`}
											>
												{service.isActive ? "Live" : "Hidden"}
											</span>
										</p>
										<p className="mt-1 text-xs text-muted-foreground">
											{catalog.categories.find(
												(category) => category.id === service.categoryId,
											)?.name ?? "Uncategorized"}{" "}
											·{" "}
											{service.startingPriceUsd != null
												? `From $${service.startingPriceUsd.toLocaleString()}`
												: "Custom pricing"}
										</p>
									</div>
									<div className="flex shrink-0 gap-3 text-xs">
										<button
											type="button"
											onClick={() => setEditingService(service)}
											className="font-medium hover:underline"
										>
											Edit
										</button>
										{service.isActive && (
											<button
												type="button"
												onClick={() =>
													void save("service", "delete", service.id)
												}
												className="text-destructive hover:underline"
											>
												Archive
											</button>
										)}
									</div>
								</div>
							))
						)}
					</div>
				</section>
			</div>
			<div className="rounded-xl border border-border bg-muted/30 p-4 text-xs leading-5 text-muted-foreground">
				<Check className="mr-2 inline size-3.5 text-primary" />
				Catalog content comes from the database. Updates are immediately
				reflected on the public services page. Packages can be seeded and
				displayed; package editing is not yet part of this workspace.
			</div>
		</div>
	);
}
