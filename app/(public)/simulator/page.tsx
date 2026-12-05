// app/(public)/simulator/page.tsx
import type { Metadata } from "next";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { CreditSimulator } from "@/components/simulator/credit-simulator";

export const metadata: Metadata = {
  title: "Simulator Kredit Motor Yamaha Resmi — Hitung DP & Cicilan Akurat",
  description:
    "Estimasi harga resmi leasing BAF, OTO, BCA, MUF, ADIRA, dan IMFI sesuai anggaran Anda.Hitung cicilan motor Yamaha berdasarkan program resmi leasing BAF, Adira, dan Summit. Transparansi TDP, biaya admin, asuransi, dan simpan tautan simulasi.",
};

export default async function SimulatorPage({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string; program?: string }>;
}) {
  const params = await searchParams;
  const models = await getCatalogWithActivePrices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Alat Keputusan Pembelian · Transparansi Biaya Penuh
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
          Simulator Kredit Motor Yamaha
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-600">
          estimasi anggaran resmi leasing BAF, OTO, BCA, MUF, ADIRA, dan IMFI atur uang muka sesuai anggaran Anda. Simpan hasilnya untuk dibagikan atau dikirim langsung ke WhatsApp sales.
        </p>
      </div>

      <CreditSimulator
        models={models}
        initialVariantId={params.variant}
        initialProgramId={params.program}
      />
    </div>
  );
}