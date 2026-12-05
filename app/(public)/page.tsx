// app/(public)/page.tsx
import Link from "next/link";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { prisma } from "@/lib/db/client";
import { formatIDR, formatDateID } from "@/lib/utils";
import { LeadCaptureForm } from "@/components/forms/lead-capture-form";
import {
  Calculator,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { PromoSlider } from "@/components/home/promo-slider";

export default async function HomePage() {
  const [models, faqs] = await Promise.all([
    getCatalogWithActivePrices(),
    prisma.faq.findMany({ where: { scope: "global" }, orderBy: { sortOrder: "asc" } }),
  ]);

  const featuredModels = models.filter((m) => m.isFeatured).slice(0, 4);
  const variantOptions = models.flatMap((m) =>
    m.variants.map((v) => ({
      id: v.id,
      label: `Yamaha ${m.name} — ${v.name} (${formatIDR(v.otrPrice)})`,
    }))
  );

  // Structured Data AutoDealer & FAQPage
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "AutoDealer",
      name: "Yamaha Arista Soekarno Hatta Bandung",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Jl. Soekarno Hatta No. 717-719, Buah Batu",
        addressLocality: "Bandung",
        addressRegion: "Jawa Barat",
        postalCode: "40286",
        addressCountry: "ID",
      },
      openingHours: "Mo-Sa 08:30-17:00, Su 09:00-15:00",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    },
  ];

  return (
    <div>
      {/* 2. PANGGIL SLIDER DI PALING ATAS */}
      <PromoSlider />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO SECTION */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white border-b border-blue-700">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-800 border border-white/10 px-3.5 py-1.5 text-xs font-medium text-cyan-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Dealer Resmi Yamaha Bandung · Harga OTR Terverifikasi</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight leading-[1.05] sm:text-5xl lg:text-[54px]">
              Hitung Cicilan Yamaha Secara Utuh &amp; Transparan.
            </h1>

            {/* Teks dan Logo Leasing */}
            <div className="space-y-3">
              <p className="text-base text-gray-300 leading-relaxed max-w-xl">
                Program kredit resmi dari
              </p>
              
              {/* Baris Logo Leasing */}
                            {/* Baris Logo Leasing - DIPERBESAR */}
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2">
                <img src="/logo-baf.png" alt="BAF" className="h-12 w-auto object-contain bg-white rounded-lg px-3 py-1.5 shadow-sm" />
                <img src="/logo-oto.png" alt="OTO" className="h-12 w-auto object-contain bg-white rounded-lg px-3 py-1.5 shadow-sm" />
                <img src="/logo-bca.png" alt="BCA" className="h-12 w-auto object-contain bg-white rounded-lg px-3 py-1.5 shadow-sm" />
                <img src="/logo-imfi.png" alt="IMFI" className="h-12 w-auto object-contain bg-white rounded-lg px-3 py-1.5 shadow-sm" />
                <img src="/logo-muf.png" alt="MUF" className="h-12 w-auto object-contain bg-white rounded-lg px-3 py-1.5 shadow-sm" />
                <img src="/logo-adira.png" alt="Adira" className="h-12 w-auto object-contain bg-white rounded-lg px-3 py-1.5 shadow-sm" />
              </div>
              
              <p className="text-base text-gray-300 leading-relaxed max-w-xl pt-2">
                dalam hitungan detik. Tanpa biaya tersembunyi, simpan simulasi, dan terhubung langsung ke sales.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link
                href="/simulator"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-navy-950 hover:bg-gray-100 transition-colors shadow-sm"
              >
                <Calculator className="h-4 w-4" />
                <span>Mulai Simulasi Kredit</span>
              </Link>
              <Link
                href="/pricelist"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-navy-800 bg-navy-900 px-6 text-sm font-semibold text-white hover:bg-navy-800 transition-colors"
              >
                <span>Lihat Pricelist OTR</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Tiga Pilar Kepercayaan */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-navy-800 text-xs">
              <div>
                <span className="font-bold text-white block">100% Konsisten</span>
                <span className="text-gray-400">Satu sumber harga OTR</span>
              </div>
              <div>
                <span className="font-bold text-white block">Program Resmi</span>
                <span className="text-gray-400">BAF · OTO · MUF · ADIRA · IMFI · BCA</span>
              </div>
              <div>
                <span className="font-bold text-white block">SLA 15 Menit</span>
                <span className="text-gray-400">Respons cepat via WA</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-navy-800 bg-navy-900">
              <img
                src="https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202611200914554038H64319.png"
                alt="Yamaha NMAX Turbo Showroom Studio"
                // UBAH GAMBAR HERO MENJADI OBJECT-CONTAIN
                className="aspect-[16/10] w-full object-contain p-8"
              />
              <div className="p-4 sm:p-5 bg-navy-900/95 flex items-center justify-between border-t border-navy-800">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-cyan-400 font-semibold">
                    Unggulan MAXi Series
                  </span>
                  <p className="text-base font-bold text-white">Yamaha NMAX 2026</p>
                </div>
                <Link
                  href="/product/nmax"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20"
                >
                  <span>Eksplorasi</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KATALOG MODEL UNGGULAN */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Line-up Terpopuler Bandung
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-navy-950 sm:text-3xl">
              Pilihan Motor Yamaha Terbaru
            </h2>
          </div>
          <Link
            href="/models"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:underline"
          >
            <span>Lihat Semua Model</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredModels.map((model) => (
            <article
              key={model.id}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-gray-200 bg-white hover:border-blue-500 transition-all"
            >
              <div>
                <Link
                  href={`/product/${model.slug}`}
                  className="block aspect-[4/3] overflow-hidden bg-navy-900"
                >
                  {/* UBAH SEMUA GAMBAR KATALOG MENJADI OBJECT-CONTAIN DENGAN PADDING */}
                  <img
                    src={model.heroImageUrl}
                    alt={`Yamaha ${model.name}`}
                    loading="lazy"
                    className="h-full w-full object-contain p-6 transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="p-4">
                  <span className="text-[11px] font-semibold uppercase text-blue-600">
                    {model.categoryName}
                  </span>
                  <h3 className="mt-0.5 text-lg font-bold text-navy-950">
                    <Link href={`/product/${model.slug}`}>Yamaha {model.name}</Link>
                  </h3>

                  <div className="mt-4 space-y-1.5 border-t border-gray-100 pt-3 tabular-nums">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">OTR Mulai</span>
                      <span className="font-bold text-navy-950">
                        {formatIDR(model.startingOtrPrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-600">Cicilan Mulai</span>
                      <span className="font-extrabold text-blue-600">
                        {model.startingMonthlyInstallment
                          ? `${formatIDR(model.startingMonthlyInstallment)}/bln`
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0">
                <Link
                  href={`/simulator?variant=${model.variants[0]?.id}`}
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-ice-50 border border-gray-200 text-xs font-bold text-navy-950 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors"
                >
                  <Calculator className="h-3.5 w-3.5" />
                  <span>Simulasi Kredit</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* LEAD CAPTURE & FAQ SECTION */}
      <section className="border-t border-gray-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Pertanyaan Umum Pembelian & Kredit
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-navy-950">
                Informasi Transparan Sebelum Anda Menghubungi Sales
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.id}
                  className="group rounded-xl border border-gray-200 bg-ice-50 p-4"
                >
                  <summary className="cursor-pointer list-none font-bold text-sm text-navy-950 flex items-center justify-between gap-2">
                    <span>{faq.question}</span>
                    <span className="text-blue-600 font-mono text-base">+</span>
                  </summary>
                  <p className="mt-3 text-xs text-gray-600 leading-relaxed border-t border-gray-200 pt-3">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <LeadCaptureForm variants={variantOptions} />
          </div>
        </div>
      </section>

      {/* SHOWROOM SECTION */}
      <section className="bg-navy-950 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl border border-navy-800">
            <img
              src="/showroom.jpg" 
              alt="Showroom Yamaha Arista Soekarno Hatta Bandung"
              className="w-full h-auto object-cover"
              loading="lazy"
            />
            
            {/* Overlay teks diganti jadi lebih gelap dan solid di bagian bawah */}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-transparent flex items-end">
              <div className="p-6 sm:p-10 w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    {/* Teks diubah menjadi warna gelap/kontras (cyan-400 dan white) */}
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-md">
                      Kunjungi Showroom Kami
                    </h2>
                    <p className="mt-1 text-sm text-gray-200 font-medium drop-shadow">
                      Jl. Soekarno Hatta No. 717-719, Jatisari, Buah Batu, Kota Bandung
                    </p>
                  </div>
                  <Link
                    href="/lokasi"
                    className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-cyan-400 px-6 text-sm font-bold text-navy-950 hover:bg-cyan-300 transition-colors shadow-lg"
                  >
                    <MapPin className="h-4 w-4" />
                    <span>Lihat Peta Lokasi</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}