import crypto from "node:crypto";

export const COOKIE = "admin_session";

function hash(s: string) {
  return crypto.createHash("sha256").update(s).digest();
}

export function safeEqual(a: string, b: string) {
  return crypto.timingSafeEqual(hash(a), hash(b));
}

export function sessionToken() {
  return crypto.createHmac("sha256", process.env.ADMIN_SECRET ?? "").update("admin").digest("hex");
}

export function isAdminRequest(req: Request): boolean {
  if (!process.env.ADMIN_SECRET) return false;
  const cookie = req.headers.get("cookie") ?? "";
  const part = cookie.split(";").map((s) => s.trim()).find((s) => s.startsWith(COOKIE + "="));
  if (!part) return false;
  return safeEqual(part.slice(COOKIE.length + 1), sessionToken());
}