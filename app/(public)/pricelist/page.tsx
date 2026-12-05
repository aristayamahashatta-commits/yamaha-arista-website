// app/(public)/pricelist/page.tsx
import type { Metadata } from "next";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { PricelistTableClient } from "@/components/catalog/pricelist-table-client";
import { formatDateID } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Daftar Harga OTR Motor Yamaha Bandung 2026 Terbaru",
  description:
    "Tabel resmi harga OTR motor Yamaha wilayah Bandung & Cimahi. Data konsisten langsung dari database dealer, lengkap dengan estimasi cicilan terendah.",
};

export default async function PricelistPage() {
  const models = await getCatalogWithActivePrices();
  const latestUpdate = models[0]?.latestPriceUpdate ?? new Date().toISOString();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-gray-200 pb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Daftar Harga Resmi · Wilayah Bandung & Cimahi
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
          Pricelist OTR Motor Yamaha 2026
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-600 leading-relaxed">
          Seluruh harga On-The-Road (OTR) sudah termasuk PPN, biaya STNK, dan BPKB.
          Pembaruan data terakhir: <strong className="text-navy-950">{formatDateID(latestUpdate)}</strong>.
        </p>
      </div>

      <PricelistTableClient models={models} />
    </div>
  );
}