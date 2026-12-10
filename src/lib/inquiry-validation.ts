import { z } from "zod";

export const inquiryInputSchema = z.object({
	fullName: z.string().trim().min(2).max(120),
	email: z.string().trim().email().max(254),
	messenger: z.string().trim().max(100).optional().default(""),
	company: z.string().trim().max(160).optional().default(""),
	country: z.string().trim().min(2).max(100),
	projectTitle: z.string().trim().min(3).max(160),
	categoryId: z.string().uuid().optional().or(z.literal("")),
	serviceId: z.string().uuid().optional().or(z.literal("")),
	customService: z.string().trim().max(160).optional().default(""),
	description: z.string().trim().min(20).max(12000),
	problem: z.string().trim().max(4000).optional().default(""),
	features: z.string().max(5000).optional().default(""),
	preferredTechnologies: z.string().trim().max(500).optional().default(""),
	budgetRange: z.string().trim().max(120).optional().default(""),
	currency: z.enum(["USD", "KHR"]).default("USD"),
	expectedTimeline: z.string().trim().max(120).optional().default(""),
	preferredContactMethod: z
		.enum(["email", "telegram", "whatsapp"])
		.default("email"),
	additionalNotes: z.string().trim().max(4000).optional().default(""),
	companyWebsite: z.string().max(200).optional().default(""),
});

export type InquiryInput = z.infer<typeof inquiryInputSchema>;
