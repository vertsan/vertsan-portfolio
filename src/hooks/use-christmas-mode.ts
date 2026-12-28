import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "christmas-mode";
const EVENT = "christmas-mode-change";

function readEnabled(): boolean {
	return window.localStorage.getItem(STORAGE_KEY) === "on";
}

function getServerSnapshot(): boolean {
	return false;
}

function subscribe(cb: () => void): () => void {
	const onStorage = (e: StorageEvent) => {
		if (e.key === STORAGE_KEY) cb();
	};
	const onCustom = () => cb();
	window.addEventListener("storage", onStorage);
	window.addEventListener(EVENT, onCustom);
	return () => {
		window.removeEventListener("storage", onStorage);
		window.removeEventListener(EVENT, onCustom);
	};
}

export function useChristmasMode() {
	const enabled = useSyncExternalStore(subscribe, readEnabled, getServerSnapshot);

	const setEnabled = useCallback((value: boolean) => {
		window.localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
		window.dispatchEvent(new Event(EVENT));
	}, []);

	const toggle = useCallback(() => {
		setEnabled(!readEnabled());
	}, [setEnabled]);

	return { enabled, setEnabled, toggle };
}
