import { lazy, Suspense } from "react";
import { useChristmasMode } from "#/hooks/use-christmas-mode";
import { useIsDark } from "#/lib/useIsDark";

const PixelSnow = lazy(() => import("#/components/PixelSnow"));

export default function ChristmasSnowOverlay() {
	const { enabled } = useChristmasMode();
	const isDark = useIsDark();

	if (!enabled) return null;

	return (
		<Suspense fallback={null}>
			<div
				className="pointer-events-none fixed inset-0 z-[40]"
				aria-hidden="true"
			>
				<PixelSnow
					color={isDark ? "#ffffff" : "#9ecbff"}
					variant="snowflake"
					density={0.14}
					speed={0.9}
					wind={0.2}
					flakeSize={1}
					pixelSize={3}
					glow={isDark ? 0.8 : 0.35}
					mouseInteraction
					sway={0.5}
					twinkle={0.35}
					accumulate={false}
					depth={0.6}
					brightness={isDark ? 1 : 0.9}
					fade={0.02}
					opacity={isDark ? 1 : 0.85}
					lightMode={!isDark}
					intro
				/>
			</div>
		</Suspense>
	);
}
