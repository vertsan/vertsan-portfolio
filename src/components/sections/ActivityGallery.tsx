import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ActivityImage } from "#/types/activity-gallery";

function responsiveImageUrl(url: string, width: number) {
	if (!url.includes("res.cloudinary.com/") || !url.includes("/image/upload/"))
		return url;
	return url.replace(
		"/image/upload/",
		`/image/upload/f_auto,q_auto,w_${width}/`,
	);
}

export default function ActivityGallery({
	images,
	title,
}: {
	images: ActivityImage[];
	title: string;
}) {
	const [activeIndex, setActiveIndex] = useState<number | null>(null);
	const [portalReady, setPortalReady] = useState(false);
	const closeRef = useRef<HTMLButtonElement>(null);
	const triggerRef = useRef<HTMLElement | null>(null);
	const shouldReduceMotion = useReducedMotion();

	useEffect(() => setPortalReady(true), []);

	const close = useCallback(() => {
		setActiveIndex(null);
		requestAnimationFrame(() => triggerRef.current?.focus());
	}, []);

	useEffect(() => {
		if (activeIndex === null) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		closeRef.current?.focus();

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") close();
			if (event.key === "ArrowLeft") {
				setActiveIndex((index) =>
					index === null ? null : (index - 1 + images.length) % images.length,
				);
			}
			if (event.key === "ArrowRight") {
				setActiveIndex((index) =>
					index === null ? null : (index + 1) % images.length,
				);
			}
			if (event.key === "Tab") {
				const buttons = Array.from(
					document.querySelectorAll<HTMLButtonElement>(
						"[data-lightbox-control]",
					),
				);
				const first = buttons[0];
				const last = buttons.at(-1);
				if (!first || !last) return;
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [activeIndex, close, images.length]);

	if (!images.length) return null;

	const activeImage = activeIndex === null ? null : images[activeIndex];
	const modal = activeImage && (
		<AnimatePresence>
			<motion.div
				initial={shouldReduceMotion ? false : { opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
				transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
				className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 px-4 py-8 sm:px-10"
				role="presentation"
				onMouseDown={(event) => {
					if (event.target === event.currentTarget) close();
				}}
			>
				<div
					role="dialog"
					aria-modal="true"
					aria-label={`${title} activity gallery`}
					className="relative flex max-h-full w-full max-w-6xl flex-col items-center justify-center"
				>
					<button
						ref={closeRef}
						type="button"
						data-lightbox-control
						aria-label="Close image viewer"
						onClick={close}
						className="absolute -top-10 right-0 p-2 text-white/80 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
					>
						<svg
							viewBox="0 0 24 24"
							aria-hidden="true"
							className="size-6"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.7"
						>
							<path d="m6 6 12 12M18 6 6 18" />
						</svg>
					</button>
					<button
						type="button"
						data-lightbox-control
						aria-label="Previous image"
						onClick={() =>
							setActiveIndex((activeIndex! - 1 + images.length) % images.length)
						}
						className="absolute left-0 top-1/2 z-10 -translate-y-1/2 p-2 text-white/80 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:-left-10"
					>
						<svg
							viewBox="0 0 24 24"
							aria-hidden="true"
							className="size-7"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.7"
						>
							<path d="m15 18-6-6 6-6" />
						</svg>
					</button>
					<img
						key={activeImage.url}
						src={responsiveImageUrl(activeImage.url, 1800)}
						alt={activeImage.alt || activeImage.caption || title}
						decoding="async"
						className="max-h-[78vh] max-w-full object-contain"
					/>
					<button
						type="button"
						data-lightbox-control
						aria-label="Next image"
						onClick={() => setActiveIndex((activeIndex! + 1) % images.length)}
						className="absolute right-0 top-1/2 z-10 -translate-y-1/2 p-2 text-white/80 transition hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:-right-10"
					>
						<svg
							viewBox="0 0 24 24"
							aria-hidden="true"
							className="size-7"
							fill="none"
							stroke="currentColor"
							strokeWidth="1.7"
						>
							<path d="m9 18 6-6-6-6" />
						</svg>
					</button>
					<p
						className="mt-4 text-center text-sm text-white/70"
						aria-live="polite"
					>
						{activeImage.caption || `${title} activity`} · {activeIndex! + 1} /{" "}
						{images.length}
					</p>
				</div>
			</motion.div>
		</AnimatePresence>
	);

	return (
		<section className="mt-8" aria-label={`${title} activities and gallery`}>
			<h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
				{title} Activities &amp; Gallery
			</h3>
			<div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
				{images.map((image, index) => (
					<motion.figure
						key={`${image.url}-${index}`}
						initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, amount: 0.15 }}
						transition={{
							duration: shouldReduceMotion ? 0 : 0.45,
							delay: shouldReduceMotion ? 0 : (index % 4) * 0.06,
						}}
						className="min-w-0"
					>
						<button
							type="button"
							aria-label={`View ${image.alt || image.caption || `${title} image ${index + 1}`}`}
							className="group block w-full overflow-hidden rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
							onClick={(event) => {
								triggerRef.current = event.currentTarget;
								setActiveIndex(index);
							}}
						>
							<img
								src={responsiveImageUrl(image.url, 720)}
								alt={image.alt || image.caption || `${title} activity ${index + 1}`}
								loading="lazy"
								decoding="async"
								className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035] motion-reduce:transition-none"
							/>
						</button>
						{image.caption && (
							<figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
								{image.caption}
							</figcaption>
						)}
					</motion.figure>
				))}
			</div>
			{portalReady && modal ? createPortal(modal, document.body) : null}
		</section>
	);
}
