"use client";

// Adapted from https://beui.dev/components/motion/image-viewer
// Source: https://beui.dev/r/image-viewer/raw (MIT)

import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import {
	AnimatePresence,
	type HTMLMotionProps,
	LayoutGroup,
	motion,
	useIsPresent,
	useMotionValue,
	useReducedMotion,
	type Variants,
} from "motion/react";
import {
	type ComponentPropsWithRef,
	createContext,
	type ReactNode,
	type RefObject,
	useCallback,
	useContext,
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "#/lib/utils";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
const SPRING_PRESS = {
	type: "spring",
	stiffness: 500,
	damping: 30,
	mass: 0.6,
} as const;
const SPRING_LAYOUT = {
	type: "spring",
	stiffness: 360,
	damping: 32,
	mass: 0.6,
} as const;

/** English defaults. Override per instance with the `labels` prop. */
export const imageViewerMessages = {
	label: "Image gallery",
	open: "Open {alt}",
	counter: "{current} / {total}",
	close: "Close viewer",
	previous: "Previous image",
	next: "Next image",
	loadError: "Unable to load this image.",
	zoomIn: "Zoom in",
	zoomOut: "Zoom out",
	panHelp:
		"When zoomed in, drag the image to pan, or keep this control focused and use the arrow keys.",
};

export type ImageViewerMessages = typeof imageViewerMessages;

type Translate = (
	key: keyof ImageViewerMessages & string,
	values?: Record<string, string | number>,
) => string;

function useMessages(labels?: Partial<ImageViewerMessages>): Translate {
	return useCallback(
		(key, values) => {
			const template = labels?.[key] ?? imageViewerMessages[key];
			if (!values) return template;
			return template.replace(/\{(\w+)\}/g, (match, name: string) => {
				const value = values[name];
				return value === undefined ? match : String(value);
			});
		},
		[labels],
	);
}

interface PresenceGateRenderProps {
	isPresent: boolean;
	gate: { inert: boolean; style: { pointerEvents: "auto" | "none" } };
}

function PresenceGate({
	children,
}: {
	children: (props: PresenceGateRenderProps) => ReactNode;
}) {
	const isPresent = useIsPresent();
	return children({
		isPresent,
		gate: {
			inert: !isPresent,
			style: { pointerEvents: isPresent ? "auto" : "none" },
		},
	});
}

const FOCUSABLE_SELECTOR = [
	"a[href]",
	"button:not(:disabled)",
	'input:not(:disabled):not([type="hidden"])',
	"select:not(:disabled)",
	"textarea:not(:disabled)",
	'[tabindex]:not([tabindex="-1"])',
].join(",");

/** Modal scope for the portaled viewer: inert siblings, scroll lock, focus trap. */
function useModalScope(
	open: boolean,
	root: RefObject<HTMLDivElement | null>,
	panel: RefObject<HTMLDivElement | null>,
	onClose: () => void,
) {
	const close = useRef(onClose);
	useLayoutEffect(() => {
		close.current = onClose;
	});

	useEffect(() => {
		if (!open || !root.current || !panel.current) return;
		const portalRoot = root.current;
		const modalPanel = panel.current;
		const returnFocus =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		const siblings = Array.from(document.body.children).filter(
			(element): element is HTMLElement =>
				element instanceof HTMLElement && element !== portalRoot,
		);
		const previousInert = siblings.map((element) => element.inert);
		for (const element of siblings) element.inert = true;

		const html = document.documentElement;
		const body = document.body;
		const previousHtmlOverflow = html.style.overflow;
		const previousBodyOverflow = body.style.overflow;
		html.style.overflow = "hidden";
		body.style.overflow = "hidden";

		const focusables = () =>
			Array.from(
				modalPanel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
			).filter(
				(element) => element.tabIndex >= 0 && !element.closest("[inert]"),
			);
		const focusFirst = () => {
			(focusables()[0] ?? modalPanel)?.focus({ preventScroll: true });
		};
		focusFirst();

		const onFocus = (event: FocusEvent) => {
			const target = event.target;
			if (!(target instanceof Node) || portalRoot.inert) return;
			if (modalPanel.contains(target)) return;
			focusFirst();
		};
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				close.current();
				return;
			}
			if (event.key !== "Tab" || event.defaultPrevented) return;
			const elements = focusables();
			const first = elements[0];
			const last = elements.at(-1);
			const active = document.activeElement;
			if (!first || !last) {
				event.preventDefault();
				modalPanel.focus({ preventScroll: true });
			} else if (
				event.shiftKey &&
				(active === first || active === modalPanel)
			) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && active === last) {
				event.preventDefault();
				first.focus();
			}
		};
		document.addEventListener("focusin", onFocus);
		document.addEventListener("keydown", onKey);
		return () => {
			document.removeEventListener("focusin", onFocus);
			document.removeEventListener("keydown", onKey);
			html.style.overflow = previousHtmlOverflow;
			body.style.overflow = previousBodyOverflow;
			siblings.forEach((element, index) => {
				element.inert = previousInert[index] ?? false;
			});
			if (returnFocus?.isConnected && !returnFocus.closest("[inert]"))
				returnFocus.focus({ preventScroll: true });
		};
	}, [open, root, panel]);
}

