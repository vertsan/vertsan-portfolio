import {
	CHAT_QUOTA_MESSAGE,
	CHAT_UNAVAILABLE_MESSAGE,
} from "./chatbot.constants";

export class ChatConfigurationError extends Error {
	constructor(message: string) {
		super(message);
		this.name = "ChatConfigurationError";
	}
}

export class ChatRateLimitError extends Error {
	readonly retryAfterSeconds: number;

	constructor(retryAfterSeconds: number) {
		super("Too many messages. Please wait a moment before trying again.");
		this.name = "ChatRateLimitError";
		this.retryAfterSeconds = retryAfterSeconds;
	}
}

export class ChatProviderError extends Error {
	readonly status?: number;

	constructor(message: string, status?: number) {
		super(message);
		this.name = "ChatProviderError";
		this.status = status;
	}
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
	if (typeof value !== "object" || value === null) return undefined;
	return value as Record<string, unknown>;
}

export function getErrorStatus(error: unknown): number | undefined {
	const record = asRecord(error);
	if (!record) return undefined;
	for (const key of ["status", "statusCode", "code"]) {
		const value = record[key];
		if (typeof value === "number") return value;
		if (typeof value === "string" && /^\d{3}$/.test(value)) {
			return Number(value);
		}
	}
	const cause = getErrorStatus(record.cause);
	return cause;
}

export function getErrorMessage(error: unknown): string {
	if (error instanceof Error && error.message) return error.message;
	const record = asRecord(error);
	if (record && typeof record.message === "string") return record.message;
	return String(error ?? "Unknown error");
}

export function isQuotaError(error: unknown): boolean {
	const text =
		`${getErrorMessage(error)} ${JSON.stringify(asRecord(error) ?? {})}`.toLowerCase();
	return (
		getErrorStatus(error) === 429 ||
		/quota|rate limit|rate_limit|resource_exhausted|too many requests/.test(
			text,
		)
	);
}

export function isRetryableProviderError(error: unknown): boolean {
	if (
		error instanceof ChatConfigurationError ||
		error instanceof ChatRateLimitError
	) {
		return false;
	}
	const status = getErrorStatus(error);
	if (status === 400 || status === 401 || status === 403) {
		return false;
	}
	// 404 means the model or endpoint is gone on this provider, so try the next one.
	if (status === 404) {
		return true;
	}
	if (
		status === 408 ||
		status === 409 ||
		status === 429 ||
		(status && status >= 500)
	) {
		return true;
	}
	const text = getErrorMessage(error).toLowerCase();
	return /quota|rate limit|rate_limit|resource_exhausted|timeout|timed out|fetch failed|network|socket|overloaded|unavailable|temporar/.test(
		text,
	);
}

/** Errors are never streamed verbatim: they can contain request or account details. */
export function toPublicProviderMessage(error: unknown): string {
	if (isQuotaError(error)) return CHAT_QUOTA_MESSAGE;
	if (isRetryableProviderError(error)) return CHAT_UNAVAILABLE_MESSAGE;
	return CHAT_UNAVAILABLE_MESSAGE;
}
