import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import {
	ImageViewer,
	ImageViewerCaption,
	ImageViewerClose,
	ImageViewerContent,
	ImageViewerCounter,
	ImageViewerGallery,
	ImageViewerNext,
	ImageViewerPrevious,
	ImageViewerThumbnail,
	type LightboxImage,
} from "#/components/motion/morphing-lightbox";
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
	const shouldReduceMotion = useReducedMotion();
	const viewerImages = useMemo<LightboxImage[]>(
		() =>
			images.map((image, index) => ({
				id: `${index}-${image.url}`,
				src: responsiveImageUrl(image.url, 1600),
				alt: image.alt || image.caption || title,
				// Galleries are stored without intrinsic dimensions; keep the
				// existing 4:3 crop for both the thumbnail and the morph.
				width: 4,
				height: 3,
				caption: image.caption,
			})),
		[images, title],
	);

	if (!images.length) return null;

	return (
		<section className="mt-8" aria-label={`${title} activities and gallery`}>
			<h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
				{title} Activities &amp; Gallery
			</h3>
			<ImageViewer
				images={viewerImages}
				label={`${title} activity gallery`}
				renderCaption={(image) => image.caption ?? `${title} activity`}
			>
				<ImageViewerGallery className="grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
					{viewerImages.map((image, index) => (
						<motion.figure
							key={image.id}
							initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, amount: 0.15 }}
							transition={{
								duration: shouldReduceMotion ? 0 : 0.45,
								delay: shouldReduceMotion ? 0 : (index % 4) * 0.06,
							}}
							className="min-w-0"
						>
							<ImageViewerThumbnail
								imageId={image.id}
								imageClassName="aspect-[4/3] object-cover"
								className="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
							/>
							{image.caption && (
								<figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
									{image.caption}
								</figcaption>
							)}
						</motion.figure>
					))}
				</ImageViewerGallery>
				<ImageViewerContent
					header={
						<>
							<ImageViewerCounter className="text-white/70" />
							<ImageViewerClose />
						</>
					}
				>
					<ImageViewerPrevious />
					<ImageViewerCaption className="text-white/70" />
					<ImageViewerNext />
				</ImageViewerContent>
			</ImageViewer>
		</section>
	);
}
