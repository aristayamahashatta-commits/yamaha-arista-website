// lib/credit/engine.ts
export interface BreakdownItem {
  label: string;
  amount: number;
  note?: string;
}

export interface SimulationResult {
  mode: "program" | "custom";
  otr: number;
  dpMurni: number;
  discountAmount: number;
  dpNet: number;
  principal: number;
  tenor: number;
  monthly: number;
  lastMonthly: number;
  adminFee: number;
  insuranceAmount: number;
  tdp: number;
  totalPayment: number;
  interestTotal: number;
  totalToOtrRatio: number;
  effectiveAprPct: number; // IRR tahunan dalam persen (mis. 42.5)
  isAddm: boolean;
  breakdown: BreakdownItem[];
}

export interface OfficialProgramInput {
  otr: number;
  dpAmount: number;
  discountAmount: number;
  monthlyAmount: number;
  tenor: number;
  adminFee: number;
  insuranceAmount: number;
  isAddm: boolean;
}

export interface CustomSimulationInput {
  otr: number;
  dpAmount: number;
  tenor: number;
  flatRateMonthlyPct: number; // misal 1.95 (%)
  adminFee: number;
  insurancePct: number; // misal 1.5 (%)
  isAddm: boolean;
}

/**
 * Menghitung IRR bulanan menggunakan metode Newton-Raphson lalu mengonversi ke APR efektif tahunan.
 * Arus kas: +Principal pada t=0, -Monthly pada t=1..tenor.
 */
export function calculateEffectiveAprPct(
  principal: number,
  monthly: number,
  tenor: number
): number {
  if (principal <= 0 || monthly <= 0 || tenor <= 0) return 0;
  if (monthly * tenor <= principal) return 0;

  let rate = 0.02; // Tebakan awal 2% per bulan
  for (let iter = 0; iter < 30; iter++) {
    let npv = -principal;
    let dNpv = 0;
    for (let t = 1; t <= tenor; t++) {
      const denom = Math.pow(1 + rate, t);
      npv += monthly / denom;
      dNpv -= (t * monthly) / (denom * (1 + rate));
    }
    if (Math.abs(npv) < 1e-7) break;
    if (Math.abs(dNpv) < 1e-12) break;
    rate = rate - npv / dNpv;
    if (rate <= -0.99) rate = 0.001;
  }

  const apr = (Math.pow(1 + rate, 12) - 1) * 100;
  return Number(Math.max(0, apr).toFixed(2));
}

/**
 * Mode A: Program Resmi Leasing (Program-First)
 */
export function calculateOfficialProgram(
  input: OfficialProgramInput
): SimulationResult {
  const dpNet = Math.max(0, input.dpAmount - input.discountAmount);
  const principal = Math.max(0, input.otr - input.dpAmount);
  const totalInstallments = input.monthlyAmount * input.tenor;
  const interestTotal = Math.max(0, totalInstallments - principal);

  const firstInstallmentInTdp = input.isAddm ? input.monthlyAmount : 0;
  const tdp = dpNet + input.adminFee + input.insuranceAmount + firstInstallmentInTdp;
  const totalPayment = dpNet + input.adminFee + input.insuranceAmount + totalInstallments;
  const totalToOtrRatio = Number((totalPayment / input.otr).toFixed(2));
  const effectiveAprPct = calculateEffectiveAprPct(
    principal,
    input.monthlyAmount,
    input.tenor
  );

  const breakdown: BreakdownItem[] = [
    { label: "DP Murni", amount: input.dpAmount },
  ];
  if (input.discountAmount > 0) {
    breakdown.push({
      label: "Potongan Promo DP",
      amount: -input.discountAmount,
      note: "Subsidi program leasing",
    });
  }
  if (input.adminFee > 0) {
    breakdown.push({ label: "Biaya Administrasi", amount: input.adminFee });
  }
  if (input.insuranceAmount > 0) {
    breakdown.push({ label: "Asuransi Kendaraan", amount: input.insuranceAmount });
  }
  if (input.isAddm) {
    breakdown.push({
      label: "Angsuran Pertama (ADDM)",
      amount: input.monthlyAmount,
      note: `Sisa angsuran tinggal ${input.tenor - 1}x`,
    });
  }

  return {
    mode: "program",
    otr: input.otr,
    dpMurni: input.dpAmount,
    discountAmount: input.discountAmount,
    dpNet,
    principal,
    tenor: input.tenor,
    monthly: input.monthlyAmount,
    lastMonthly: input.monthlyAmount,
    adminFee: input.adminFee,
    insuranceAmount: input.insuranceAmount,
    tdp,
    totalPayment,
    interestTotal,
    totalToOtrRatio,
    effectiveAprPct,
    isAddm: input.isAddm,
    breakdown,
  };
}

/**
 * Mode B: Simulasi Bebas (Rumus Bunga Flat + Pembulatan Ribuan ke Atas)
 */
export function calculateCustomCredit(
  input: CustomSimulationInput
): SimulationResult {
  const safeDp = Math.min(Math.max(0, input.dpAmount), input.otr - 1000000);
  const principal = Math.max(0, input.otr - safeDp);
  const interestExact = Math.round(
    principal * (input.flatRateMonthlyPct / 100) * input.tenor
  );
  const totalLoanExact = principal + interestExact;

  // Pembulatan ke atas ke ribuan terdekat
  let monthly = Math.ceil(totalLoanExact / input.tenor / 1000) * 1000;
  let lastMonthly = totalLoanExact - monthly * (input.tenor - 1);

  if (lastMonthly <= 0 && monthly > 1000) {
    monthly -= 1000;
    lastMonthly = totalLoanExact - monthly * (input.tenor - 1);
  }

  const insuranceAmount = Math.round((input.otr * input.insurancePct) / 100);
  const firstInstallmentInTdp = input.isAddm ? monthly : 0;
  const tdp = safeDp + input.adminFee + insuranceAmount + firstInstallmentInTdp;
  const totalPayment = safeDp + input.adminFee + insuranceAmount + totalLoanExact;
  const totalToOtrRatio = Number((totalPayment / input.otr).toFixed(2));
  const effectiveAprPct = calculateEffectiveAprPct(principal, monthly, input.tenor);

  const breakdown: BreakdownItem[] = [
    { label: "DP Murni", amount: safeDp },
    { label: "Biaya Administrasi", amount: input.adminFee },
    {
      label: `Asuransi TLO (${input.insurancePct}%)`,
      amount: insuranceAmount,
    },
  ];
  if (input.isAddm) {
    breakdown.push({
      label: "Angsuran Pertama (ADDM)",
      amount: monthly,
    });
  }

  return {
    mode: "custom",
    otr: input.otr,
    dpMurni: safeDp,
    discountAmount: 0,
    dpNet: safeDp,
    principal,
    tenor: input.tenor,
    monthly,
    lastMonthly,
    adminFee: input.adminFee,
    insuranceAmount,
    tdp,
    totalPayment,
    interestTotal: interestExact,
    totalToOtrRatio,
    effectiveAprPct,
    isAddm: input.isAddm,
    breakdown,
  };
}