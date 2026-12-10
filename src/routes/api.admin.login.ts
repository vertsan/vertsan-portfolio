import crypto from "node:crypto";
import { createFileRoute } from "@tanstack/react-router";
import { eq } from "drizzle-orm";
import { getDb } from "#/db";
import { users } from "#/db/schema";

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const ADMIN_SETUP_TOKEN = process.env.ADMIN_SETUP_TOKEN;
const SECRET = process.env.ADMIN_SECRET || "";

// ── Password hashing (scrypt) ──────────────────────────────────────────
function hashPassword(password: string): string {
	const salt = crypto.randomBytes(16).toString("hex");
	const hash = crypto.scryptSync(password, salt, 64).toString("hex");
	return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
	const [salt, hash] = stored.split(":");
	if (!salt || !hash) return false;
	try {
		const expected = Buffer.from(hash, "hex");
		const actual = crypto.scryptSync(password, salt, 64);
		return (
			expected.length === actual.length &&
			crypto.timingSafeEqual(expected, actual)
		);
	} catch {
		return false;
	}
}

// ── Token helpers ──────────────────────────────────────────────────────
function hashToken(raw: string): string {
	return crypto.createHash("sha256").update(raw).digest("hex");
}

function safeEqual(first: string, second: string): boolean {
	const a = Buffer.from(first, "utf8");
	const b = Buffer.from(second, "utf8");
	return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function generateToken(userId: number, role: string): string {
	const ts = Date.now().toString(36);
	const raw = `${userId}:${role}:${ts}:${SECRET}`;
	return `${ts}.${hashToken(raw)}.${userId}.${role}`;
}

function verifyAndDecodeToken(
	token: string,
): { userId: number; role: string } | null {
	if (!SECRET) return null;
	try {
		const parts = token.split(".");
		if (parts.length !== 4) return null;
		const [ts, hash, userIdStr, role] = parts;
		if (!ts || !hash || !userIdStr || !role) return null;
		const issuedAt = Number.parseInt(ts, 36);
		const userId = Number.parseInt(userIdStr, 10);
		if (
			!Number.isFinite(issuedAt) ||
			Date.now() - issuedAt > 7 * 24 * 60 * 60 * 1000 ||
			issuedAt > Date.now() + 60_000 ||
			!Number.isSafeInteger(userId)
		)
			return null;
		const expected = Buffer.from(
			hashToken(`${userIdStr}:${role}:${ts}:${SECRET}`),
			"hex",
		);
		const supplied = Buffer.from(hash, "hex");
		if (
			supplied.length !== expected.length ||
			!crypto.timingSafeEqual(supplied, expected)
		)
			return null;
		return { userId, role };
	} catch {
		return null;
	}
}

// ── Helpers ────────────────────────────────────────────────────────────
function getCookie(request: Request, name: string): string | null {
	const cookieHeader = request.headers.get("cookie");
	if (!cookieHeader) return null;
	for (const c of cookieHeader.split(";")) {
		const [k, ...v] = c.trim().split("=");
		if (k === name) return decodeURIComponent(v.join("="));
	}
	return null;
}

function setCookie(value: string, maxAge: number): string {
	const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
	return `admin_auth=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

function clearCookie(): string {
	const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
	return `admin_auth=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

interface DbUser {
	id: number;
	username: string;
	name: string;
	role: string;
	password: string;
}

async function lookupUser(username: string): Promise<DbUser | null> {
	try {
		const db = getDb();
		const result = await db
			.select()
			.from(users)
			.where(eq(users.username, username))
			.limit(1);
		return result[0] ?? null;
	} catch {
		return null;
	}
}

async function hasUsers(): Promise<boolean> {
	try {
		const db = getDb();
		const result = await db.select({ id: users.id }).from(users).limit(1);
		return result.length > 0;
	} catch {
		return false;
	}
}

export const Route = createFileRoute("/api/admin/login")({
	server: {
		handlers: {
			POST: async ({ request }) => {
				try {
					const body = await request.json();
					const { action, username, password, setupToken } = body as {
						action: string;
						username?: string;
						password?: string;
						setupToken?: string;
					};
					if (action !== "logout" && !SECRET) {
						return Response.json(
							{ error: "Admin authentication is not configured." },
							{ status: 503 },
						);
					}
					if (action === "login" || action === "register") {
						if (
							typeof username !== "string" ||
							username.length > 64 ||
							!/^[a-zA-Z0-9_.-]{3,64}$/.test(username) ||
							typeof password !== "string" ||
							password.length > 256 ||
							(action === "register" && password.length < 12)
						) {
							return Response.json(
								{
									error:
										action === "register"
											? "Choose a valid username and a password of at least 12 characters."
											: "Invalid credentials",
								},
								{ status: 400 },
							);
						}
					}

					// ── CHECK ──────────────────────────────────────────────────
					if (action === "check") {
						const token = getCookie(request, "admin_auth");
						if (!token) {
							return Response.json({ authenticated: false });
						}
						const decoded = verifyAndDecodeToken(token);
						if (!decoded) {
							return Response.json({ authenticated: false });
						}

						// Lookup user to return current info
						try {
							const db = getDb();
							const result = await db
								.select({
									id: users.id,
									username: users.username,
									name: users.name,
									role: users.role,
								})
								.from(users)
								.where(eq(users.id, decoded.userId))
								.limit(1);
							if (result[0]) {
								return Response.json({ authenticated: true, user: result[0] });
							}
						} catch {
							// DB unavailable — legacy check
						}

						// Legacy fallback: just return authenticated if token is valid
						return Response.json({
							authenticated: true,
							user: {
								id: 0,
								username: "admin",
								name: "Admin",
								role: decoded.role,
							},
						});
					}

					// ── LOGIN ──────────────────────────────────────────────────
					if (action === "login") {
						if (!username || !password) {
							return Response.json(
								{ error: "Username and password required" },
								{ status: 400 },
							);
						}

						// Try DB-based auth first
						const dbUser = await lookupUser(username);
						if (dbUser) {
							if (!verifyPassword(password, dbUser.password)) {
								return Response.json(
									{ error: "Invalid credentials" },
									{ status: 401 },
								);
							}
							const token = generateToken(dbUser.id, dbUser.role);
							const user = {
								id: dbUser.id,
								username: dbUser.username,
								name: dbUser.name,
								role: dbUser.role,
							};
							return new Response(JSON.stringify({ success: true, user }), {
								status: 200,
								headers: {
									"Content-Type": "application/json",
									"Set-Cookie": setCookie(token, 60 * 60 * 24 * 7),
								},
							});
						}

						// Legacy env-based fallback (if no users in DB yet)
						const hasExistingUsers = await hasUsers();
						if (
							!hasExistingUsers &&
							ADMIN_PASSWORD &&
							username === "admin" &&
							password === ADMIN_PASSWORD
						) {
							const token = generateToken(0, "admin");
							const user = {
								id: 0,
								username: "admin",
								name: "Admin",
								role: "admin" as const,
							};
							return new Response(JSON.stringify({ success: true, user }), {
								status: 200,
								headers: {
									"Content-Type": "application/json",
									"Set-Cookie": setCookie(token, 60 * 60 * 24 * 7),
								},
							});
						}

						return Response.json(
							{ error: "Invalid credentials" },
							{ status: 401 },
						);
					}

					// ── REGISTER (create first admin user) ─────────────────────
					if (action === "register") {
						if (!username || !password) {
							return Response.json(
								{ error: "Username and password required" },
								{ status: 400 },
							);
						}
						const existing = await hasUsers();
						if (
							!ADMIN_SETUP_TOKEN ||
							typeof setupToken !== "string" ||
							!safeEqual(setupToken, ADMIN_SETUP_TOKEN)
						) {
							return Response.json(
								{
									error:
										"Initial registration is disabled without ADMIN_SETUP_TOKEN.",
								},
								{ status: 403 },
							);
						}
						if (existing) {
							return Response.json(
								{ error: "Users already exist. Contact an admin." },
								{ status: 403 },
							);
						}
						try {
							const db = getDb();
							const hashed = hashPassword(password);
							const [created] = await db
								.insert(users)
								.values({
									username,
									password: hashed,
									name: username === "admin" ? "Admin" : username,
									role: "admin",
								})
								.returning({
									id: users.id,
									username: users.username,
									name: users.name,
									role: users.role,
								});
							const token = generateToken(created.id, created.role);
							return new Response(
								JSON.stringify({ success: true, user: created }),
								{
									status: 200,
									headers: {
										"Content-Type": "application/json",
										"Set-Cookie": setCookie(token, 60 * 60 * 24 * 7),
									},
								},
							);
						} catch {
							return Response.json(
								{
									error:
										"Failed to create user. Database may not be available.",
								},
								{ status: 500 },
							);
						}
					}

					// ── LOGOUT ─────────────────────────────────────────────────
					if (action === "logout") {
						return new Response(JSON.stringify({ success: true }), {
							status: 200,
							headers: {
								"Content-Type": "application/json",
								"Set-Cookie": clearCookie(),
							},
						});
					}

					return Response.json({ error: "Unknown action" }, { status: 400 });
				} catch (err: unknown) {
					const message = err instanceof Error ? err.message : "Unknown error";
					console.error("Login API error:", err);
					return Response.json({ error: message }, { status: 500 });
				}
			},
		},
	},
});
