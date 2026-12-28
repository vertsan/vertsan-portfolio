import { eq } from "drizzle-orm";
import { type DbInstance, getDb } from "#/db/index";
import { siteSettings } from "#/db/schema";

export type SiteSettings = typeof siteSettings.$inferSelect;
export type NewSiteSettings = typeof siteSettings.$inferInsert;

const SETTINGS_ID = 1;

export function createSiteSettingsRepository(dbInstance: DbInstance = getDb()) {
	async function get() {
		return dbInstance
			.select()
			.from(siteSettings)
			.where(eq(siteSettings.id, SETTINGS_ID))
			.then((rows) => rows[0] ?? null);
	}

	async function upsert(data: Partial<NewSiteSettings>) {
		const existing = await get();
		if (!existing) {
			return dbInstance
				.insert(siteSettings)
				.values({ id: SETTINGS_ID, ...data })
				.returning()
				.then((rows) => rows[0] ?? null);
		}

		return dbInstance
			.update(siteSettings)
			.set({ ...data, updatedAt: new Date() })
			.where(eq(siteSettings.id, SETTINGS_ID))
			.returning()
			.then((rows) => rows[0] ?? null);
	}

	return { get, upsert };
}
