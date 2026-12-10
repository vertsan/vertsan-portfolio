import crypto from "node:crypto";

const SECRET = process.env.ADMIN_SECRET || "";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function readCookie(request: Request, name: string): string | null {
	const header = request.headers.get("cookie");
	if (!header) return null;
	for (const part of header.split(";")) {
		const [key, ...value] = part.trim().split("=");
		if (key === name) {
			try {
				return decodeURIComponent(value.join("="));
			} catch {
				return null;
			}
		}
	}
	return null;
}

export function hasAdminSession(request: Request): boolean {
	if (!SECRET) return false;
	const token = readCookie(request, "admin_auth");
	if (!token) return false;
	const [timestamp, signature, userId, role] = token.split(".");
	if (!timestamp || !signature || !userId || role !== "admin") return false;
	const issuedAt = Number.parseInt(timestamp, 36);
	if (
		!Number.isFinite(issuedAt) ||
		Date.now() - issuedAt > SESSION_MAX_AGE_MS ||
		issuedAt > Date.now() + 60_000
	)
		return false;
	const expected = crypto
		.createHash("sha256")
		.update(`${userId}:${role}:${timestamp}:${SECRET}`)
		.digest();
	let supplied: Buffer;
	try {
		supplied = Buffer.from(signature, "hex");
	} catch {
		return false;
	}
	return (
		supplied.length === expected.length &&
		crypto.timingSafeEqual(supplied, expected)
	);
}

export function unauthorizedResponse(): Response {
	return Response.json({ error: "Admin access required" }, { status: 401 });
}
