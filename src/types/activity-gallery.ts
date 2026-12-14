export interface ActivityImage {
	url: string;
	alt: string;
	caption?: string;
}

export function normalizeActivityGallery(value: unknown): ActivityImage[] {
	if (!Array.isArray(value)) return [];

	return value.flatMap((entry) => {
		if (!entry || typeof entry !== "object") return [];
		const image = entry as Record<string, unknown>;
		const url = typeof image.url === "string" ? image.url.trim() : "";
		if (!url) return [];
		return [
			{
				url,
				alt: typeof image.alt === "string" ? image.alt : "",
				...(typeof image.caption === "string" && image.caption.trim()
					? { caption: image.caption.trim() }
					: {}),
			},
		];
	});
}
