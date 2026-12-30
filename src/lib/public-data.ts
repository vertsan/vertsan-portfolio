import { createServerFn } from "@tanstack/react-start";

export type SerializableValue =
	| string
	| number
	| boolean
	| null
	| SerializableValue[]
	| { [key: string]: SerializableValue };

export interface PublicData {
	projects: SerializableValue[];
	jobs: SerializableValue[];
	education: SerializableValue[];
	certificates: SerializableValue[];
	technologies: SerializableValue[];
}

/**
 * Server-side loader for public portfolio data.
 * Returns the same collections as `/api/public` so pages can render real
 * content on the first response instead of flashing an empty client skeleton.
 */
export const getPublicData = createServerFn({ method: "GET" }).handler(
	async (): Promise<PublicData> => {
		const { fetchAllPublicData } = await import("./public-data.server");
		const data = await fetchAllPublicData();
		return {
			projects: (data.projects ?? []) as SerializableValue[],
			jobs: (data.jobs ?? []) as SerializableValue[],
			education: (data.education ?? []) as SerializableValue[],
			certificates: (data.certificates ?? []) as SerializableValue[],
			technologies: (data.technologies ?? []) as SerializableValue[],
		};
	},
);
