import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef, type ReactNode } from "react";

export default function EditorialTimeline({ items }: { items: ReactNode[] }) {
	const timelineRef = useRef<HTMLDivElement>(null);
	const reduceMotion = useReducedMotion();
	const { scrollYProgress } = useScroll({
		target: timelineRef,
		offset: ["start 70%", "end 35%"],
	});
	const progress = useSpring(scrollYProgress, {
		stiffness: 90,
		damping: 24,
		restDelta: 0.001,
	});

	return (
		<div
			ref={timelineRef}
			className="relative space-y-14 pl-8 sm:space-y-20 sm:pl-12"
			aria-label="Timeline"
			role="list"
		>
			<div
				className="absolute bottom-0 left-[5px] top-1 w-px bg-foreground/10"
				aria-hidden="true"
			/>
			{!reduceMotion && (
				<motion.div
					className="absolute bottom-0 left-[5px] top-1 w-px origin-top bg-primary/70"
					style={{ scaleY: progress }}
					aria-hidden="true"
				/>
			)}
			{items.map((item, index) => (
				<motion.div
					key={index}
					initial={reduceMotion ? false : { opacity: 0, y: 18 }}
					whileInView={{ opacity: 1, y: 0 }}
					viewport={{ once: true, amount: 0.12 }}
					transition={{
						duration: reduceMotion ? 0 : 0.55,
						ease: [0.22, 1, 0.36, 1],
					}}
					className="relative min-w-0"
					role="listitem"
				>
					<motion.span
						initial={reduceMotion ? false : { scale: 0.65, opacity: 0 }}
						whileInView={{ scale: 1, opacity: 1 }}
						viewport={{ once: true, amount: 0.8 }}
						transition={{
							duration: reduceMotion ? 0 : 0.35,
							delay: reduceMotion ? 0 : 0.12,
						}}
						className="absolute -left-[31px] top-1.5 size-2.5 rounded-full bg-background ring-1 ring-foreground/35 sm:-left-[47px]"
						aria-hidden="true"
					/>
					{item}
				</motion.div>
			))}
		</div>
	);
}