export interface LightboxImage {
	/** Unique key, used as the open value. Ids must not repeat. */
	id: string;
	/** Image URL for the thumbnail and the open view. */
	src: string;
	/** Alt text, also the caption and open label fallback. */
	alt: string;
	/** Intrinsic dimensions preserve aspect ratio through the thumbnail morph. */
	width: number;
	/** Intrinsic height in px; must be positive, like `width`. */
	height: number;
	/** Text under the open image. Default: the `alt` text. */
	caption?: string;
}

export interface ImageViewerProps {
	/** Images in the gallery. Each needs a unique `id` and positive dimensions. */
	images: LightboxImage[];
	/** Id of the open image, or null when closed, for controlled use. */
	value?: string | null;
	/** Id of the image open at first when uncontrolled. Default: null. */
	defaultValue?: string | null;
	/** Called with the image id when one opens or changes, and null on close. */
	onValueChange?: (id: string | null) => void;
	/** Accessible name for the gallery and the viewer dialog. */
	label?: string;
	/** Classes merged onto the default thumbnail grid. */
	className?: string;
	/** Classes merged onto each default thumbnail button. */
	thumbnailClassName?: string;
	/** Renders the caption for the open image. Defaults to its `caption` or `alt`. */
	renderCaption?: (image: LightboxImage) => ReactNode;
	/** Compose gallery and viewer parts instead of the default layout. */
	children?: ReactNode;
	/** Override any built-in string. */
	labels?: Partial<ImageViewerMessages>;
}

export type MorphingLightboxProps = ImageViewerProps;
export type ImageViewerImage = LightboxImage;

type ImageSwap = { direction: -1 | 1; reduce: boolean };

const IMAGE_SLIDE_TRANSITION = {
	type: "tween",
	duration: 0.28,
	ease: EASE_DRAWER,
} as const;

const imageSwapVariants: Variants = {
	enter: ({ direction, reduce }: ImageSwap) => ({
		opacity: reduce ? 0 : 1,
		x: `${reduce ? 0 : direction * 100}%`,
	}),
	visible: ({ reduce }: ImageSwap) => ({
		opacity: 1,
		x: "0%",
		transition: reduce
			? { duration: 0.1, ease: EASE_OUT }
			: IMAGE_SLIDE_TRANSITION,
	}),
	exit: ({ direction, reduce }: ImageSwap) => ({
		opacity: reduce ? 0 : 1,
		x: `${reduce ? 0 : direction * -100}%`,
		transition: reduce
			? { duration: 0.1, ease: EASE_OUT }
			: IMAGE_SLIDE_TRANSITION,
	}),
};

const controlClass =
	"inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-30";

type ViewerContextValue = {
	images: LightboxImage[];
	value: string | null;
	image: LightboxImage | undefined;
	index: number;
	label: string;
	t: Translate;
	groupId: string;
	reduce: boolean;
	renderCaption?: (image: LightboxImage) => ReactNode;
	select: (id: string | null) => void;
	move: (direction: -1 | 1) => void;
};

const ViewerContext = createContext<ViewerContextValue | null>(null);

function useViewerContext(part: string) {
	const context = useContext(ViewerContext);
	if (!context) throw new Error(`${part} must be used within ImageViewer.`);
	return context;
}

/** Shared selection and navigation for custom gallery and viewer controls. */
export function useImageViewer() {
	const { images, value, image, index, select, move } =
		useViewerContext("useImageViewer");
	return {
		images,
		value,
		image,
		index,
		hasPrevious: index > 0,
		hasNext: index >= 0 && index < images.length - 1,
		select,
		close: () => select(null),
		previous: () => move(-1),
		next: () => move(1),
	};
}

