
import { describe, it, expect } from "vitest";
import {
  calculateOfficialProgram,
  calculateCustomCredit,
  calculateEffectiveAprPct,
} from "../../lib/credit/engine";
import { buildWhatsAppUrl } from "../../lib/wa/deeplink";

describe("Mesin Simulasi Kredit Dealer Yamaha", () => {
  it("menghitung Program Resmi Leasing (ADDM + Potongan DP) secara akurat", () => {
    const result = calculateOfficialProgram({
      otr: 33415000,
      dpAmount: 3400000,
      discountAmount: 400000,
      monthlyAmount: 1545000,
      tenor: 33,
      adminFee: 0,
      insuranceAmount: 0,
      isAddm: true,
    });

    expect(result.dpNet).toBe(3000000);
    expect(result.principal).toBe(30015000);
    // TDP = DP Net (3.000.000) + Angsuran pertama ADDM (1.545.000)
    expect(result.tdp).toBe(4545000);
    // Total = DP Net (3.000.000) + (1.545.000 * 33)
    expect(result.totalPayment).toBe(3000000 + 50985000);
    expect(result.effectiveAprPct).toBeGreaterThan(30);
  });

  it("menghitung Simulasi Bebas dengan pembulatan ribuan ke atas dan penyesuaian cicilan terakhir", () => {
    const result = calculateCustomCredit({
      otr: 30000000,
      dpAmount: 5000000,
      tenor: 35,
      flatRateMonthlyPct: 2.0,
      adminFee: 500000,
      insurancePct: 1.5,
      isAddm: true,
    });

    // Pokok 25jt + bunga 70% (17.5jt) = 42.5jt -> 42.5jt / 35 = 1.214.285 -> ceil 1.215.000
    expect(result.monthly).toBe(1215000);
    expect(result.lastMonthly).toBe(42500000 - 1215000 * 34);
    // TDP = 5.000.000 + 500.000 + 450.000 (1.5% OTR) + 1.215.000 (ADDM)
    expect(result.tdp).toBe(7165000);
  });

  it("menghitung IRR efektif tahunan positif untuk pinjaman berbunga", () => {
    const apr = calculateEffectiveAprPct(25000000, 1215000, 35);
    expect(apr).toBeGreaterThan(40);
    expect(apr).toBeLessThan(60);
  });

  it("menyusun deep link WhatsApp dengan konteks unit, cicilan, dan ID simulasi", () => {
    const url = buildWhatsAppUrl({
      modelName: "NMAX TURBO",
      variantName: "Neo Version",
      otrPrice: 33415000,
      leasingName: "BAF",
      programName: "BAF Potongan Tenor 2x",
      dpAmount: 3000000,
      tenor: 33,
      monthlyAmount: 1545000,
      simulationToken: "SIM-ABCD1234",
      intent: "simulasi",
    });

    const decoded = decodeURIComponent(url);
    expect(decoded).toContain("NMAX TURBO - Neo Version");
    expect(decoded).toContain("1.545.000");
    expect(decoded).toContain("SIM-ABCD1234");
  });
}); 