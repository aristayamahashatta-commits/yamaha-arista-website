// app/(public)/product/[model]/[variant]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { formatIDR, formatDateID } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/wa/deeplink";
import { ColorSwitcher } from "@/components/product/color-switcher";
import { CreditProgramsTable } from "@/components/product/credit-programs-table";
import { Calculator, MessageCircle, CalendarCheck } from "lucide-react";

export default async function VariantDetailPage({
  params,
}: {
  params: Promise<{ model: string; variant: string }>;
}) {
  const { model: modelSlug, variant: variantSlug } = await params;
  const models = await getCatalogWithActivePrices();
  const model = models.find((m) => m.slug === modelSlug);
  const variant = model?.variants.find((v) => v.slug === variantSlug);

  if (!model || !variant) notFound();

  const waCashUrl = buildWhatsAppUrl({
    modelName: model.name,
    variantName: variant.name,
    otrPrice: variant.otrPrice,
    intent: "stok",
  });

  // Schema Product + Offer (Konsisten dengan tampilan UI)
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `Yamaha ${model.name} ${variant.name}`,
    brand: { "@type": "Brand", name: "Yamaha" },
    description: model.summary,
    image: variant.colors[0]?.imageUrl || model.heroImageUrl,
    offers: {
      "@type": "Offer",
      priceCurrency: "IDR",
      price: variant.otrPrice,
      availability: "https://schema.org/InStock",
      seller: {
        "@type": "AutoDealer",
        name: "Yamaha Arista Soekarno Hatta Bandung",
      },
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-gray-600 flex flex-wrap items-center gap-2">
        <Link href="/" className="hover:text-blue-600">Beranda</Link>
        <span>/</span>
        <Link href="/models" className="hover:text-blue-600">Katalog</Link>
        <span>/</span>
        <Link href={`/product/${model.slug}`} className="hover:text-blue-600">{model.name}</Link>
        <span>/</span>
        <span className="font-semibold text-navy-950">{variant.name}</span>
      </nav>

      {/* Top Grid: Color Stage (Kiri) + Decision Panel (Kanan) */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ColorSwitcher
            colors={variant.colors}
            modelName={model.name}
            variantName={variant.name}
            galleryHref={`/product/${model.slug}/${variant.slug}/warna`}
          />
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-ice-50 border border-gray-200 px-3 py-1 text-xs font-semibold text-navy-900">
                {model.categoryName} · {variant.year}
              </span>
              <span className="text-xs text-gray-600">
                Update: {formatDateID(variant.priceUpdatedAt)}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-950 sm:text-3xl">
              Yamaha {model.name} {variant.name}
            </h1>

            {/* Variant Switcher Chips */}
            {model.variants.length > 1 && (
              <div className="mt-4">
                <span className="block text-xs font-medium text-gray-600 mb-2">
                  Pilih Varian Lain:
                </span>
                <div className="flex flex-wrap gap-2">
                  {model.variants.map((v) => (
                    <Link
                      key={v.id}
                      href={`/product/${model.slug}/${v.slug}`}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                        v.id === variant.id
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-gray-200 bg-ice-50 text-navy-950 hover:border-blue-500"
                      }`}
                    >
                      {v.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Numbers are the interface */}
            <div className="mt-6 rounded-xl bg-navy-950 p-5 text-white">
              <div className="flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-wider text-gray-400">
                  Harga OTR Bandung
                </span>
                <span className="text-xs text-success font-medium">Ready / Indent Resmi</span>
              </div>
              <p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums">
                {formatIDR(variant.otrPrice)}
              </p>

              {variant.minMonthlyInstallment && (
                <div className="mt-4 border-t border-navy-800 pt-3 flex items-center justify-between">
                  <span className="text-xs text-gray-400">Estimasi Cicilan Mulai</span>
                  <span className="text-base font-bold text-cyan-400 tabular-nums">
                    {formatIDR(variant.minMonthlyInstallment)}/bln ({variant.minTenor}x)
                  </span>
                </div>
              )}
            </div>

            {/* Key Specs Ringkas */}
            <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-ice-50 p-2.5 border border-gray-100">
                <dt className="text-[11px] text-gray-600">Mesin</dt>
                <dd className="mt-0.5 text-sm font-bold text-navy-950 tabular-nums">
                  {variant.engineCc} cc
                </dd>
              </div>
              <div className="rounded-lg bg-ice-50 p-2.5 border border-gray-100">
                <dt className="text-[11px] text-gray-600">Daya Maks</dt>
                <dd className="mt-0.5 text-sm font-bold text-navy-950 tabular-nums">
                  {variant.powerKw} kW
                </dd>
              </div>
              <div className="rounded-lg bg-ice-50 p-2.5 border border-gray-100">
                <dt className="text-[11px] text-gray-600">Berat Isi</dt>
                <dd className="mt-0.5 text-sm font-bold text-navy-950 tabular-nums">
                  {variant.weightKg} kg
                </dd>
              </div>
            </dl>
          </div>

          {/* Primary Decision Actions */}
          <div className="mt-6 space-y-2.5">
            <Link
              href={`/simulator?variant=${variant.id}`}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
            >
              <Calculator className="h-4 w-4" />
              <span>Hitung Simulasi Kredit Varian Ini</span>
            </Link>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={waCashUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-navy-950 hover:bg-ice-50"
              >
                <MessageCircle className="h-4 w-4 text-success" />
                <span>Cek Stok via WA</span>
              </a>
              <Link
                href={`/lokasi?testdrive=${variant.id}`}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-navy-950 hover:bg-ice-50"
              >
                <CalendarCheck className="h-4 w-4 text-blue-600" />
                <span>Booking Test Drive</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Section Program Kredit HTML Semantik */}
      <section aria-labelledby="heading-program-kredit" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="heading-program-kredit" className="text-xl font-bold text-navy-950">
              Tabel Program Kredit Resmi ({model.name} {variant.name})
            </h2>
            <p className="text-sm text-gray-600">
  Perbandingan resmi BAF, OTO, dan Summit berdasarkan brosur aktif bulan ini.
</p>
          </div>
          <Link
            href={`/product/${model.slug}/${variant.slug}/promo`}
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Buka Halaman Khusus Promo Varian →
          </Link>
        </div>

        <CreditProgramsTable modelName={model.name} variant={variant} />
      </section>

      {/* Section Spesifikasi Teknis */}
      <section aria-labelledby="heading-spesifikasi" className="space-y-4">
        <h2 id="heading-spesifikasi" className="text-xl font-bold text-navy-950">
          Spesifikasi Teknis Lengkap
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {Object.entries(variant.specsJson).map(([groupName, items]) => (
            <div
              key={groupName}
              className="rounded-xl border border-gray-200 bg-white overflow-hidden"
            >
              <div className="bg-ice-50 px-4 py-3 border-b border-gray-200 font-bold text-sm text-navy-950">
                {groupName}
              </div>
              <dl className="divide-y divide-gray-100 text-sm">
                {Object.entries(items).map(([label, val]) => (
                  <div key={label} className="flex justify-between gap-4 px-4 py-3">
                    <dt className="text-gray-600">{label}</dt>
                    <dd className="font-semibold text-navy-950 text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}