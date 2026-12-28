import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "christmas-mode";
const LOCAL_EVENT = "christmas-mode-change";
const SETTINGS_EVENT = "site-settings-change";

type SiteSettings = { christmasEnabled: boolean };

let globalEnabledCache: boolean | null = null;
let globalListeners = new Set<() => void>();
let globalFetchInFlight: Promise<void> | null = null;

function notifyGlobal() {
	for (const listener of globalListeners) listener();
}

function readLocalEnabled(): boolean {
	const value = window.localStorage.getItem(STORAGE_KEY);
	if (value === "off") return false;
	if (value === "on") return true;
	return true;
}

function getLocalServerSnapshot(): boolean {
	return true;
}

function subscribeLocal(cb: () => void): () => void {
	const onStorage = (e: StorageEvent) => {
		if (e.key === STORAGE_KEY) cb();
	};
	const onCustom = () => cb();
	window.addEventListener("storage", onStorage);
	window.addEventListener(LOCAL_EVENT, onCustom);
	return () => {
		window.removeEventListener("storage", onStorage);
		window.removeEventListener(LOCAL_EVENT, onCustom);
	};
}

async function refreshGlobalSettings(): Promise<void> {
	if (globalFetchInFlight) return globalFetchInFlight;
	globalFetchInFlight = (async () => {
		try {
			const res = await fetch("/api/site-settings");
			if (!res.ok) return;
			const data = (await res.json()) as SiteSettings;
			const next = Boolean(data.christmasEnabled);
			if (globalEnabledCache !== next) {
				globalEnabledCache = next;
				notifyGlobal();
			} else if (globalEnabledCache === null) {
				globalEnabledCache = next;
				notifyGlobal();
			}
		} catch {
			// Keep last known value; default is disabled.
		} finally {
			globalFetchInFlight = null;
		}
	})();
	return globalFetchInFlight;
}

function readGlobalEnabled(): boolean {
	return globalEnabledCache === true;
}

function getGlobalServerSnapshot(): boolean {
	return false;
}

function subscribeGlobal(cb: () => void): () => void {
	globalListeners.add(cb);
	if (globalEnabledCache === null) {
		void refreshGlobalSettings();
	}
	const onSettingsChange = () => {
		void refreshGlobalSettings();
	};
	const onFocus = () => {
		// Pick up admin changes made in another tab/session.
		void refreshGlobalSettings();
	};
	window.addEventListener(SETTINGS_EVENT, onSettingsChange);
	window.addEventListener("focus", onFocus);
	return () => {
		globalListeners.delete(cb);
		window.removeEventListener(SETTINGS_EVENT, onSettingsChange);
		window.removeEventListener("focus", onFocus);
	};
}

export function useChristmasMode() {
	const localEnabled = useSyncExternalStore(
		subscribeLocal,
		readLocalEnabled,
		getLocalServerSnapshot,
	);
	const globalEnabled = useSyncExternalStore(
		subscribeGlobal,
		readGlobalEnabled,
		getGlobalServerSnapshot,
	);

	const enabled = globalEnabled && localEnabled;

	const setLocalEnabled = useCallback((value: boolean) => {
		window.localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
		window.dispatchEvent(new Event(LOCAL_EVENT));
	}, []);

	const toggle = useCallback(() => {
		setLocalEnabled(!readLocalEnabled());
	}, [setLocalEnabled]);

	return { enabled, globalEnabled, localEnabled, setLocalEnabled, toggle };
}