/** A composable image gallery with a focus-managed, thumbnail-connected viewer. */
export function ImageViewer({
	images,
	value: controlledValue,
	defaultValue = null,
	onValueChange,
	label: labelProp,
	className,
	thumbnailClassName,
	renderCaption,
	children,
	labels,
}: ImageViewerProps) {
	const t = useMessages(labels);
	const label = labelProp ?? t("label");
	const [internalValue, setInternalValue] = useState(defaultValue);
	const value = controlledValue === undefined ? internalValue : controlledValue;
	const index = images.findIndex((image) => image.id === value);
	const image = images[index];
	const groupId = useId();
	const reduce = useReducedMotion() ?? false;
	if (new Set(images.map((item) => item.id)).size !== images.length)
		throw new Error("ImageViewer requires unique image ids.");
	if (
		images.some(
			(item) =>
				!Number.isFinite(item.width) ||
				!Number.isFinite(item.height) ||
				item.width <= 0 ||
				item.height <= 0,
		)
	)
		throw new Error("ImageViewer requires positive image dimensions.");
	const select = (id: string | null) => {
		if (controlledValue === undefined) setInternalValue(id);
		onValueChange?.(id);
	};
	// Drop removed identities instead of letting a re-added image reopen a session.
	if (controlledValue === undefined && internalValue !== null && index < 0)
		setInternalValue(null);
	const move = (direction: -1 | 1) => {
		const next = images[index + direction];
		if (image && next) select(next.id);
	};
	return (
		<ViewerContext.Provider
			value={{
				images,
				value,
				image,
				index,
				label,
				t,
				groupId,
				reduce,
				renderCaption,
				select,
				move,
			}}
		>
			<LayoutGroup id={groupId}>
				{children === undefined ? (
					<>
						<ImageViewerGallery className={className}>
							{images.map((item) => (
								<ImageViewerThumbnail
									key={item.id}
									imageId={item.id}
									className={thumbnailClassName}
								/>
							))}
						</ImageViewerGallery>
						<ImageViewerContent />
					</>
				) : (
					children
				)}
			</LayoutGroup>
		</ViewerContext.Provider>
	);
}

/** Generic name; the original export remains compatible with existing installs. */
export { ImageViewer as MorphingLightbox };

export function ImageViewerGallery({
	className,
	...props
}: ComponentPropsWithRef<"section">) {
	const { label } = useViewerContext("ImageViewerGallery");
	return (
		<section
			aria-label={label}
			{...props}
			className={cn("grid w-full grid-cols-2 gap-3 sm:grid-cols-3", className)}
		/>
	);
}

export interface ImageViewerThumbnailProps
	extends Omit<HTMLMotionProps<"button">, "children"> {
	/** Id of the image from `images` this thumbnail shows and opens. */
	imageId: string;
	/** Classes merged onto the thumbnail image. */
	imageClassName?: string;
	children?: ReactNode;
}

/** The image keeps its shared-layout identity when the trigger is customised. */
export function ImageViewerThumbnail({
	imageId,
	className,
	imageClassName,
	children,
	onClick,
	disabled,
	...props
}: ImageViewerThumbnailProps) {
	const { images, value, t, groupId, reduce, select } = useViewerContext(
		"ImageViewerThumbnail",
	);
	const image = images.find((item) => item.id === imageId);
	if (!image)
		throw new Error(`ImageViewerThumbnail: unknown image id "${imageId}".`);
	return (
		<motion.button
			type="button"
			aria-label={t("open", { alt: image.alt })}
			whileTap={reduce ? undefined : { scale: 0.98 }}
			transition={SPRING_PRESS}
			{...props}
			disabled={disabled}
			aria-haspopup="dialog"
			aria-expanded={image.id === value}
			onClick={(event) => {
				onClick?.(event);
				if (!event.defaultPrevented && !disabled) select(image.id);
			}}
			className={cn(
				"relative overflow-hidden rounded-2xl bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
				className,
			)}
		>
			<motion.img
				layoutId={reduce ? undefined : `${groupId}-${image.id}`}
				src={image.src}
				alt={image.alt}
				width={image.width}
				height={image.height}
				loading="lazy"
				draggable={false}
				transition={SPRING_LAYOUT}
				className={cn("block h-auto w-full", imageClassName)}
			/>
			{children}
		</motion.button>
	);
}

