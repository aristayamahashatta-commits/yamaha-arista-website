
import { cookies } from "next/headers";
import crypto from "crypto";
import { prisma } from "@/lib/db/client";

const COOKIE_NAME = "yamaha_admin_session";

function signToken(payload: string): string {
  const secret = process.env.AUTH_SECRET || "dev-secret-yamaha-2026";
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64url")}.${sig}`;
}

function verifyToken(token: string): { userId: string; exp: number } | null {
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const payload = Buffer.from(b64, "base64url").toString("utf8");
  const expected = signToken(payload).split(".")[1];
  if (sig !== expected) return null;
  const parsed = JSON.parse(payload);
  if (Date.now() > parsed.exp) return null;
  return parsed;
}

export async function createAdminSession(userId: string) {
  const exp = Date.now() + 8 * 60 * 60 * 1000; // 8 jam
  const token = signToken(JSON.stringify({ userId, exp }));
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 8 * 60 * 60,
  });
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const data = verifyToken(token);
  if (!data) return null;

  const user = await prisma.user.findUnique({
    where: { id: data.userId },
    include: { role: true },
  });
  if (!user || !user.isActive) return null;
  return user;
}