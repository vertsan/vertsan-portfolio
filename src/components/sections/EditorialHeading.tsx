import { motion, useReducedMotion } from "motion/react";
import SectionHeading from "#/components/ui/section-heading";

export default function EditorialHeading({
	eyebrow,
	title,
	description,
}: {
	eyebrow: string;
	title: string;
	description: string;
}) {
	const reduceMotion = useReducedMotion();
	return (
		<motion.div
			initial={reduceMotion ? false : { opacity: 0, y: 12 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, amount: 0.6 }}
			transition={{
				duration: reduceMotion ? 0 : 0.55,
				ease: [0.22, 1, 0.36, 1],
			}}
		>
			<SectionHeading
				eyebrow={eyebrow}
				title={title}
				description={description}
				className="[&_.section-eyebrow]:rounded-none [&_.section-eyebrow]:border-0 [&_.section-eyebrow]:bg-transparent [&_.section-eyebrow]:px-0 [&_.section-eyebrow]:py-0 [&_.section-eyebrow]:text-[0.65rem] [&_.section-eyebrow]:tracking-[0.24em]"
			/>
		</motion.div>
	);
}
