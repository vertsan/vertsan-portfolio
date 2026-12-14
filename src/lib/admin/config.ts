export type FieldConfig = {
	name: string;
	label: string;
	type: "text" | "tags" | "markdown" | "date" | "file" | "number" | "gallery";
	required?: boolean;
};

export type CollectionConfig = {
	dir: string;
	label: string;
	icon: string;
	fields: FieldConfig[];
};

export const collectionConfig: Record<string, CollectionConfig> = {
	jobs: {
		dir: "jobs",
		label: "Experiences",
		icon: "Briefcase",
		fields: [
			{ name: "jobTitle", label: "Job Title", type: "text", required: true },
			{ name: "company", label: "Company", type: "text", required: true },
			{ name: "location", label: "Location", type: "text", required: true },
			{ name: "summary", label: "Summary", type: "text", required: true },
			{ name: "startDate", label: "Start Date", type: "date", required: true },
			{ name: "endDate", label: "End Date", type: "date" },
			{ name: "tags", label: "Tags", type: "tags", required: true },
			{ name: "content", label: "Content", type: "markdown" },
			{
				name: "gallery",
				label: "Professional Activities & Gallery",
				type: "gallery",
			},
		],
	},
	education: {
		dir: "education",
		label: "Education",
		icon: "GraduationCap",
		fields: [
			{ name: "school", label: "School", type: "text", required: true },
			{ name: "summary", label: "Summary", type: "text", required: true },
			{ name: "degree", label: "Degree or Qualification", type: "text" },
			{ name: "fieldOfStudy", label: "Major or Field of Study", type: "text" },
			{ name: "location", label: "Institution Location", type: "text" },
			{ name: "startDate", label: "Start Date", type: "date", required: true },
			{ name: "endDate", label: "End Date", type: "date" },
			{ name: "tags", label: "Tags", type: "tags", required: true },
			{ name: "content", label: "Content", type: "markdown" },
			{
				name: "gallery",
				label: "Academic Activities & Gallery",
				type: "gallery",
			},
		],
	},
	projects: {
		dir: "projects",
		label: "Projects",
		icon: "FolderKanban",
		fields: [
			{ name: "title", label: "Title", type: "text", required: true },
			{ name: "slug", label: "Slug", type: "text", required: true },
			{ name: "summary", label: "Summary", type: "text", required: true },
			{ name: "status", label: "Status", type: "text", required: true },
			{
				name: "sortOrder",
				label: "Display Order (lower first)",
				type: "number",
			},
			{ name: "profit", label: "Profit (USD)", type: "number" },
			{ name: "startDate", label: "Start Date", type: "date", required: true },
			{ name: "endDate", label: "End Date", type: "date", required: true },
			{ name: "image", label: "Image", type: "file" },
			{ name: "link", label: "Link", type: "text" },
			{ name: "github", label: "GitHub", type: "text" },
			{
				name: "downloadAndroid",
				label: "Download Android (APK)",
				type: "file",
			},
			{ name: "downloadIos", label: "Download iOS (IPA)", type: "file" },
			{ name: "tags", label: "Tags", type: "tags", required: true },
			{ name: "content", label: "Content", type: "markdown" },
		],
	},
	certificates: {
		dir: "certificates",
		label: "Certificates",
		icon: "Award",
		fields: [
			{ name: "title", label: "Title", type: "text", required: true },
			{ name: "issuer", label: "Issuer", type: "text", required: true },
			{ name: "date", label: "Date", type: "date", required: true },
			{ name: "summary", label: "Summary", type: "text", required: true },
			{ name: "credentialUrl", label: "Credential URL", type: "text" },
			{ name: "tags", label: "Tags", type: "tags", required: true },
			{ name: "content", label: "Content", type: "markdown" },
		],
	},
	technologies: {
		dir: "technologies",
		label: "Technologies",
		icon: "Cpu",
		fields: [
			{ name: "category", label: "Category", type: "text", required: true },
			{ name: "items", label: "Items", type: "tags", required: true },
			{ name: "content", label: "Content", type: "markdown" },
		],
	},
};

export type CollectionKey = keyof typeof collectionConfig;
