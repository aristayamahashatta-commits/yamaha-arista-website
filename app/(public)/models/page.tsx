// app/(public)/models/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { formatIDR } from "@/lib/utils";
import { ArrowRight, Calculator } from "lucide-react";

export const metadata: Metadata = {
  title: "Katalog Motor Yamaha 2026 — MAXi, Classy, Matic & Sport",
  description:
    "Jelajahi seluruh lini motor Yamaha terbaru beserta varian, pilihan warna, harga OTR Bandung, dan cicilan mulai.",
};

export default async function ModelsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const resolvedParams = await searchParams;
  const activeCategory = resolvedParams.kategori?.toLowerCase() || "all";
  const allModels = await getCatalogWithActivePrices();

  const filteredModels =
    activeCategory === "all"
      ? allModels
      : allModels.filter((m) => m.categorySlug === activeCategory);

  const tabs = [
    { slug: "all", label: "Semua Model" },
    { slug: "maxi", label: "MAXi Yamaha" },
    { slug: "classy", label: "Classy Yamaha" },
    { slug: "matic", label: "Matic" },
    { slug: "others", label: "Sport & Lainnya" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Showroom Digital Yamaha
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950 sm:text-4xl">
          Katalog Lini Produk Yamaha
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-600">
          Pilih kategori motor untuk membandingkan harga OTR, varian, dan simulasi kredit resmi leasing.
        </p>
      </div>

      {/* Category Filter Links (URL State, SEO-friendly & No-JS Friendly) */}
      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = activeCategory === tab.slug;
          return (
            <Link
              key={tab.slug}
              href={tab.slug === "all" ? "/models" : `/models?kategori=${tab.slug}`}
              className={`inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "border border-gray-200 bg-white text-navy-900 hover:bg-ice-50"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredModels.map((model) => {
          const defaultVariant = model.variants[0];
          return (
            <article
              key={model.id}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500 hover:shadow-floating"
            >
              <div>
                <Link
                  href={`/product/${model.slug}`}
                  // PERUBAHAN DI SINI: Tambahkan flex items-center justify-center
                  className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-navy-900"
                >
                  <img
                    src={model.heroImageUrl}
                    alt={`Yamaha ${model.name}`}
                    loading="lazy"
                    // PERUBAHAN DI SINI: object-contain dan padding (p-6)
                    className="h-full w-full object-contain p-6 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-navy-950/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                    {model.categoryName}
                  </span>
                </Link>

                <div className="p-5">
                  <Link href={`/product/${model.slug}`}>
                    <h2 className="text-xl font-bold text-navy-950 group-hover:text-blue-600">
                      Yamaha {model.name}
                    </h2>
                  </Link>
                  <p className="mt-1 line-clamp-2 text-xs text-gray-600 leading-relaxed">
                    {model.summary}
                  </p>

                  {/* Numbers are the interface */}
                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg bg-ice-50 p-3 border border-gray-100">
                    <div>
                      <span className="block text-[11px] font-medium text-gray-600">
                        OTR Mulai
                      </span>
                      <span className="mt-0.5 block text-base font-extrabold text-navy-950 tabular-nums">
                        {formatIDR(model.startingOtrPrice)}
                      </span>
                    </div>
                    <div className="border-l border-gray-200 pl-3">
                      <span className="block text-[11px] font-medium text-gray-600">
                        Cicilan Mulai
                      </span>
                      <span className="mt-0.5 block text-base font-extrabold text-blue-600 tabular-nums">
                        {model.startingMonthlyInstallment
                          ? `${formatIDR(model.startingMonthlyInstallment)}`
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-gray-100 p-4 bg-white">
                <Link
                  href={`/product/${model.slug}`}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-navy-950 hover:bg-ice-50"
                >
                  <span>{model.variants.length} Varian</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/simulator?variant=${defaultVariant?.id}`}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Simulasi</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}