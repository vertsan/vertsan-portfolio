import { TelegramIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
	SiNextdotjs,
	SiReact,
	SiTailwindcss,
	SiTypescript,
} from "react-icons/si";
import { type CSSProperties, useEffect, useState } from "react";
import ElapsedYearsCounter from "#/components/ElapsedYearsCounter";
import LogoLoop from "#/components/LogoLoop";
import WhatICanDoSection from "#/components/sections/WhatICanDoSection";
import { buttonVariants } from "#/components/ui/button";
import Heatwave from "#/components/ui/Heatwave";
import RotatingText from "#/components/ui/RotatingText";
import { useInitialData } from "#/lib/data-context";
import { useIsDark } from "#/lib/useIsDark";

const EMAIL = "itsanvert@gmail.com";
const BIRTH_DATE = new Date("2004-09-25T00:00:00Z");

/** The hero statement cycles its second adjective — see the supporting copy. */
const HERO_ADJECTIVES = ["immersive", "accessible", "scalable", "secure"];

/** Cool edge → hot crown palettes that read against each theme. */
const HEATWAVE_DARK = ["#1e1b4b", "#4338ca", "#6366f1", "#22d3ee", "#ecfeff"];
const HEATWAVE_LIGHT = ["#e0e7ff", "#a5b4fc", "#6366f1", "#0ea5e9", "#f0f9ff"];

const socials = [
	{
		href: "https://github.com/vertsan",
		label: "GitHub",
		icon: <Github aria-hidden="true" className="size-4" />,
	},
	{
		href: "https://linkedin.com/in/vertsan",
		label: "LinkedIn",
		icon: <Linkedin aria-hidden="true" className="size-4" />,
	},
	{
		href: `mailto:${EMAIL}`,
		label: "Email",
		icon: <Mail aria-hidden="true" className="size-4" />,
	},
	{
		href: "https://t.me/vertsan",
		label: "Telegram",
		icon: (
			<HugeiconsIcon
				aria-hidden="true"
				icon={TelegramIcon}
				className="size-4"
			/>
		),
	},
];

const heroTechLogos = [
	{
		node: <SiReact />,
		title: "React",
		href: "https://react.dev",
		hoverColor: "#61dafb",
	},
	{
		node: <SiNextdotjs />,
		title: "Next.js",
		href: "https://nextjs.org",
	},
	{
		node: <SiTypescript />,
		title: "TypeScript",
		href: "https://www.typescriptlang.org",
		hoverColor: "#3178c6",
	},
	{
		node: <SiTailwindcss />,
		title: "Tailwind CSS",
		href: "https://tailwindcss.com",
		hoverColor: "#38bdf8",
	},
];

const reveal = (delay: number) =>
	({ "--reveal-delay": `${delay}ms` }) as CSSProperties;

