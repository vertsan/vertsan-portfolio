import { useEffect, useState } from "react";

/**
 * Tracks whether an element is near the viewport so expensive visual effects
 * can pause while offscreen. Defaults to `true` for SSR and non-observing engines.
 */
export function useInViewport<T extends Element>(
	rootMargin = "120px 0px",
): [React.RefObject<T | null>, boolean] {
	const [ref] = useState(
		() => ({ current: null }) as React.RefObject<T | null>,
	);
	const [inView, setInView] = useState(true);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		if (!("IntersectionObserver" in window)) return;

		const observer = new IntersectionObserver(
			([entry]) => setInView(entry.isIntersecting),
			{ rootMargin },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [ref, rootMargin]);

	return [ref, inView];
}
