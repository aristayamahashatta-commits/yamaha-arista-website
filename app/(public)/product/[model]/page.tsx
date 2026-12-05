// app/(public)/product/[model]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { formatIDR } from "@/lib/utils";
import { ArrowRight, Calculator, Check } from "lucide-react";

export default async function ModelOverviewPage({
  params,
}: {
  params: Promise<{ model: string }>;
}) {
  const { model: modelSlug } = await params;
  const models = await getCatalogWithActivePrices();
  const model = models.find((m) => m.slug === modelSlug);

  if (!model) notFound();

  return (
    <div className="pb-16">
      {/* Dark Hero Stage */}
      <section className="bg-navy-950 text-white py-12 sm:py-16 border-b border-navy-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <nav aria-label="Breadcrumb" className="text-xs text-gray-400 flex items-center gap-2">
              <Link href="/" className="hover:text-white">Beranda</Link>
              <span>/</span>
              <Link href="/models" className="hover:text-white">Katalog</Link>
              <span>/</span>
              <span className="text-cyan-400">{model.name}</span>
            </nav>

            <span className="inline-block rounded-full bg-blue-600/20 border border-blue-400/30 px-3 py-1 text-xs font-semibold text-cyan-400">
              {model.categoryName} · {model.variants.length} Varian Resmi
            </span>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Yamaha {model.name}
            </h1>
            <p className="text-base text-gray-200 leading-relaxed max-w-xl">
              {model.description}
            </p>

            <div className="grid grid-cols-2 gap-4 rounded-xl bg-navy-900 p-4 border border-navy-800 max-w-md">
              <div>
                <span className="text-xs text-gray-400 block">Harga OTR Mulai</span>
                <span className="text-xl font-extrabold text-white tabular-nums">
                  {formatIDR(model.startingOtrPrice)}
                </span>
              </div>
              <div className="border-l border-navy-800 pl-4">
                <span className="text-xs text-gray-400 block">Cicilan Mulai</span>
                <span className="text-xl font-extrabold text-cyan-400 tabular-nums">
                  {model.startingMonthlyInstallment
                    ? formatIDR(model.startingMonthlyInstallment)
                    : "—"}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-navy-800 bg-navy-900">
              <img
                src={model.heroImageUrl}
                alt={`Yamaha ${model.name}`}
                // PERUBAHAN DI SINI: object-cover menjadi object-contain dan tambah p-12
                className="h-full w-full object-contain p-12"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Varian */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-navy-950">
          Pilih Varian Yamaha {model.name}
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Klik varian untuk melihat pilihan warna lengkap, spesifikasi teknis, dan tabel program kredit resmi.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {model.variants.map((variant) => (
            <div
              key={variant.id}
              className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 hover:border-blue-500 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold text-blue-600">
                      Model Year {variant.year}
                    </span>
                    <h3 className="text-xl font-bold text-navy-950">
                      {model.name} — {variant.name}
                    </h3>
                  </div>
                  <div className="text-right tabular-nums">
                    <span className="text-xs text-gray-600 block">OTR Bandung</span>
                    <span className="text-lg font-extrabold text-navy-950">
                      {formatIDR(variant.otrPrice)}
                    </span>
                  </div>
                </div>

                <ul className="mt-4 grid grid-cols-2 gap-2 text-xs text-gray-600 border-y border-gray-100 py-3">
                  <li className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-success" />
                    <span>Mesin {variant.engineCc} cc</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-success" />
                    <span>{variant.transmission}</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-success" />
                    <span>Berat Isi {variant.weightKg} kg</span>
                  </li>
                  <li className="flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5 text-success" />
                    <span>{variant.programs.length} Program Kredit Aktif</span>
                  </li>
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/product/${model.slug}/${variant.slug}`}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-ice-50 px-4 text-xs font-semibold text-navy-950 hover:bg-gray-200"
                >
                  <span>Detail Varian & Warna</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/simulator?variant=${variant.id}`}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Simulasi Kredit</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}