export function ImageViewerCounter({
	className,
	...props
}: ComponentPropsWithRef<"span">) {
	const { index, images, t } = useViewerContext("ImageViewerCounter");
	return (
		<span
			aria-live="polite"
			{...props}
			className={cn("text-xs tabular-nums", className)}
		>
			{t("counter", { current: index + 1, total: images.length })}
		</span>
	);
}

export function ImageViewerCaption({
	className,
	children,
	...props
}: ComponentPropsWithRef<"div">) {
	const { image, renderCaption } = useViewerContext("ImageViewerCaption");
	return (
		<div
			aria-live="polite"
			{...props}
			data-lightbox-content=""
			className={cn("min-w-0 text-center text-sm", className)}
		>
			{children ??
				(image &&
					(renderCaption
						? renderCaption(image)
						: (image.caption ?? image.alt)))}
		</div>
	);
}

type ViewerButtonProps = ComponentPropsWithRef<"button">;

function ViewerButton({
	action,
	className,
	children,
	disabled,
	onClick,
	...props
}: ViewerButtonProps & { action: "close" | "previous" | "next" }) {
	const { index, images, t, select, move } = useViewerContext(
		"ImageViewer controls",
	);
	const unavailable =
		action === "previous"
			? index <= 0
			: action === "next"
				? index < 0 || index >= images.length - 1
				: false;
	const Icon =
		action === "close" ? X : action === "previous" ? ChevronLeft : ChevronRight;
	return (
		<button
			type="button"
			aria-label={
				action === "close"
					? t("close")
					: action === "previous"
						? t("previous")
						: t("next")
			}
			{...props}
			disabled={disabled || unavailable}
			onClick={(event) => {
				onClick?.(event);
				if (!event.defaultPrevented) {
					if (action === "close") select(null);
					else move(action === "previous" ? -1 : 1);
				}
			}}
			className={cn(controlClass, className)}
		>
			{children ?? <Icon size={18} aria-hidden="true" />}
		</button>
	);
}

export function ImageViewerClose(props: ViewerButtonProps) {
	return <ViewerButton {...props} action="close" />;
}

export function ImageViewerPrevious(props: ViewerButtonProps) {
	return <ViewerButton {...props} action="previous" />;
}

export function ImageViewerNext(props: ViewerButtonProps) {
	return <ViewerButton {...props} action="next" />;
}

export interface ImageViewerContentProps {
	/** Classes merged onto the viewer dialog panel. */
	className?: string;
	/** Custom header; defaults to the counter and close control. */
	header?: ReactNode;
	/** Custom footer; defaults to navigation and the image caption. */
	children?: ReactNode;
}

