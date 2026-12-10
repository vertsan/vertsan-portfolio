import {
	createProjectRepository,
	type NewProject,
} from "#/repositories/project.repository";

function slugify(text: string): string {
	return (
		text
			.toLowerCase()
			.replace(/[^\w\s-]/g, "")
			.replace(/[\s_]+/g, "-")
			.replace(/^-+|-+$/g, "") || "untitled"
	);
}

export function createProjectService() {
	const repo = createProjectRepository();

	function normalizeSortOrder(value: unknown): number {
		const numeric = Number(value);
		return Number.isFinite(numeric) ? Math.max(0, Math.round(numeric)) : 0;
	}

	function list() {
		return repo.findAll();
	}

	function get(id: number) {
		return repo.findById(id);
	}

	function create(data: Record<string, unknown>) {
		const rawSlug = String(data.slug ?? "").trim();
		const input: NewProject = {
			title: String(data.title ?? ""),
			slug: rawSlug || slugify(String(data.title ?? "")),
			summary: String(data.summary ?? ""),
			status: String(data.status ?? ""),
			startDate: String(data.startDate ?? ""),
			endDate: String(data.endDate ?? ""),
			image: data.image ? String(data.image) : null,
			link: data.link ? String(data.link) : null,
			github: data.github ? String(data.github) : null,
			downloadAndroid: data.downloadAndroid
				? String(data.downloadAndroid)
				: null,
			downloadIos: data.downloadIos ? String(data.downloadIos) : null,
			tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
			content: String(data.content ?? ""),
			profit: Number.isFinite(Number(data.profit))
				? Math.max(0, Math.round(Number(data.profit)))
				: 0,
			sortOrder: normalizeSortOrder(data.sortOrder),
		};
		return repo.create(input);
	}

	function update(id: number, data: Partial<Record<string, unknown>>) {
		const input: Partial<NewProject> = { updatedAt: new Date() };
		if (data.title !== undefined) input.title = String(data.title);
		if (data.slug !== undefined)
			input.slug = String(data.slug).trim() || undefined;
		if (data.summary !== undefined) input.summary = String(data.summary);
		if (data.status !== undefined) input.status = String(data.status);
		if (data.startDate !== undefined) input.startDate = String(data.startDate);
		if (data.endDate !== undefined) input.endDate = String(data.endDate);
		if (data.image !== undefined)
			input.image = data.image ? String(data.image) : null;
		if (data.link !== undefined)
			input.link = data.link ? String(data.link) : null;
		if (data.github !== undefined)
			input.github = data.github ? String(data.github) : null;
		if (data.downloadAndroid !== undefined)
			input.downloadAndroid = data.downloadAndroid
				? String(data.downloadAndroid)
				: null;
		if (data.downloadIos !== undefined)
			input.downloadIos = data.downloadIos ? String(data.downloadIos) : null;
		if (data.tags !== undefined)
			input.tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
		if (data.content !== undefined) input.content = String(data.content);
		if (data.profit !== undefined)
			input.profit = Number.isFinite(Number(data.profit))
				? Math.max(0, Math.round(Number(data.profit)))
				: 0;
		if (data.sortOrder !== undefined)
			input.sortOrder = normalizeSortOrder(data.sortOrder);
		return repo.update(id, input);
	}

	function remove(id: number) {
		return repo.remove(id);
	}

	function reorder(ids: number[]) {
		return repo.reorder(ids.filter((id) => Number.isInteger(id)));
	}

	return { list, get, create, update, remove, reorder };
}
