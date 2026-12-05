// app/(public)/compare/page.tsx
import type { Metadata } from "next";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { CompareClient } from "@/components/catalog/compare-client";

export const metadata: Metadata = {
  title: "Bandingkan Motor Yamaha — Harga OTR, Cicilan & Biaya Kepemilikan (TCO)",
  description:
    "Bandingkan hingga 3 varian motor Yamaha secara berdampingan: harga OTR, cicilan terendah, spesifikasi mesin, dan estimasi biaya kepemilikan 3 tahun.",
};

export default async function ComparePage() {
  const models = await getCatalogWithActivePrices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Alat Keputusan Pembelian
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950">
          Bandingkan Hingga 3 Model Yamaha
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Evaluasi selisih harga OTR, angsuran bulanan, hingga estimasi biaya BBM, servis berkala, dan pajak 3 tahun.
        </p>
      </div>

      <CompareClient models={models} />
    </div>
  );
}