/** Owns the portal, focus scope, swipe/zoom frame and exit interaction gate. */
export function ImageViewerContent({
	className,
	header,
	children,
}: ImageViewerContentProps) {
	const context = useViewerContext("ImageViewerContent");
	const { image, label, groupId, reduce, select, move } = context;
	const [mounted, setMounted] = useState(false);
	const portal = useRef<HTMLDivElement>(null);
	const panel = useRef<HTMLDivElement>(null);
	useEffect(() => {
		setMounted(true);
	}, []);
	useModalScope(mounted && Boolean(image), portal, panel, () => select(null));
	const selectedId = image?.id;
	const previousId = useRef<string | undefined>(undefined);
	useLayoutEffect(() => {
		const previous = previousId.current;
		previousId.current = mounted ? selectedId : undefined;
		if (!mounted || !selectedId || !previous || !panel.current) return;
		const focused = document.activeElement;
		if (
			!panel.current.contains(focused) ||
			(focused instanceof HTMLButtonElement && focused.disabled)
		) {
			(
				panel.current.querySelector<HTMLButtonElement>(
					"button:not(:disabled)",
				) ?? panel.current
			).focus({ preventScroll: true });
		}
	}, [mounted, selectedId]);
	if (!mounted) return null;
	return createPortal(
		<div ref={portal}>
			<AnimatePresence>
				{image && (
					<PresenceGate>
						{({ isPresent, gate }) => (
							<ViewerContext.Provider value={context}>
								<motion.button
									{...gate}
									type="button"
									tabIndex={-1}
									aria-hidden="true"
									onClick={() => select(null)}
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{
										duration: reduce ? 0.1 : 0.18,
										ease: EASE_OUT,
									}}
									className="fixed inset-0 z-[100] h-full w-full cursor-default bg-black/90"
								/>
								<div
									inert={!isPresent}
									className="pointer-events-none fixed inset-3 z-[101] sm:inset-6"
								>
									<div
										{...gate}
										ref={panel}
										role="dialog"
										aria-modal="true"
										aria-label={label}
										tabIndex={-1}
										className={cn(
											"flex h-full flex-col outline-none",
											className,
										)}
										onPointerDownCapture={(event) => {
											const target = event.target;
											if (
												target instanceof Element &&
												!target.closest(
													"button, a, input, select, textarea, [data-lightbox-content]",
												)
											) {
												event.preventDefault();
												select(null);
											}
										}}
										onKeyDown={(event) => {
											if (
												(event.target instanceof Element &&
													event.target.closest(
														'input, textarea, select, [contenteditable="true"]',
													)) ||
												event.defaultPrevented ||
												event.altKey ||
												event.ctrlKey ||
												event.metaKey ||
												event.shiftKey
											)
												return;
											if (
												event.key === "ArrowLeft" ||
												event.key === "ArrowRight"
											) {
												event.preventDefault();
												move(event.key === "ArrowLeft" ? -1 : 1);
											}
										}}
									>
										<div
											data-lightbox-content=""
											className="flex items-center justify-between gap-3 pb-3 text-white"
										>
											{header === undefined ? (
												<>
													<ImageViewerCounter />
													<ImageViewerClose />
												</>
											) : (
												header
											)}
										</div>
										<LightboxFrame
											image={image}
											index={context.index}
											layoutId={reduce ? undefined : `${groupId}-${image.id}`}
											reduce={reduce}
											onSwipe={move}
										/>
										<div
											data-lightbox-content=""
											className="flex items-center justify-between gap-3 pt-3 text-white"
										>
											{children === undefined ? (
												<>
													<ImageViewerPrevious />
													<ImageViewerCaption />
													<ImageViewerNext />
												</>
											) : (
												children
											)}
										</div>
									</div>
								</div>
							</ViewerContext.Provider>
						)}
					</PresenceGate>
				)}
			</AnimatePresence>
		</div>,
		document.body,
	);
}

