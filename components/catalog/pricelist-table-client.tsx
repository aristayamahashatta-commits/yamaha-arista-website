
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Calculator, ArrowUpDown, CheckCircle2 } from "lucide-react";
import { formatIDR, formatDateID } from "@/lib/utils";
import type { CatalogModelDTO } from "@/lib/pricing/queries";

export function PricelistTableClient({ models }: { models: CatalogModelDTO[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    models.forEach((m) => map.set(m.categorySlug, m.categoryName));
    return Array.from(map.entries());
  }, [models]);

  // Flatten varian untuk tabel harga
  const rows = useMemo(() => {
    const list = models.flatMap((m) =>
      m.variants.map((v) => ({
        modelSlug: m.slug,
        modelName: m.name,
        categorySlug: m.categorySlug,
        categoryName: m.categoryName,
        variantId: v.id,
        variantSlug: v.slug,
        variantName: v.name,
        engineCc: v.engineCc,
        otrPrice: v.otrPrice,
        minMonthly: v.minMonthlyInstallment,
        minTenor: v.minTenor,
        updatedAt: v.priceUpdatedAt,
      }))
    );

    return list
      .filter((row) => {
        const matchCat =
          selectedCategory === "all" || row.categorySlug === selectedCategory;
        const q = query.trim().toLowerCase();
        const matchQuery =
          !q ||
          row.modelName.toLowerCase().includes(q) ||
          row.variantName.toLowerCase().includes(q);
        return matchCat && matchQuery;
      })
      .sort((a, b) =>
        sortAsc ? a.otrPrice - b.otrPrice : b.otrPrice - a.otrPrice
      );
  }, [models, query, selectedCategory, sortAsc]);

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
              selectedCategory === "all"
                ? "bg-blue-600 text-white"
                : "bg-ice-50 text-navy-900 hover:bg-gray-200"
            }`}
          >
            Semua Kategori
          </button>
          {categories.map(([slug, name]) => (
            <button
              key={slug}
              type="button"
              onClick={() => setSelectedCategory(slug)}
              className={`h-9 rounded-full px-4 text-xs font-semibold transition-colors ${
                selectedCategory === slug
                  ? "bg-blue-600 text-white"
                  : "bg-ice-50 text-navy-900 hover:bg-gray-200"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari NMAX, Filano, Fazzio..."
              aria-label="Cari model atau varian motor"
              className="h-10 w-full rounded-lg border border-gray-200 bg-ice-50 pl-9 pr-3 text-sm text-navy-950 placeholder:text-gray-400"
            />
          </div>
          <button
            type="button"
            onClick={() => setSortAsc(!sortAsc)}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-navy-950 hover:bg-ice-50"
            title="Urutkan Harga OTR"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-blue-600" />
            <span>{sortAsc ? "Termurah" : "Tertinggi"}</span>
          </button>
        </div>
      </div>

      {/* Semantic HTML Table - Server-rendered di awal */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-navy-950 text-xs font-semibold uppercase tracking-wider text-gray-200">
              <th scope="col" className="py-3.5 px-4">Model & Varian</th>
              <th scope="col" className="py-3.5 px-4 hidden md:table-cell">Kategori</th>
              <th scope="col" className="py-3.5 px-4 text-right">Harga OTR Bandung</th>
              <th scope="col" className="py-3.5 px-4 text-right hidden sm:table-cell">Cicilan Mulai</th>
              <th scope="col" className="py-3.5 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {rows.map((row) => (
              <tr key={row.variantId} className="hover:bg-ice-50/80 transition-colors">
                <td className="py-4 px-4">
                  <Link
                    href={`/product/${row.modelSlug}/${row.variantSlug}`}
                    className="font-bold text-navy-950 hover:text-blue-600 block"
                  >
                    Yamaha {row.modelName} — {row.variantName}
                  </Link>
                  <span className="text-xs text-gray-600">
                    {row.engineCc} cc · Update {formatDateID(row.updatedAt)}
                  </span>
                </td>
                <td className="py-4 px-4 hidden md:table-cell">
                  <span className="inline-flex rounded-full bg-ice-50 border border-gray-200 px-2.5 py-0.5 text-xs font-medium text-navy-900">
                    {row.categoryName}
                  </span>
                </td>
                <td className="py-4 px-4 text-right font-bold text-base text-navy-950 tabular-nums">
                  {formatIDR(row.otrPrice)}
                </td>
                <td className="py-4 px-4 text-right hidden sm:table-cell tabular-nums">
                  {row.minMonthly ? (
                    <div>
                      <span className="font-semibold text-blue-600">
                        {formatIDR(row.minMonthly)}
                      </span>
                      <span className="block text-[11px] text-gray-600">
                        /bln ({row.minTenor}x)
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">Hubungi Sales</span>
                  )}
                </td>
                <td className="py-4 px-4 text-right">
                  <Link
                    href={`/simulator?variant=${row.variantId}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    <span>Simulasi</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Trust Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 px-1">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-4 w-4 text-success" />
          <span>Single Source of Truth: Angka OTR identik di katalog, PDP, dan simulator.</span>
        </div>
        <span>Menampilkan {rows.length} varian resmi aktif</span>
      </div>
    </div>
  );
}