function useCountUp(target: number, duration = 1400) {
	const [value, setValue] = useState(0);
	const reduced = useReducedMotion() ?? false;

	useEffect(() => {
		if (reduced || target <= 0) {
			setValue(target);
			return;
		}

		let frame = 0;
		const start = performance.now();

		const tick = (now: number) => {
			const progress = Math.min((now - start) / duration, 1);
			const eased = 1 - (1 - progress) ** 3;
			setValue(Math.round(eased * target));
			if (progress < 1) frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [target, duration, reduced]);

	return value;
}

/**
 * Home hero — a full-bleed Heatwave field with the copy anchored to the
 * bottom-left. The waves carry the composition; the supporting UI stays quiet
 * so the light and the type do the work.
 */
export default function HeroSection() {
	const isDark = useIsDark();
	const reduced = useReducedMotion() ?? false;
	const projects = useInitialData<{ profit?: number }>("projects");
	const totalProfit = projects.reduce(
		(sum, p) => sum + (Number(p.profit) || 0),
		0,
	);
	const paidProjects = projects.filter(
		(p) => (Number(p.profit) || 0) > 0,
	).length;
	const animatedProfit = useCountUp(totalProfit);

	return (
		<section
			id="top"
			aria-label="Introduction"
			className="hero-shell relative -mt-13 overflow-hidden lg:-mt-15.5"
		>
			<div className="relative flex min-h-svh flex-col justify-end overflow-hidden">
				{/* ============================================================== */}
				{/* FULL-BLEED FIELD                                                */}
				{/* ============================================================== */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 top-0 h-svh select-none"
				>
					<Heatwave
						colors={isDark ? HEATWAVE_DARK : HEATWAVE_LIGHT}
						source="bottom"
						spacing={1.1}
						spread={1.35}
						stretch={1.15}
						sharpness={1.05}
						heat={1.15}
						fill={0.4}
						haze={0.35}
						shimmer={reduced ? 0 : 0.4}
						speed={reduced ? 0 : 0.65}
						grain={0.12}
						fade={0.3}
						opacity={isDark ? 0.95 : 0.8}
						intro={!reduced}
						mouseInteraction={!reduced}
						mouseStrength={1.2}
						clickWave={!reduced}
						paused={reduced}
						className="size-full"
					/>
				</div>

				{/* Top wash keeps the floating navigation legible over the glow. */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 top-0 h-40"
					style={{
						background:
							"linear-gradient(to bottom, var(--ui-bg) 0%, color-mix(in srgb, var(--ui-bg) 45%, transparent) 45%, transparent 100%)",
					}}
				/>

				{/* Bottom-left scrim anchors the copy without flattening the waves. */}
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0 top-0 h-svh"
					style={{
						background:
							"radial-gradient(100% 82% at 0% 100%, var(--ui-bg) 0%, color-mix(in srgb, var(--ui-bg) 72%, transparent) 42%, transparent 78%), linear-gradient(to top, color-mix(in srgb, var(--ui-bg) 88%, transparent) 0%, color-mix(in srgb, var(--ui-bg) 72%, transparent) 24%, transparent 62%)",
					}}
				/>

				{/* ============================================================== */}
				{/* COPY — ANCHORED BOTTOM-LEFT                                     */}
				{/* ============================================================== */}
				<div className="relative z-10 w-full pt-32">
					<div className="mx-auto w-full max-w-336 px-5 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
						<div className="max-w-264">
							{/* Live age counter */}
							<ElapsedYearsCounter birthDate={BIRTH_DATE} />

							{/* Statement headline — same wrapping rhythm as the registry demo. */}
							<motion.h1
								layout
								initial={{ opacity: 0 }}
								whileInView={{ opacity: 1 }}
								viewport={{ once: true }}
								transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
								className="mt-4 max-w-5xl text-balance text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-(--ui-text)"
							>
								<span className="inline-block">
									Building fast,{" "}
									<RotatingText
										texts={HERO_ADJECTIVES}
										effect="slide"
										direction="up"
										highlight
										highlightColor={isDark ? "#6366f1" : "#4f46e5"}
										staggerFrom="last"
										staggerDuration={0.025}
										splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1"
										rotationInterval={2600}
										auto={!reduced}
										pauseOnHover
										mainClassName="text-rotate-inline"
									/>
									<br className="hidden sm:block" /> web &amp; mobile software.
								</span>
							</motion.h1>

							{/* Supporting statement */}
							<p
								data-reveal
								style={reveal(180)}
								className="mt-5 max-w-184 text-pretty text-sm leading-relaxed text-(--ui-text-muted) sm:text-base"
							>
								I build accessible, scalable, and secure web and mobile
								applications with modern architecture and thoughtful UX.
							</p>

							{/* Core stack sits close to the intro and stays quiet at rest. */}
							<div
								data-reveal
								style={reveal(220)}
								className="mt-6 flex max-w-full items-center gap-4 sm:gap-5"
							>
								<span className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.2em] text-(--ui-text-muted) sm:text-[10px]">
									Core stack
								</span>
								<div className="min-w-0 flex-1 max-w-112">
									<LogoLoop
										logos={heroTechLogos}
										speed={80}
										direction="left"
										logoHeight={32}
										gap={56}
										hoverSpeed={0}
										scaleOnHover={false}
										ariaLabel="Core technologies: React, Next.js, TypeScript, and Tailwind CSS"
									/>
								</div>
							</div>

							{/* Actions */}
							<div
								data-reveal
								style={reveal(280)}
								className="mt-7 flex flex-wrap items-center gap-3"
							>
								<Link
									to="/services"
									hash="pricing"
									className={buttonVariants({ variant: "default" })}
								>
									Services &amp; pricing
									<ArrowUpRight aria-hidden="true" className="size-4" />
								</Link>

								<Link
									to="/projects"
									className={buttonVariants({ variant: "ghost" })}
								>
									Explore projects
									<ArrowUpRight aria-hidden="true" className="size-4" />
								</Link>

								{/* <a
									href="/resume.pdf"
									download
									className={buttonVariants({ variant: "ghost" })}
								>
									<Download aria-hidden="true" className="size-4" />
									Download resume
								</a> */}
							</div>
						</div>

						{/* Baseline rail: socials + freelance impact. */}
						<div
							data-reveal
							style={reveal(360)}
							className="mt-10 flex flex-col gap-6 pt-5 sm:flex-row sm:items-end sm:justify-between"
						>
							<div className="flex items-center gap-1">
								{socials.map(({ href, label, icon }) => {
									const external = href.startsWith("http");
									return (
										<a
											key={label}
											href={href}
											target={external ? "_blank" : undefined}
											rel={external ? "noreferrer" : undefined}
											aria-label={label}
											title={label}
											className="ui-focusable flex size-9 items-center justify-center rounded-full text-(--ui-text-muted) transition-colors hover:bg-(--ui-accent-soft) hover:text-(--ui-accent)"
										>
											{icon}
										</a>
									);
								})}
							</div>

							{totalProfit > 0 && (
								<div className="flex items-end gap-6 sm:gap-8">
									<div>
										<p className="text-[10px] font-medium uppercase tracking-[0.18em] text-(--ui-text-muted)">
											Freelance profit
										</p>
										<p className="mt-1 text-2xl font-semibold tracking-tight text-(--ui-text) sm:text-3xl">
											<span className="mr-1 text-emerald-500">$</span>
											{animatedProfit.toLocaleString()}
											<span className="ml-1 text-sm font-medium text-(--ui-text-muted)">
												USD
											</span>
										</p>
									</div>
									<div
										className="hidden h-10 w-px bg-(--ui-text)/10 sm:block"
										aria-hidden="true"
									/>
									<div>
										<p className="text-[10px] font-medium uppercase tracking-[0.18em] text-(--ui-text-muted)">
											Paid projects
										</p>
										<p className="mt-1 text-2xl font-semibold tracking-tight text-(--ui-text) sm:text-3xl">
											{paidProjects}
											<span className="ml-2 text-sm font-medium text-(--ui-text-muted)">
												delivered
											</span>
										</p>
									</div>
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
			<WhatICanDoSection />
		</section>
	);
}
