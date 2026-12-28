import { createSiteSettingsRepository } from "#/repositories/site-settings.repository";

export type SiteThemeSettings = {
	christmasEnabled: boolean;
};

const DEFAULTS: SiteThemeSettings = {
	christmasEnabled: false,
};

export function createSiteSettingsService() {
	const repo = createSiteSettingsRepository();

	async function getThemeSettings(): Promise<SiteThemeSettings> {
		const row = await repo.get();
		if (!row) return DEFAULTS;
		return {
			christmasEnabled: Boolean(row.christmasEnabled),
		};
	}

	async function updateThemeSettings(
		data: Partial<SiteThemeSettings>,
	): Promise<SiteThemeSettings> {
		const current = await getThemeSettings();
		const next: SiteThemeSettings = {
			christmasEnabled:
				typeof data.christmasEnabled === "boolean"
					? data.christmasEnabled
					: current.christmasEnabled,
		};

		await repo.upsert({
			christmasEnabled: next.christmasEnabled,
		});

		return next;
	}

	return { getThemeSettings, updateThemeSettings };
}
