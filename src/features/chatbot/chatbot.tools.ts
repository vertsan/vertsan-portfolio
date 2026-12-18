import { toolDefinition } from "@tanstack/ai";
import { z } from "zod";

import {
	getAllCertificates,
	getAllEducation,
	getAllJobs,
	getAllProjects,
	getJobsBySkill,
	searchExperience,
} from "#/lib/resume-tools";
import { createPortfolioProfileRepository } from "#/repositories/portfolio-profile.repository";
import { createTechnologyService } from "#/services/technology.service";

export const getPortfolioProfileToolDef = toolDefinition({
	name: "getPortfolioProfile",
	description:
		"Get verified public portfolio owner profile facts: name, professional headline, summary, and contact links. Use for identity, role, background overview, or contact questions.",
	inputSchema: z.object({}),
	outputSchema: z.object({
		fullName: z.string(),
		headline: z.string(),
		summary: z.string(),
		email: z.string(),
		githubUrl: z.string(),
		linkedinUrl: z.string(),
		telegramUrl: z.string(),
		websiteUrl: z.string(),
	}),
});

export const getPortfolioProfile = getPortfolioProfileToolDef.server(async () =>
	createPortfolioProfileRepository().getVerified(),
);

export const getTechnologiesToolDef = toolDefinition({
	name: "getTechnologies",
	description:
		"Get the portfolio's declared technology categories, items, and descriptions. Use for questions about tools, frameworks, languages, or stacks.",
	inputSchema: z.object({}),
	outputSchema: z.array(
		z.object({
			category: z.string(),
			items: z.array(z.string()),
			content: z.string(),
		}),
	),
});

export const getTechnologies = getTechnologiesToolDef.server(async () => {
	const technologies = await createTechnologyService().list();
	return technologies.map((technology) => ({
		category: technology.category,
		items: technology.items,
		content: technology.content,
	}));
});

export const chatbotTools = [
	getPortfolioProfile,
	getTechnologies,
	getAllJobs,
	getJobsBySkill,
	getAllEducation,
	getAllProjects,
	getAllCertificates,
	searchExperience,
];
