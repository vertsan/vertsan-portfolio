import {
	type CSSProperties,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from "react";
import "./PixelCard.css";

type Variant = "default" | "blue" | "yellow" | "pink";
type Shape = "square" | "circle" | "diamond";
type Trigger = "hover" | "click" | "always";
type Theme = "dark" | "light";

type Palette = {
	gap: number;
	speed: number;
	colors: Record<Theme, string[]>;
	glow: Record<Theme, string>;
	noFocus: boolean;
};

const VARIANTS: Record<Variant, Palette> = {
	default: {
		gap: 5,
		speed: 35,
		colors: {
			dark: ["#f8fafc", "#f1f5f9", "#cbd5e1"],
			light: ["#18181b", "#52525b", "#a1a1aa"],
		},
		glow: { dark: "#cbd5e1", light: "#71717a" },
		noFocus: false,
	},
	blue: {
		gap: 10,
		speed: 25,
		colors: {
			dark: ["#e0f2fe", "#7dd3fc", "#0ea5e9"],
			light: ["#0c4a6e", "#0369a1", "#0284c7"],
		},
		glow: { dark: "#0ea5e9", light: "#0284c7" },
		noFocus: false,
	},
	yellow: {
		gap: 3,
		speed: 20,
		colors: {
			dark: ["#fef08a", "#fde047", "#eab308"],
			light: ["#713f12", "#a16207", "#ca8a04"],
		},
		glow: { dark: "#eab308", light: "#ca8a04" },
		noFocus: false,
	},
	pink: {
		gap: 6,
		speed: 80,
		colors: {
			dark: ["#fecdd3", "#fda4af", "#e11d48"],
			light: ["#831843", "#be123c", "#e11d48"],
		},
		glow: { dark: "#e11d48", light: "#be123c" },
		noFocus: true,
	},
};

const clamp = (value: number, min: number, max: number) =>
	Math.min(Math.max(value, min), max);
const SHAPE_CODE: Record<Shape, number> = { square: 0, circle: 1, diamond: 2 };

export type PixelCardProps = {
	variant?: Variant;
	colors?: string | string[];
	glowColor?: string;
	gap?: number;
	pixelSize?: number;
	speed?: number;
	shape?: Shape;
	origin?: "center" | "pointer";
	revealDuration?: number;
	spotlight?: number;
	glow?: number;
	opacity?: number;
	fade?: number;
	trigger?: Trigger;
	clickPulse?: boolean;
	intro?: boolean;
	introDelay?: number;
	noFocus?: boolean;
	theme?: Theme;
	radius?: number;
	className?: string;
	style?: CSSProperties;
	children: ReactNode;
};

export default function PixelCard({
	variant = "default",
	colors,
	glowColor,
	gap,
	pixelSize = 2,
	speed,
	shape = "square",
	origin = "center",
	revealDuration = 600,
	spotlight = 0.5,
	glow = 0.5,
	opacity = 1,
	fade = 0,
	trigger = "hover",
	clickPulse = true,
	intro = true,
	introDelay = 0,
	noFocus,
	theme = "dark",
	radius = 24,
	className = "",
	style,
	children,
}: PixelCardProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const activeRef = useRef(false);
	const frameRef = useRef(0);
	const buildRef = useRef<() => void>(() => {});
	const wakeRef = useRef<() => void>(() => {});
	const buildKeyRef = useRef("");

	const settingsRef = useRef({
		colors: [] as string[],
		gap: 5,
		speed: 35,
		pixelSize: 2,
		shape: 0,
		origin: "center" as "center" | "pointer",
		revealDuration: 600,
		spotlight: 0.5,
		glow: 0.5,
		glowColor: "#cbd5e1",
		opacity: 1,
		fade: 0,
		trigger: "hover" as Trigger,
		clickPulse: true,
		intro: true,
		introDelay: 0,
	});
	const [active, setActive] = useState(false);
	const preset = VARIANTS[variant] ?? VARIANTS.default;
	const tone = theme === "light" ? "light" : "dark";
	const palette = Array.isArray(colors)
		? colors
		: typeof colors === "string"
			? colors.split(",").map((color) => color.trim())
			: preset.colors[tone];
	const focusOff = noFocus ?? preset.noFocus;
	const paletteKey = palette.join(",");
	const buildKey = `${paletteKey}|${gap ?? preset.gap}|${pixelSize}`;
	settingsRef.current = {
		colors: palette.filter(Boolean).length
			? palette.filter(Boolean)
			: preset.colors[tone],
		gap: Math.max(2, Number(gap ?? preset.gap) || preset.gap),
		speed: clamp(Number(speed ?? preset.speed) || 0, 0, 100),
		pixelSize: Math.max(0.5, pixelSize),
		shape: SHAPE_CODE[shape] ?? 0,
		origin,
		revealDuration: Math.max(50, revealDuration),
		spotlight: clamp(spotlight, 0, 1),
		glow: clamp(glow, 0, 1),
		glowColor: glowColor || preset.glow[tone],
		opacity: clamp(opacity, 0, 1),
		fade: clamp(fade, 0, 1),
		trigger,
		clickPulse,
		intro,
		introDelay: Math.max(0, introDelay),
	};

	useEffect(() => {
		const container = containerRef.current;
		const canvas = canvasRef.current;
		const context = canvas?.getContext("2d");
		if (!container || !canvas || !context) return;

		const reducedMotion = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		let alive = true;
		let visible = false;
		let width = 1;
		let height = 1;
		let ratio = 1;
		let positions: Array<{
			x: number;
			y: number;
			size: number;
			color: string;
			phase: number;
			seed: number;
		}> = [];
		let presence: number[] = [];
		let delays: number[] = [];
		let pulses: Array<{ x: number; y: number; radius: number }> = [];
		let pointerX = 0;
		let pointerY = 0;
		let originX = 0;
		let originY = 0;
		let elapsed = 0;
		let changedAt = 0;
		let last = 0;
		let introTimer = 0;
		let releaseTimer = 0;

		const build = () => {
			const s = settingsRef.current;
			const rect = container.getBoundingClientRect();
			width = Math.max(1, rect.width);
			height = Math.max(1, rect.height);
			ratio = Math.min(window.devicePixelRatio || 1, 2);
			canvas.width = Math.round(width * ratio);
			canvas.height = Math.round(height * ratio);
			const columns = Math.ceil(width / s.gap);
			const rows = Math.ceil(height / s.gap);
			positions = [];
			presence = [];
			delays = [];
			const startX = (width - (columns - 1) * s.gap) / 2;
			const startY = (height - (rows - 1) * s.gap) / 2;
			for (let column = 0; column < columns; column++) {
				for (let row = 0; row < rows; row++) {
					positions.push({
						x: startX + column * s.gap,
						y: startY + row * s.gap,
						size: s.pixelSize * (0.25 + Math.random() * 0.75),
						color:
							s.colors[Math.floor(Math.random() * s.colors.length)] ?? "#fff",
						phase: Math.random() * Math.PI * 2,
						seed: Math.random(),
					});
					presence.push(0);
					delays.push(0);
				}
			}
			originX = width / 2;
			originY = height / 2;
		};
		buildRef.current = build;

		const schedule = (x?: number, y?: number) => {
			const s = settingsRef.current;
			if (
				activeRef.current &&
				s.origin === "pointer" &&
				x !== undefined &&
				y !== undefined
			) {
				originX = x;
				originY = y;
			} else {
				originX = width / 2;
				originY = height / 2;
			}
			const far = Math.max(1, Math.hypot(width, height));
			const span = s.revealDuration / 1000;
			delays = positions.map((pixel) => {
				const distance = Math.hypot(pixel.x - originX, pixel.y - originY) / far;
				return activeRef.current
					? distance * span * 0.82 + pixel.seed * span * 0.18
					: (1 - distance) * span * 0.35 + pixel.seed * span * 0.1;
			});
		};

		const wake = () => {
			if (!frameRef.current && alive && visible)
				frameRef.current = requestAnimationFrame(drawFrame);
		};

		wakeRef.current = wake;

		const setActiveState = (value: boolean, x?: number, y?: number) => {
			if (activeRef.current === value) return;
			activeRef.current = value;
			setActive(value);
			changedAt = elapsed;
			schedule(x, y);
			wake();
		};

		const drawFrame = (now: number) => {
			frameRef.current = 0;
			if (!alive) return;
			const s = settingsRef.current;
			const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
			last = now;
			elapsed += dt;
			context.setTransform(ratio, 0, 0, ratio, 0, 0);
			context.clearRect(0, 0, width, height);
			const fadeDistance = Math.min(width, height) * 0.42;
			let totalPresence = 0;
			for (let index = 0; index < positions.length; index++) {
				const pixel = positions[index];
				const current = presence[index] ?? 0;
				const ready =
					elapsed - changedAt >= (delays[index] ?? 0) || reducedMotion;
				const target = activeRef.current && ready ? 1 : 0;
				const step = dt / (target > current ? 0.26 : 0.22);
				const next = reducedMotion
					? target
					: target > current
						? Math.min(1, current + step)
						: Math.max(0, current - step);
				presence[index] = next;
				totalPresence += next;
				if (next < 0.002) continue;

				let alpha = Math.min(1, (0.42 + next * 0.48) * s.opacity);
				let size = pixel.size * next;
				if (!reducedMotion && s.speed > 0) {
					const wave = Math.sin(elapsed * (s.speed / 35) * 1.35 + pixel.phase);
					size *= 0.68 + 0.32 * wave;
					alpha *= 0.82 + Math.max(0, wave) * 0.18;
				}
				const edge = Math.min(
					pixel.x,
					width - pixel.x,
					pixel.y,
					height - pixel.y,
				);
				const fadeT = clamp(edge / Math.max(1, fadeDistance), 0, 1);
				alpha *= 1 - s.fade * (fadeT * fadeT * (3 - 2 * fadeT));
				if (s.spotlight > 0) {
					const near =
						1 -
						clamp(
							Math.hypot(pixel.x - pointerX, pixel.y - pointerY) /
								(Math.min(width, height) * 0.42 + 30),
							0,
							1,
						);
					size *= 1 + near * near * s.spotlight * 1.4;
					alpha = Math.min(1, alpha + near * s.spotlight * 0.22);
				}
				for (const pulse of pulses) {
					const distance = Math.hypot(pixel.x - pulse.x, pixel.y - pulse.y);
					const band = (distance - pulse.radius) / 24;
					const wave = Math.exp(-(band * band));
					size *= 1 + wave * 0.7;
				}
				context.globalAlpha = alpha;
				context.fillStyle = pixel.color;
				if (s.shape === 1) {
					context.beginPath();
					context.arc(pixel.x, pixel.y, size / 2, 0, Math.PI * 2);
					context.fill();
				} else if (s.shape === 2) {
					context.beginPath();
					context.moveTo(pixel.x, pixel.y - size * 0.6);
					context.lineTo(pixel.x + size * 0.6, pixel.y);
					context.lineTo(pixel.x, pixel.y + size * 0.6);
					context.lineTo(pixel.x - size * 0.6, pixel.y);
					context.closePath();
					context.fill();
				} else {
					context.fillRect(pixel.x - size / 2, pixel.y - size / 2, size, size);
				}
			}
			context.globalAlpha = 1;

			const [r, g, b] = colorToRgb(s.glowColor);
			if (s.glow > 0 && totalPresence > 0) {
				const centerX = pointerX || originX;
				const centerY = pointerY || originY;
				const glowRadius = Math.max(width, height) * 0.75;
				const gradient = context.createRadialGradient(
					centerX,
					centerY,
					0,
					centerX,
					centerY,
					glowRadius,
				);
				gradient.addColorStop(
					0,
					`rgba(${r}, ${g}, ${b}, ${s.glow * s.opacity * 0.22})`,
				);
				gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
				context.globalCompositeOperation = "screen";
				context.fillStyle = gradient;
				context.fillRect(0, 0, width, height);
				context.globalCompositeOperation = "source-over";
			}

			pulses = pulses
				.map((pulse) => ({
					...pulse,
					radius:
						pulse.radius +
						(Math.max(width, height) * dt) /
							Math.max(0.35, s.revealDuration / 1000),
				}))
				.filter((pulse) => pulse.radius < Math.hypot(width, height));
			const stillVisible =
				activeRef.current || totalPresence > 0.01 || pulses.length > 0;
			if (stillVisible && visible)
				frameRef.current = requestAnimationFrame(drawFrame);
			else last = 0;
		};

		const localPoint = (event: globalThis.PointerEvent) => {
			const rect = container.getBoundingClientRect();
			return [event.clientX - rect.left, event.clientY - rect.top] as const;
		};
		const onEnter = (event: globalThis.PointerEvent) => {
			const [x, y] = localPoint(event);
			pointerX = x;
			pointerY = y;
			if (settingsRef.current.trigger === "hover") setActiveState(true, x, y);
			wake();
		};
		const onMove = (event: globalThis.PointerEvent) => {
			[pointerX, pointerY] = localPoint(event);
			wake();
		};
		const onLeave = () => {
			if (settingsRef.current.trigger === "hover") setActiveState(false);
			wake();
		};
		const onDown = (event: globalThis.PointerEvent) => {
			const [x, y] = localPoint(event);
			if (settingsRef.current.trigger === "click")
				setActiveState(!activeRef.current, x, y);
			if (settingsRef.current.clickPulse) pulses.push({ x, y, radius: 0 });
			wake();
		};
		const onOutside = (event: globalThis.PointerEvent) => {
			if (
				settingsRef.current.trigger === "click" &&
				!container.contains(event.target as Node)
			)
				setActiveState(false);
		};
		const onKeyDown = (event: KeyboardEvent) => {
			if (
				settingsRef.current.trigger !== "click" ||
				(event.key !== "Enter" && event.key !== " ")
			)
				return;
			event.preventDefault();
			setActiveState(!activeRef.current);
		};

		container.addEventListener("pointerenter", onEnter);
		container.addEventListener("pointermove", onMove);
		container.addEventListener("pointerleave", onLeave);
		container.addEventListener("pointerdown", onDown);
		container.addEventListener("keydown", onKeyDown);
		const onFocusIn = (event: FocusEvent) => {
			if (
				trigger === "hover" &&
				!focusOff &&
				!container.contains(event.relatedTarget as Node | null)
			)
				setActiveState(true);
		};
		const onFocusOut = (event: FocusEvent) => {
			if (
				trigger === "hover" &&
				!focusOff &&
				!container.contains(event.relatedTarget as Node | null)
			)
				setActiveState(false);
		};
		container.addEventListener("focusin", onFocusIn);
		container.addEventListener("focusout", onFocusOut);
		document.addEventListener("pointerdown", onOutside);
		const resizeObserver = new ResizeObserver(() => {
			build();
			wake();
		});
		resizeObserver.observe(container);
		const visibilityObserver = new IntersectionObserver(
			([entry]) => {
				visible = Boolean(entry?.isIntersecting);
				if (!visible) {
					cancelAnimationFrame(frameRef.current);
					frameRef.current = 0;
					return;
				}
				wake();
				if (!reducedMotion && settingsRef.current.intro && !introTimer) {
					introTimer = window.setTimeout(() => {
						if (!alive || settingsRef.current.trigger === "click") return;
						setActiveState(true);
						releaseTimer = window.setTimeout(() => {
							if (alive && settingsRef.current.trigger !== "always")
								setActiveState(false);
						}, settingsRef.current.revealDuration + 650);
					}, settingsRef.current.introDelay);
				}
			},
			{ threshold: 0.1 },
		);
		visibilityObserver.observe(container);
		build();
		pointerX = width / 2;
		pointerY = height / 2;
		if (trigger === "always") setActiveState(true);

		return () => {
			alive = false;
			cancelAnimationFrame(frameRef.current);
			window.clearTimeout(introTimer);
			window.clearTimeout(releaseTimer);
			resizeObserver.disconnect();
			visibilityObserver.disconnect();
			container.removeEventListener("pointerenter", onEnter);
			container.removeEventListener("pointermove", onMove);
			container.removeEventListener("pointerleave", onLeave);
			container.removeEventListener("pointerdown", onDown);
			container.removeEventListener("keydown", onKeyDown);
			container.removeEventListener("focusin", onFocusIn);
			container.removeEventListener("focusout", onFocusOut);
			document.removeEventListener("pointerdown", onOutside);
		};
	}, [trigger, focusOff]);

	useEffect(() => {
		if (buildKeyRef.current === buildKey) return;
		buildKeyRef.current = buildKey;
		buildRef.current();
		wakeRef.current();
	}, [buildKey]);

	return (
		<div
			ref={containerRef}
			className={`pixel-card ${className}`.trim()}
			data-theme={tone}
			data-active={active || undefined}
			style={
				{ "--pixel-card-radius": `${radius}px`, ...style } as CSSProperties
			}
			tabIndex={focusOff ? -1 : 0}
		>
			<canvas className="pixel-card-canvas" ref={canvasRef} />
			{children}
		</div>
	);
}

const RGB_CACHE = new Map<string, [number, number, number]>();

function colorToRgb(color: string): [number, number, number] {
	const cached = RGB_CACHE.get(color);
	if (cached) return cached;
	if (typeof document === "undefined") return [255, 255, 255];
	const canvas = document.createElement("canvas");
	canvas.width = 1;
	canvas.height = 1;
	const context = canvas.getContext("2d", { willReadFrequently: true });
	if (!context) return [255, 255, 255];
	context.fillStyle = color;
	context.fillRect(0, 0, 1, 1);
	const data = context.getImageData(0, 0, 1, 1).data;
	const rgb: [number, number, number] = [
		data[0] ?? 255,
		data[1] ?? 255,
		data[2] ?? 255,
	];
	RGB_CACHE.set(color, rgb);
	return rgb;
}
