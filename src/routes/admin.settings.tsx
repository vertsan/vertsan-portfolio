import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Loader2, Snowflake } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "#/lib/admin/auth-context";

export const Route = createFileRoute("/admin/settings")({
	component: AdminSettingsPage,
});

type SiteSettings = {
	christmasEnabled: boolean;
};

function AdminSettingsPage() {
	const { isAdmin } = useAuth();
	const [settings, setSettings] = useState<SiteSettings | null>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		async function load() {
			try {
				const res = await fetch("/api/site-settings");
				if (!res.ok) throw new Error("Failed to load settings");
				const data = (await res.json()) as SiteSettings;
				setSettings(data);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Failed to load settings");
			} finally {
				setLoading(false);
			}
		}
		void load();
	}, []);

	async function toggleChristmas() {
		if (!settings || !isAdmin || saving) return;
		const next = !settings.christmasEnabled;
		setSaving(true);
		setError(null);
		try {
			const res = await fetch("/api/site-settings", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ christmasEnabled: next }),
			});
			const data = (await res.json()) as SiteSettings & { error?: string };
			if (!res.ok) {
				throw new Error(data.error || "Failed to save settings");
			}
			setSettings({ christmasEnabled: Boolean(data.christmasEnabled) });
			// Notify other tabs/components in this browser.
			window.dispatchEvent(new Event("site-settings-change"));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save settings");
		} finally {
			setSaving(false);
		}
	}

	return (
		<motion.div
			className="max-w-4xl space-y-6 sm:space-y-8"
			initial={{ opacity: 0, y: 12 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
		>
			<div>
				<h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
					Settings
				</h1>
				<p className="text-muted-foreground mt-1.5 text-sm">
					Manage site-wide themes and seasonal effects.
				</p>
			</div>

			{!isAdmin && (
				<div className="rounded-[20px] border border-blue-200 dark:border-blue-500/20 bg-blue-50/80 dark:bg-blue-500/5 px-5 py-3 text-sm text-blue-800 dark:text-blue-300">
					Read-only mode. Admin access is required to change theme settings.
				</div>
			)}

			{error && (
				<div className="rounded-[20px] border border-red-200 dark:border-red-500/20 bg-red-50/80 dark:bg-red-500/5 px-5 py-3 text-sm text-red-700 dark:text-red-300">
					{error}
				</div>
			)}

			<section className="rounded-[20px] border border-[#e5e7eb] dark:border-border bg-white dark:bg-card p-5 sm:p-6">
				<div className="mb-5">
					<h2 className="text-sm font-semibold">Theme management</h2>
					<p className="text-xs text-muted-foreground mt-1">
						Control seasonal themes shown across the portfolio.
					</p>
				</div>

				{loading ? (
					<div className="flex items-center justify-center py-10">
						<Loader2 className="size-5 animate-spin text-muted-foreground/50" />
					</div>
				) : (
					<div className="rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex items-start gap-4 min-w-0">
							<div className="size-11 rounded-2xl bg-sky-500/10 flex items-center justify-center shrink-0">
								<Snowflake className="size-5 text-sky-500 dark:text-sky-300" />
							</div>
							<div className="min-w-0">
								<div className="flex items-center gap-2 flex-wrap">
									<p className="text-sm font-semibold text-foreground">
										Christmas theme
									</p>
									<span
										className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
											settings?.christmasEnabled
												? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
												: "bg-muted text-muted-foreground"
										}`}
									>
										{settings?.christmasEnabled ? "Enabled" : "Disabled"}
									</span>
								</div>
								<p className="text-xs text-muted-foreground mt-1">
									Shows festive snowfall across the site when enabled. Visitors
									can still hide it locally on their own device.
								</p>
							</div>
						</div>

						<button
							type="button"
							role="switch"
							aria-checked={settings?.christmasEnabled ?? false}
							aria-label="Enable Christmas theme"
							disabled={!isAdmin || saving || !settings}
							onClick={toggleChristmas}
							className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-50 disabled:cursor-not-allowed ${
								settings?.christmasEnabled
									? "bg-sky-500 border-sky-500"
									: "bg-muted border-border"
							}`}
						>
							<span
								className={`inline-block size-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
									settings?.christmasEnabled ? "translate-x-6" : "translate-x-1"
								}`}
							/>
						</button>
					</div>
				)}
			</section>
		</motion.div>
	);
}
