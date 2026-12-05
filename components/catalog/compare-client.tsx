
"use client";

import { useState } from "react";
import Link from "next/link";
import { formatIDR } from "@/lib/utils";
import type { CatalogModelDTO } from "@/lib/pricing/queries";
import { Calculator } from "lucide-react";

export function CompareClient({ models }: { models: CatalogModelDTO[] }) {
  const allVariants = models.flatMap((m) =>
    m.variants.map((v) => ({
      ...v,
      modelName: m.name,
      categoryName: m.categoryName,
    }))
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([
    allVariants[0]?.id || "",
    allVariants[1]?.id || "",
    allVariants[2]?.id || "",
  ]);

  const updateSlot = (index: number, val: string) => {
    const next = [...selectedIds];
    next[index] = val;
    setSelectedIds(next);
  };

  const chosen = selectedIds
    .map((id) => allVariants.find((v) => v.id === id))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  // Estimasi Total Cost of Ownership (TCO) 3 tahun (12.000 km/tahun)
  const estimate3YearTco = (cc: number, otr: number) => {
    const fuelPerYear = cc >= 150 ? 3600000 : 2700000; // Pertamax ~45 km/l vs 55 km/l
    const servicePerYear = cc >= 150 ? 1100000 : 850000; // Oli + servis berkala
    const pkbPerYear = Math.round(otr * 0.0175); // Pajak tahunan ~1.75% NJKB
    return (fuelPerYear + servicePerYear + pkbPerYear) * 3;
  };

  return (
    <div className="space-y-6">
      {/* 3 Slot Selector */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((slot) => (
          <div key={slot} className="rounded-xl border border-gray-200 bg-white p-4">
            <label className="block text-xs font-bold text-gray-600 mb-1.5">
              Unit Pembanding #{slot + 1}
            </label>
            <select
              value={selectedIds[slot] || ""}
              onChange={(e) => updateSlot(slot, e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-ice-50 px-3 text-xs font-bold text-navy-950"
            >
              <option value="">— Kosongkan Slot —</option>
              {allVariants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.modelName} — {v.name}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {/* Tabel Perbandingan Side-by-Side */}
      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-navy-950 text-white">
              <th className="py-4 px-4 w-48 text-xs uppercase tracking-wider text-gray-400">
                Parameter
              </th>
              {chosen.map((v) => (
                <th key={v.id} className="py-4 px-4 min-w-[220px]">
                  <span className="block text-[11px] text-cyan-400">{v.categoryName}</span>
                  <span className="text-base font-extrabold">
                    {v.modelName} {v.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 tabular-nums">
            <tr>
              <td className="py-3.5 px-4 font-semibold text-gray-600">Harga OTR Bandung</td>
              {chosen.map((v) => (
                <td key={v.id} className="py-3.5 px-4 font-extrabold text-base text-navy-950">
                  {formatIDR(v.otrPrice)}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-semibold text-gray-600">Cicilan Mulai</td>
              {chosen.map((v) => (
                <td key={v.id} className="py-3.5 px-4 font-bold text-blue-600">
                  {v.minMonthlyInstallment
                    ? `${formatIDR(v.minMonthlyInstallment)}/bln (${v.minTenor}x)`
                    : "—"}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-semibold text-gray-600">Kapasitas Mesin</td>
              {chosen.map((v) => (
                <td key={v.id} className="py-3.5 px-4 font-medium">{v.engineCc} cc</td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-semibold text-gray-600">Tenaga / Torsi</td>
              {chosen.map((v) => (
                <td key={v.id} className="py-3.5 px-4 font-medium">
                  {v.powerKw} kW / {v.torqueNm} Nm
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3.5 px-4 font-semibold text-gray-600">Berat Isi / Jok</td>
              {chosen.map((v) => (
                <td key={v.id} className="py-3.5 px-4 font-medium">
                  {v.weightKg} kg / {v.seatHeightMm} mm
                </td>
              ))}
            </tr>
            <tr className="bg-ice-50">
              <td className="py-3.5 px-4 font-bold text-navy-950">
                Estimasi Biaya Operasional 3 Thn (BBM + Servis + Pajak)
              </td>
              {chosen.map((v) => (
                <td key={v.id} className="py-3.5 px-4 font-bold text-navy-950">
                  ± {formatIDR(estimate3YearTco(v.engineCc, v.otrPrice))}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-4 px-4"></td>
              {chosen.map((v) => (
                <td key={v.id} className="py-4 px-4">
                  <Link
                    href={`/simulator?variant=${v.id}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    <span>Simulasi Kredit</span>
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}