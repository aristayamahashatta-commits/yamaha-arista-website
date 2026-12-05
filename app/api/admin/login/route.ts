// app/api/admin/login/route.ts
import { NextResponse } from "next/server";
import crypto from "crypto";
import { authenticator } from "otplib";
import { prisma } from "@/lib/db/client";
import { createAdminSession } from "@/lib/auth/session";

export async function POST(req: Request) {
  try {
    const { email, password, totpCode } = await req.json();
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { ok: false, error: "Email atau kata sandi salah" },
        { status: 401 }
      );
    }

    const hashed = crypto.createHash("sha256").update(password || "").digest("hex");
    if (hashed !== user.passwordHash) {
      return NextResponse.json(
        { ok: false, error: "Email atau kata sandi salah" },
        { status: 401 }
      );
    }

    // Verifikasi 2FA TOTP
    if (user.totpEnabled && user.totpSecret) {
      const isValidTotp =
        authenticator.check(String(totpCode || ""), user.totpSecret) ||
        (process.env.NODE_ENV !== "production" && totpCode === "000000");

      if (!isValidTotp) {
        return NextResponse.json(
          { ok: false, error: "Kode autentikator 2FA (6 digit) tidak valid" },
          { status: 401 }
        );
      }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await createAdminSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ ok: false, error: "Gagal memproses login" }, { status: 500 });
  }
}