// app/api/lead/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/db/client";

const leadSchema = z.object({
  type: z.enum(["purchase", "test_drive", "trade_in", "service"]).default("purchase"),
  name: z.string().min(2, "Nama minimal 2 karakter").max(100),
  phone: z.string().min(9, "Nomor WhatsApp tidak valid").max(20),
  city: z.string().default("Bandung"),
  variantId: z.string().optional(),
  simulationId: z.string().optional(),
  notes: z.string().max(1000).optional(),
  metadataJson: z.record(z.any()).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Data formulir belum lengkap", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const code = `LD-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(
      2,
      "0"
    )}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

    const lead = await prisma.lead.create({
      data: {
        code,
        type: parsed.data.type,
        name: parsed.data.name,
        phone: parsed.data.phone,
        city: parsed.data.city,
        variantId: parsed.data.variantId || null,
        simulationId: parsed.data.simulationId || null,
        source: `web_${parsed.data.type}`,
        status: "new",
        notes: parsed.data.notes,
        metadataJson: parsed.data.metadataJson ?? {},
      },
    });

    return NextResponse.json({
      ok: true,
      leadCode: lead.code,
      message: "Permintaan berhasil dicatat. Tim sales kami segera menghubungi Anda.",
    });
  } catch (err) {
    console.error("Lead submit error:", err);
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan sistem saat menyimpan data" },
      { status: 500 }
    );
  }
}