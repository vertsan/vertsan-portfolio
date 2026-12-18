import { eq } from "drizzle-orm";

import { type DbInstance, getDb } from "#/db/index";
import { portfolioProfile } from "#/db/schema";
import { VERIFIED_PROFILE } from "#/features/chatbot/chatbot.constants";

export function createPortfolioProfileRepository(
	dbInstance: DbInstance = getDb(),
) {
	async function find() {
		const rows = await dbInstance
			.select()
			.from(portfolioProfile)
			.where(eq(portfolioProfile.id, 1))
			.limit(1);
		return rows[0] ?? null;
	}

	/** The seed row is authoritative; constants are a safe fallback if it is absent. */
	async function getVerified() {
		const row = await find();
		return {
			fullName: row?.fullName ?? VERIFIED_PROFILE.fullName,
			headline: row?.headline ?? VERIFIED_PROFILE.headline,
			summary: row?.summary ?? VERIFIED_PROFILE.summary,
			email: row?.email ?? VERIFIED_PROFILE.email,
			githubUrl: row?.githubUrl ?? VERIFIED_PROFILE.githubUrl,
			linkedinUrl: row?.linkedinUrl ?? VERIFIED_PROFILE.linkedinUrl,
			telegramUrl: row?.telegramUrl ?? VERIFIED_PROFILE.telegramUrl,
			websiteUrl: row?.websiteUrl ?? VERIFIED_PROFILE.websiteUrl,
		};
	}

	return { find, getVerified };
}
