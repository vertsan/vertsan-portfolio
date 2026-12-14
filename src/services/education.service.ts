import {
	createEducationRepository,
	type NewEducation,
} from "#/repositories/education.repository";
import { normalizeActivityGallery } from "#/types/activity-gallery";

export function createEducationService() {
	const repo = createEducationRepository();

	function list() {
		return repo.findAll();
	}

	function get(id: number) {
		return repo.findById(id);
	}

	function create(data: Record<string, unknown>) {
		const input: NewEducation = {
			school: String(data.school ?? ""),
			summary: String(data.summary ?? ""),
			degree: data.degree ? String(data.degree) : null,
			fieldOfStudy: data.fieldOfStudy ? String(data.fieldOfStudy) : null,
			location: data.location ? String(data.location) : null,
			startDate: String(data.startDate ?? ""),
			endDate: data.endDate ? String(data.endDate) : null,
			tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
			content: String(data.content ?? ""),
			gallery: normalizeActivityGallery(data.gallery),
		};
		return repo.create(input);
	}

	function update(id: number, data: Partial<Record<string, unknown>>) {
		const input: Partial<NewEducation> = { updatedAt: new Date() };
		if (data.school !== undefined) input.school = String(data.school);
		if (data.summary !== undefined) input.summary = String(data.summary);
		if (data.degree !== undefined)
			input.degree = data.degree ? String(data.degree) : null;
		if (data.fieldOfStudy !== undefined)
			input.fieldOfStudy = data.fieldOfStudy ? String(data.fieldOfStudy) : null;
		if (data.location !== undefined)
			input.location = data.location ? String(data.location) : null;
		if (data.startDate !== undefined) input.startDate = String(data.startDate);
		if (data.endDate !== undefined)
			input.endDate = data.endDate ? String(data.endDate) : null;
		if (data.tags !== undefined)
			input.tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
		if (data.content !== undefined) input.content = String(data.content);
		if (data.gallery !== undefined)
			input.gallery = normalizeActivityGallery(data.gallery);
		return repo.update(id, input);
	}

	function remove(id: number) {
		return repo.remove(id);
	}

	return { list, get, create, update, remove };
}
