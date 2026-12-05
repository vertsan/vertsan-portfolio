import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
	Award,
	Briefcase,
	Clock,
	Cpu,
	DollarSign,
	Eye,
	FolderKanban,
	GraduationCap,
	Loader2,
	TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import AnalyticsChart from "#/components/admin/AnalyticsChart";
import GrowthChart from "#/components/admin/GrowthChart";
import MonthlyActivity from "#/components/admin/MonthlyActivity";
import QuickActions from "#/components/admin/QuickActions";
import { useAuth } from "#/lib/admin/auth-context";

export const Route = createFileRoute("/admin/")({
	component: AdminDashboard,
});

interface CollectionStats {
	jobs: number;
	education: number;
	projects: number;
	certificates: number;
	technologies: number;
}

interface RecentItem {
	id: number;
	title: string;
	collection: string;
	updatedAt: string;
}

function timeAgo(dateStr: string): string {
	const now = Date.now();
	const then = new Date(dateStr).getTime();
	const diffMs = now - then;
	const mins = Math.floor(diffMs / 60000);
	if (mins < 1) return "just now";
	if (mins < 60) return `${mins}m ago`;
	const hrs = Math.floor(mins / 60);
	if (hrs < 24) return `${hrs}h ago`;
	const days = Math.floor(hrs / 24);
	if (days < 7) return `${days}d ago`;
	return new Date(dateStr).toLocaleDateString();
}

const collectionMeta = [
	{
		key: "jobs",
		label: "Jobs",
		to: "/admin/jobs",
		icon: Briefcase,
		desc: "Professional experience entries",
		color: {
			bg: "from-blue-500/20 to-blue-600/10",
			iconBg: "bg-blue-50 dark:bg-blue-500/10",
			iconColor: "text-blue-600 dark:text-blue-400",
			sparkline: "#60a5fa",
			sparklineFill: "rgba(96,165,250,0.3)",
		},
		pastel: "#60a5fa",
	},
	{
		key: "education",
		label: "Education",
		to: "/admin/education",
		icon: GraduationCap,
		desc: "Academic background",
		color: {
			bg: "from-emerald-500/20 to-emerald-600/10",
			iconBg: "bg-emerald-50 dark:bg-emerald-500/10",
			iconColor: "text-emerald-600 dark:text-emerald-400",
			sparkline: "#34d399",
			sparklineFill: "rgba(52,211,153,0.3)",
		},
		pastel: "#34d399",
	},
	{
		key: "projects",
		label: "Projects",
		to: "/admin/projects",
		icon: FolderKanban,
		desc: "Portfolio projects",
		color: {
			bg: "from-violet-500/20 to-violet-600/10",
			iconBg: "bg-violet-50 dark:bg-violet-500/10",
			iconColor: "text-violet-600 dark:text-violet-400",
			sparkline: "#a78bfa",
			sparklineFill: "rgba(167,139,250,0.3)",
		},
		pastel: "#a78bfa",
	},
	{
		key: "certificates",
		label: "Certificates",
		to: "/admin/certificates",
		icon: Award,
		desc: "Certifications & achievements",
		color: {
			bg: "from-amber-500/20 to-amber-600/10",
			iconBg: "bg-amber-50 dark:bg-amber-500/10",
			iconColor: "text-amber-600 dark:text-amber-400",
			sparkline: "#fbbf24",
			sparklineFill: "rgba(251,191,36,0.3)",
		},
		pastel: "#fbbf24",
	},
	{
		key: "technologies",
		label: "Technologies",
		to: "/admin/technologies",
		icon: Cpu,
		desc: "Tech stack categories",
		color: {
			bg: "from-rose-500/20 to-rose-600/10",
			iconBg: "bg-rose-50 dark:bg-rose-500/10",
			iconColor: "text-rose-600 dark:text-rose-400",
			sparkline: "#fb7185",
			sparklineFill: "rgba(251,113,133,0.3)",
		},
		pastel: "#fb7185",
	},
];

const stagger = {
	hidden: { opacity: 0 },
	visible: {
		opacity: 1,
		transition: { staggerChildren: 0.06 },
	},
};

const fadeUp = {
	hidden: { opacity: 0, y: 16 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const },
	},
};

