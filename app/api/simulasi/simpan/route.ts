// app/api/simulasi/simpan/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { prisma } from "@/lib/db/client";
import {
  calculateOfficialProgram,
  calculateCustomCredit,
} from "@/lib/credit/engine";

const saveSchema = z.object({
  mode: z.enum(["program", "custom"]),
  variantId: z.string().min(1),
  programId: z.string().optional(),
  dpAmount: z.number().nonnegative().optional(),
  tenor: z.number().int().min(6).max(60).optional(),
  leasingName: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = saveSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: "Input simulasi tidak valid", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { mode, variantId, programId, dpAmount, tenor, leasingName } = parsed.data;
    const now = new Date();

    const variant = await prisma.variant.findUnique({
      where: { id: variantId },
      include: {
        priceLists: {
          where: { status: "published", effectiveFrom: { lte: now } },
          orderBy: { effectiveFrom: "desc" },
          take: 1,
        },
      },
    });

    if (!variant || variant.priceLists.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Varian atau harga OTR tidak ditemukan" },
        { status: 404 }
      );
    }

    const otr = Number(variant.priceLists[0].otrPrice);
    let calcResult;
    let resolvedLeasingName = leasingName || "BAF";
    let resolvedProgramName = "Simulasi Kustom";

    if (mode === "program" && programId) {
      const prog = await prisma.creditProgram.findUnique({
        where: { id: programId },
        include: { leasing: true },
      });
      if (!prog) {
        return NextResponse.json(
          { ok: false, error: "Program kredit tidak ditemukan" },
          { status: 404 }
        );
      }
      resolvedLeasingName = prog.leasing.shortName;
      resolvedProgramName = prog.name;

      calcResult = calculateOfficialProgram({
        otr,
        dpAmount: Number(prog.dpAmount),
        discountAmount: Number(prog.discountAmount),
        monthlyAmount: Number(prog.monthlyAmount),
        tenor: prog.tenor,
        adminFee: Number(prog.adminFee),
        insuranceAmount: Number(prog.insuranceAmount),
        isAddm: prog.isAddm,
      });
    } else {
      const safeDp = dpAmount ?? Math.round(otr * 0.15);
      const safeTenor = tenor ?? 35;
      calcResult = calculateCustomCredit({
        otr,
        dpAmount: safeDp,
        tenor: safeTenor,
        flatRateMonthlyPct: 1.95,
        adminFee: 500000,
        insurancePct: 1.5,
        isAddm: true,
      });
    }

    const publicToken = `SIM-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // Berlaku 90 hari

    const saved = await prisma.simulation.create({
      data: {
        publicToken,
        variantId: variant.id,
        programId: mode === "program" ? programId : null,
        mode: calcResult.mode,
        leasingName: resolvedLeasingName,
        programName: resolvedProgramName,
        otrSnapshot: BigInt(otr),
        dpAmount: BigInt(calcResult.dpNet),
        tdpAmount: BigInt(calcResult.tdp),
        monthlyAmount: BigInt(calcResult.monthly),
        tenor: calcResult.tenor,
        totalPayment: BigInt(calcResult.totalPayment),
        effectiveApr: calcResult.effectiveAprPct,
        breakdownJson: calcResult.breakdown as unknown as object,
        expiresAt,
      },
    });

    return NextResponse.json({
      ok: true,
      token: saved.publicToken,
      url: `/simulator/${saved.publicToken}`,
      result: calcResult,
    });
  } catch (err) {
    console.error("Error simpan simulasi:", err);
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan simulasi" },
      { status: 500 }
    );
  }
}