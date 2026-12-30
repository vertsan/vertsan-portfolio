import { createCertificateService } from "#/services/certificate.service";
import { createEducationService } from "#/services/education.service";
import { createJobService } from "#/services/job.service";
import { createProjectService } from "#/services/project.service";
import { createTechnologyService } from "#/services/technology.service";
import { createTestimonialService } from "#/services/testimonial.service";

const cache = new Map<string, { data: unknown; expiry: number }>();
const CACHE_TTL_MS = 60_000;

const collections = {
	jobs: createJobService().list,
	education: createEducationService().list,
	projects: async () =>
		(await createProjectService().list()).filter(
			(p: { slug?: string }) => p.slug,
		),
	certificates: createCertificateService().list,
	technologies: createTechnologyService().list,
	testimonials: createTestimonialService().list,
} as const;

export type PublicCollection = keyof typeof collections;

export function isPublicCollection(name: string): name is PublicCollection {
	return name in collections;
}

function setCached<T>(key: string, data: T): T {
	cache.set(key, { data, expiry: Date.now() + CACHE_TTL_MS });
	return data;
}

function getCached<T>(key: string): T | null {
	const entry = cache.get(key);
	if (entry && entry.expiry > Date.now()) return entry.data as T;
	cache.delete(key);
	return null;
}

export async function fetchPublicCollection(collection: PublicCollection) {
	const cached = getCached<unknown[]>(collection);
	if (cached) return { items: cached };
	const items = await collections[collection]();
	return { items: setCached(collection, items) };
}

export async function fetchAllPublicData() {
	const cached = getCached<Record<string, unknown[]>>("all");
	if (cached) return cached;

	const [jobs, education, projects, certificates, technologies, testimonials] =
		await Promise.all(Object.values(collections).map((fn) => fn()));

	return setCached("all", {
		jobs,
		education,
		projects,
		certificates,
		technologies,
		testimonials,
	} as Record<string, unknown[]>);
}
