export interface ProjectOrderFields {
	id?: number;
	sortOrder?: number | null;
	startDate?: string | null;
}

function toOrder(value: number | null | undefined): number {
	const numeric = Number(value);
	return Number.isFinite(numeric) ? numeric : 0;
}

function toTimestamp(value: string | null | undefined): number {
	if (!value) return 0;
	const timestamp = new Date(value).getTime();
	return Number.isFinite(timestamp) ? timestamp : 0;
}

/**
 * Admin display order wins. Projects that share an order (for example legacy
 * rows created before ordering existed) fall back to newest-first.
 */
export function compareProjects(
	a: ProjectOrderFields,
	b: ProjectOrderFields,
): number {
	const orderA = toOrder(a.sortOrder);
	const orderB = toOrder(b.sortOrder);
	if (orderA !== orderB) return orderA - orderB;

	const dateA = toTimestamp(a.startDate);
	const dateB = toTimestamp(b.startDate);
	if (dateA !== dateB) return dateB - dateA;

	return (a.id ?? 0) - (b.id ?? 0);
}

export function sortProjects<T extends ProjectOrderFields>(
	projects: readonly T[],
): T[] {
	return [...projects].sort(compareProjects);
}