function LightboxFrame({
	image,
	index,
	layoutId,
	reduce,
	onSwipe,
}: {
	image: LightboxImage;
	index: number;
	layoutId?: string;
	reduce: boolean;
	onSwipe: (direction: -1 | 1) => void;
}) {
	const { t } = useViewerContext("ImageViewerContent");
	const [zoom, setZoom] = useState(false);
	const [failed, setFailed] = useState(false);
	const session = `${image.id}-${image.src}`;
	const [selection, setSelection] = useState<{
		session: string;
		index: number;
		direction: -1 | 1;
	}>({ session, index, direction: 1 });
	const changed = selection.session !== session;
	const direction = changed
		? index < selection.index
			? -1
			: 1
		: selection.direction;
	// Keep the shared-layout frame mounted; only the image layer changes identity.
	if (changed) {
		setSelection({ session, index, direction });
		setZoom(false);
		setFailed(false);
	}
	const swipe = useRef<{ x: number; y: number } | null>(null);
	const present = useIsPresent();
	const bounds = useRef<HTMLDivElement>(null);
	const imageBox = useRef<HTMLDivElement>(null);
	const x = useMotionValue(0);
	const y = useMotionValue(0);
	const [pan, setPan] = useState({ x: 0, y: 0 });
	const panHelp = useId();
	const positionSession = useRef(session);
	useLayoutEffect(() => {
		if (positionSession.current === session) return;
		positionSession.current = session;
		x.set(0);
		y.set(0);
		swipe.current = null;
	}, [session, x, y]);
	useLayoutEffect(() => {
		const measure = () => {
			if (!bounds.current || !imageBox.current) return;
			const next = {
				x: Math.max(
					0,
					(imageBox.current.clientWidth * 2 - bounds.current.clientWidth) / 2,
				),
				y: Math.max(
					0,
					(imageBox.current.clientHeight * 2 - bounds.current.clientHeight) / 2,
				),
			};
			setPan(next);
			x.set(Math.max(-next.x, Math.min(next.x, x.get())));
			y.set(Math.max(-next.y, Math.min(next.y, y.get())));
		};
		measure();
		const observer = new ResizeObserver(measure);
		if (bounds.current) observer.observe(bounds.current);
		if (imageBox.current) observer.observe(imageBox.current);
		return () => observer.disconnect();
	}, [x, y]);
	return (
		<div className="relative flex min-h-0 flex-1 items-center justify-center">
			<div
				ref={bounds}
				className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl"
			>
				<motion.div
					ref={imageBox}
					data-lightbox-content=""
					layoutId={layoutId}
					transition={SPRING_LAYOUT}
					className="relative flex max-h-full max-w-full items-center justify-center"
					style={{
						aspectRatio: `${image.width} / ${image.height}`,
						width: `min(100%, calc((100dvh - 160px) * ${image.width / image.height}))`,
					}}
				>
					<div className={cn("absolute inset-0", !zoom && "overflow-hidden")}>
						<AnimatePresence initial={false} custom={{ direction, reduce }}>
							<PresenceGate key={session}>
								{({ isPresent: slidePresent, gate }) => (
									<motion.div
										{...gate}
										custom={{ direction, reduce }}
										variants={imageSwapVariants}
										initial="enter"
										animate="visible"
										exit="exit"
										className="absolute inset-0"
									>
										<motion.img
											src={image.src}
											alt={image.alt}
											width={image.width}
											height={image.height}
											draggable={false}
											onError={() => {
												if (slidePresent && present) setFailed(true);
											}}
											// Keep Motion's drag/layout registration mounted across zoom changes.
											drag
											dragListener={zoom}
											dragConstraints={{
												left: -pan.x,
												right: pan.x,
												top: -pan.y,
												bottom: pan.y,
											}}
											dragElastic={0.08}
											dragMomentum={false}
											animate={{
												scale: zoom && present ? 2 : 1,
												...(!present ? { x: 0, y: 0 } : {}),
											}}
											transition={reduce ? { duration: 0 } : SPRING_LAYOUT}
											onPointerDown={(event) => {
												// Swiping the image keeps keyboard focus on the controls.
												event.preventDefault();
												if (!zoom && event.isPrimary)
													swipe.current = {
														x: event.clientX,
														y: event.clientY,
													};
											}}
											onPointerUp={(event) => {
												const start = swipe.current;
												swipe.current = null;
												if (!start || zoom) return;
												const dx = event.clientX - start.x;
												const dy = event.clientY - start.y;
												if (
													Math.abs(dx) > 50 &&
													Math.abs(dx) > Math.abs(dy) * 1.5
												)
													onSwipe(dx < 0 ? 1 : -1);
											}}
											onPointerCancel={() => {
												swipe.current = null;
											}}
											className="block h-full w-full select-none object-contain"
											style={{
												x,
												y,
												touchAction: zoom ? "none" : "pan-y",
												cursor: zoom ? "grab" : undefined,
											}}
										/>
									</motion.div>
								)}
							</PresenceGate>
						</AnimatePresence>
					</div>
					{failed && (
						<output className="absolute inset-0 flex items-center justify-center bg-neutral-900 p-4 text-center text-sm text-white">
							{t("loadError")}
						</output>
					)}
				</motion.div>
			</div>
			<button
				type="button"
				aria-label={zoom ? t("zoomOut") : t("zoomIn")}
				aria-pressed={zoom}
				aria-describedby={panHelp}
				onKeyDown={(event) => {
					if (!zoom) return;
					const dx =
						event.key === "ArrowLeft"
							? -40
							: event.key === "ArrowRight"
								? 40
								: 0;
					const dy =
						event.key === "ArrowUp" ? -40 : event.key === "ArrowDown" ? 40 : 0;
					if (!dx && !dy) return;
					event.preventDefault();
					event.stopPropagation();
					x.set(Math.max(-pan.x, Math.min(pan.x, x.get() + dx)));
					y.set(Math.max(-pan.y, Math.min(pan.y, y.get() + dy)));
				}}
				onClick={() => {
					x.set(0);
					y.set(0);
					setZoom((current) => !current);
				}}
				className={cn(controlClass, "absolute bottom-3 right-3 bg-black/60")}
			>
				{zoom ? (
					<Minus size={18} aria-hidden="true" />
				) : (
					<Plus size={18} aria-hidden="true" />
				)}
			</button>
			<span id={panHelp} className="sr-only">
				{t("panHelp")}
			</span>
		</div>
	);
}