function AdminDashboard() {
	const { isAdmin } = useAuth();
	const [stats, setStats] = useState<CollectionStats | null>(null);
	const [recentItems, setRecentItems] = useState<RecentItem[]>([]);
	const [totalProfit, setTotalProfit] = useState(0);
	const [paidProjects, setPaidProjects] = useState(0);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		async function fetchAll() {
			try {
				const results = await Promise.all(
					collectionMeta.map((m) =>
						fetch("/api/admin", {
							method: "POST",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({ collection: m.key, action: "list" }),
						}).then((r) => r.json()),
					),
				);

				const counts: CollectionStats = {
					jobs: (results[0].items || []).length,
					education: (results[1].items || []).length,
					projects: (results[2].items || []).length,
					certificates: (results[3].items || []).length,
					technologies: (results[4].items || []).length,
				};
				setStats(counts);

				const projectItems = (results[2].items || []) as Array<{
					profit?: number;
				}>;
				const profitSum = projectItems.reduce(
					(sum, p) => sum + (Number(p.profit) || 0),
					0,
				);
				setTotalProfit(profitSum);
				setPaidProjects(
					projectItems.filter((p) => (Number(p.profit) || 0) > 0).length,
				);

				const allItems: RecentItem[] = [];
				results.forEach((res, idx) => {
					const key = collectionMeta[idx].key;
					const label = collectionMeta[idx].label;
					(res.items || []).forEach(
						(item: {
							id: number;
							title?: string;
							jobTitle?: string;
							school?: string;
							name?: string;
							updatedAt: string;
						}) => {
							const title =
								item.title ||
								item.jobTitle ||
								item.school ||
								item.name ||
								`Untitled ${label}`;
							allItems.push({
								id: item.id,
								title,
								collection: key,
								updatedAt: item.updatedAt,
							});
						},
					);
				});
				allItems.sort(
					(a, b) =>
						new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
				);
				setRecentItems(allItems.slice(0, 5));
			} catch {
				setStats({
					jobs: 0,
					education: 0,
					projects: 0,
					certificates: 0,
					technologies: 0,
				});
			} finally {
				setLoading(false);
			}
		}

		fetchAll();
	}, []);

	const total = stats ? Object.values(stats).reduce((a, b) => a + b, 0) : 0;

	const chartData = stats
		? collectionMeta
				.map((m) => ({
					name: m.label,
					value: stats[m.key as keyof CollectionStats],
					color: m.pastel,
				}))
				.filter((d) => d.value > 0)
		: [];

	const collectionLabels: Record<string, string> = {
		jobs: "Jobs",
		education: "Education",
		projects: "Projects",
		certificates: "Certificates",
		technologies: "Technologies",
	};

	const categoryBadge: Record<string, string> = {
		jobs: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
		education:
			"bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
		projects:
			"bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
		certificates:
			"bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
		technologies:
			"bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400",
	};

	return (
		<motion.div
			className="max-w-6xl space-y-6 sm:space-y-8"
			variants={stagger}
			initial="hidden"
			animate="visible"
		>
			{/* Header */}
			<motion.div
				variants={fadeUp}
				className="flex flex-col sm:flex-row sm:items-end justify-between gap-3"
			>
				<div>
					<h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
						Dashboard
					</h1>
					<p className="text-muted-foreground mt-1.5 text-sm">
						Manage all content in your portfolio CMS
					</p>
				</div>
			</motion.div>

			{/* Read-only banner */}
			{!isAdmin && (
				<motion.div
					variants={fadeUp}
					className="rounded-[20px] border border-blue-200 dark:border-blue-500/20 bg-blue-50/80 dark:bg-blue-500/5 px-5 py-3 flex items-center gap-3"
				>
					<div className="size-8 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
						<Eye className="size-4 text-blue-600 dark:text-blue-400" />
					</div>
					<div className="flex-1">
						<p className="text-sm font-medium text-blue-800 dark:text-blue-300">
							Read-only mode
						</p>
						<p className="text-xs text-blue-600/70 dark:text-blue-400/70">
							You can view content but changes require admin access.
						</p>
					</div>
				</motion.div>
			)}

			{loading && (
				<div className="flex items-center justify-center py-24">
					<Loader2 className="size-6 animate-spin text-muted-foreground/50" />
				</div>
			)}

			{!loading && stats && (
				<>
					{/* Freelance Profit */}
					<motion.div
						variants={fadeUp}
						className="rounded-[20px] border border-emerald-200/70 dark:border-emerald-500/20 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-500/10 dark:to-card p-5 sm:p-6"
					>
						<div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
							<div className="flex items-start gap-4">
								<div className="size-12 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
									<DollarSign className="size-6 text-emerald-600 dark:text-emerald-400" />
								</div>
								<div>
									<p className="text-sm font-medium text-emerald-700/80 dark:text-emerald-300/80">
										Total freelance profit
									</p>
									<p className="mt-1 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
										${totalProfit.toLocaleString()}
									</p>
									<p className="mt-2 text-xs text-muted-foreground">
										From {paidProjects} paid project
										{paidProjects === 1 ? "" : "s"} out of {stats.projects}{" "}
										managed
									</p>
								</div>
							</div>
							<div className="inline-flex items-center gap-2 self-start rounded-full border border-emerald-200 dark:border-emerald-500/20 bg-white/70 dark:bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
								<TrendingUp className="size-3.5" />
								Freelance project profit
							</div>
						</div>
					</motion.div>

					{/* Analytics Section - 2 column */}
					<motion.div variants={fadeUp} className="grid gap-4 lg:grid-cols-2">
						<AnalyticsChart data={chartData} total={total} />
						<GrowthChart total={total} />
					</motion.div>

					{/* Analytics Section - 2 column (bottom) */}
					<motion.div variants={fadeUp} className="grid gap-4 lg:grid-cols-2">
						<MonthlyActivity
							stats={stats as unknown as Record<string, number>}
						/>
						<QuickActions />
					</motion.div>

					{/* Recent Activity Section */}
					{recentItems.length > 0 && (
						<motion.div
							variants={fadeUp}
							className="rounded-[20px] border border-[#e5e7eb] dark:border-border bg-white dark:bg-card p-5 sm:p-6"
						>
							<div className="flex items-center gap-2 mb-5">
								<Clock className="size-4 text-muted-foreground" />
								<h3 className="text-sm font-semibold">Recent Activity</h3>
							</div>
							<div className="space-y-1">
								{recentItems.map((item, i) => {
									const meta = collectionMeta.find(
										(m) => m.key === item.collection,
									);
									const Icon = meta?.icon ?? Briefcase;
									const colorClass = meta?.color ?? collectionMeta[0].color;
									const badgeClass =
										categoryBadge[item.collection] ??
										"bg-muted text-muted-foreground";
									return (
										<motion.div
											key={`${item.collection}-${item.id}`}
											initial={{ opacity: 0, x: -8 }}
											animate={{ opacity: 1, x: 0 }}
											transition={{
												delay: 0.6 + i * 0.05,
												duration: 0.3,
												ease: [0.25, 0.1, 0.25, 1],
											}}
										>
											<Link
												to={
													item.collection === "jobs"
														? "/admin/jobs"
														: item.collection === "education"
															? "/admin/education"
															: item.collection === "projects"
																? "/admin/projects"
																: item.collection === "certificates"
																	? "/admin/certificates"
																	: "/admin/technologies"
												}
												className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200"
											>
												<div
													className={`size-9 rounded-xl ${colorClass.iconBg} flex items-center justify-center shrink-0`}
												>
													<Icon className={`size-4 ${colorClass.iconColor}`} />
												</div>
												<div className="flex-1 min-w-0">
													<p className="text-sm font-medium truncate transition-colors duration-200">
														{item.title}
													</p>
													<div className="flex items-center gap-2 mt-0.5">
														<span
															className={`text-[10px] font-medium px-1.5 py-0.5 rounded-md ${badgeClass}`}
														>
															{collectionLabels[item.collection] ??
																item.collection}
														</span>
													</div>
												</div>
												<span className="text-[11px] text-muted-foreground/60 tabular-nums shrink-0">
													{timeAgo(item.updatedAt)}
												</span>
											</Link>
										</motion.div>
									);
								})}
							</div>
						</motion.div>
					)}

					{/* Empty state */}
					{total === 0 && (
						<motion.div
							variants={fadeUp}
							className="rounded-[20px] border border-dashed border-[#e5e7eb] dark:border-border bg-white dark:bg-card px-6 py-16 text-center"
						>
							<motion.div
								initial={{ scale: 0.8, opacity: 0 }}
								animate={{ scale: 1, opacity: 1 }}
								transition={{ delay: 0.3, duration: 0.4 }}
								className="size-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4"
							>
								<Briefcase className="size-7 text-muted-foreground/40" />
							</motion.div>
							<p className="font-semibold text-foreground text-lg">
								No content yet
							</p>
							<p className="text-sm text-muted-foreground mt-1.5 max-w-md mx-auto">
								Start building your portfolio by adding content to your
								collections using the quick actions below.
							</p>
						</motion.div>
					)}
				</>
			)}
		</motion.div>
	);
}
