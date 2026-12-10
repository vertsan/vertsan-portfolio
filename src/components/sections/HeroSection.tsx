import { TelegramIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Download, Github, Linkedin, Mail } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useEffect, useState } from "react";
import ElapsedYearsCounter from "#/components/ElapsedYearsCounter";
import GradientASCII from "#/components/GradientASCII";
import { buttonVariants } from "#/components/ui/button";
import { ContainerTextFlip } from "#/components/ui/container-text-flip";
import { useInitialData } from "#/lib/data-context";
import { GRADIENT_ASCII_COLORS } from "#/lib/gradient-ascii";
import { useIsDark } from "#/lib/useIsDark";

const EMAIL = "itsanvert@gmail.com";
const BIRTH_DATE = new Date("2004-09-25T00:00:00Z");

/** The hero statement cycles its second adjective — see the supporting copy. */
const HERO_ADJECTIVES = ["immersive", "accessible", "scalable", "secure"];

const socials = [
	{
		href: "https://github.com/vertsan",
		label: "GitHub",
		icon: <Github className="size-4" />,
	},
	{
		href: "https://linkedin.com/in/vertsan",
		label: "LinkedIn",
		icon: <Linkedin className="size-4" />,
	},
	{
		href: `mailto:${EMAIL}`,
		label: "Email",
		icon: <Mail className="size-4" />,
	},
];

const reveal = (delay: number) =>
	({ "--reveal-delay": `${delay}ms` }) as CSSProperties;

/** Phones need chunkier cells, or the character grid turns into noise. */
function useGlyphCellSize() {
	const [size, setSize] = useState(18);

	useEffect(() => {
		const compute = () => {
			const width = window.innerWidth;
			setSize(width < 480 ? 13 : width < 1024 ? 16 : 18);
		};
		compute();
		window.addEventListener("resize", compute, { passive: true });
		return () => window.removeEventListener("resize", compute);
	}, []);

	return size;
}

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
 * Home hero — one full-bleed GradientASCII field with the copy anchored to the
 * bottom-left. The field carries the whole composition; the supporting UI is
 * deliberately quiet so the light and the type do the work.
 */
export default function HeroSection() {
	const isDark = useIsDark();
	const reduced = useReducedMotion() ?? false;
	const cellSize = useGlyphCellSize();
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
			className="hero-shell relative -mt-13 flex min-h-svh flex-col justify-end overflow-hidden lg:-mt-15.5"
		>
			{/* ============================================================== */}
			{/* FULL-BLEED FIELD                                                */}
			{/* ============================================================== */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0 select-none"
			>
				<GradientASCII
					colors={GRADIENT_ASCII_COLORS}
					shape="horizon"
					characters=" =+xX0S8#@"
					cellSize={cellSize}
					density={0.8}
					glyphOpacity={0.85}
					gradientOpacity={0.9}
					glow={0.2}
					softness={0.5}
					scale={1}
					flow={0.5}
					speed={reduced ? 0 : 1}
					flicker={reduced ? 0 : 0.2}
					depthOfField={0}
					grain={0.08}
					variation={0}
					mouseInteraction={!reduced}
					clickEffect="wave"
					scrambleRadius={0.1}
					intro={!reduced}
					lightMode={!isDark}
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

			{/* Bottom-left scrim anchors the copy without flattening the field. */}
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-0"
				style={{
					background:
						"radial-gradient(100% 82% at 0% 100%, var(--ui-bg) 0%, color-mix(in srgb, var(--ui-bg) 76%, transparent) 42%, transparent 78%), linear-gradient(to top, var(--ui-bg) 0%, color-mix(in srgb, var(--ui-bg) 80%, transparent) 24%, transparent 62%)",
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

						{/* Statement headline ? same wrapper shape as the registry demo. */}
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
								<ContainerTextFlip words={HERO_ADJECTIVES} interval={2600} />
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

						{/* Actions */}
						<div
							data-reveal
							style={reveal(240)}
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

							<a
								href="/resume.pdf"
								download
								className={buttonVariants({ variant: "ghost" })}
							>
								<Download aria-hidden="true" className="size-4" />
								Download resume
							</a>
						</div>
					</div>

					{/* Baseline rail: socials + freelance impact. */}
					<div
						data-reveal
						style={reveal(320)}
						className="mt-10 flex flex-col gap-6 border-t border-(--ui-text)/10 pt-5 sm:flex-row sm:items-end sm:justify-between"
					>
						<div className="flex flex-wrap items-center gap-x-5 gap-y-3">
							<div className="flex items-center gap-1">
								{socials.map(({ href, label, icon }) => (
									<a
										key={label}
										href={href}
										target="_blank"
										rel="noreferrer"
										aria-label={label}
										title={label}
										className="ui-focusable flex size-9 items-center justify-center rounded-full text-(--ui-text-muted) transition-colors"
									>
										{icon}
									</a>
								))}
							</div>
							<div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
								<span className="text-(--ui-text-muted)">
									Have a project in mind?
								</span>
								<a
									href={`mailto:${EMAIL}`}
									className="ui-focusable group inline-flex min-h-9 items-center gap-2 rounded-full border border-(--ui-border-strong) bg-(--ui-surface-soft) px-3.5 py-2 text-xs font-semibold text-(--ui-text) shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-(--ui-accent)/50 hover:bg-(--ui-accent-soft) active:translate-y-0"
								>
									<Mail
										aria-hidden="true"
										className="size-4 text-(--ui-text-muted) transition-colors group-hover:text-(--ui-accent)"
									/>
									Email me
								</a>
								<a
									href="https://t.me/vertsan"
									target="_blank"
									rel="noreferrer"
									className="ui-focusable group inline-flex min-h-9 items-center gap-2 rounded-full border border-(--ui-accent)/25 bg-(--ui-accent-soft) px-3.5 py-2 text-xs font-semibold text-(--ui-text) shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-(--ui-accent)/50 hover:shadow-md active:translate-y-0"
								>
									<HugeiconsIcon
										aria-hidden="true"
										icon={TelegramIcon}
										className="size-4 text-(--ui-accent) transition-transform group-hover:translate-x-0.5"
									/>{" "}
									Telegram
								</a>
							</div>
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
		</section>
	);
}
