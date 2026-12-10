import { describe, expect, it } from "vitest";
import { sortProjects } from "./project-order";

const project = (
	id: number,
	sortOrder: number | undefined,
	startDate: string,
) => ({ id, sortOrder, startDate, title: `Project ${id}` });

describe("sortProjects", () => {
	it("uses the admin display order first", () => {
		const sorted = sortProjects([
			project(1, 2, "2025-01-01"),
			project(2, 0, "2024-01-01"),
			project(3, 1, "2023-01-01"),
		]);

		expect(sorted.map((item) => item.id)).toEqual([2, 3, 1]);
	});

	it("falls back to newest-first when orders are equal", () => {
		const sorted = sortProjects([
			project(1, 0, "2023-01-01"),
			project(2, 0, "2025-01-01"),
			project(3, 0, "2024-01-01"),
		]);

		expect(sorted.map((item) => item.id)).toEqual([2, 3, 1]);
	});

	it("treats a missing order as zero without mutating the input", () => {
		const input = [
			project(1, undefined, "2025-01-01"),
			project(2, 1, "2024-01-01"),
		];
		const sorted = sortProjects(input);

		expect(sorted.map((item) => item.id)).toEqual([1, 2]);
		expect(input.map((item) => item.id)).toEqual([1, 2]);
	});
});
