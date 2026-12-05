// app/(public)/promo/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db/client";
import { formatDateID, formatIDR } from "@/lib/utils";
import { Tag, Calculator } from "lucide-react";

export const metadata: Metadata = {
  title: "Promo Kredit Motor Yamaha Bandung & Arsip Bulanan",
  description:
    "Daftar program promo resmi Yamaha Bandung bulan ini: potongan tenor, hemat DP BAF, Oto, dan Summit  Finance.",
};

export default async function PromoPage() {
  const promos = await prisma.promo.findMany({
    where: { status: "published" },
    include: {
      creditPrograms: {
        where: { status: "published" },
        include: {
          leasing: true,
          variant: { include: { model: true } },
        },
        take: 6,
      },
    },
    orderBy: { periodStart: "desc" },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Penawaran Resmi Leasing Mitra
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-950">
          Promo Motor Yamaha &amp; Arsip Bulanan
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Seluruh program promo langsung terhubung ke mesin simulator kredit tanpa biaya tersembunyi.
        </p>
      </div>

      {promos.map((promo) => (
        <section
          key={promo.id}
          className="rounded-2xl border border-gray-200 bg-white overflow-hidden"
        >
          <div className="bg-navy-950 p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-xs font-semibold">
                <Tag className="h-3.5 w-3.5" />
                {promo.monthLabel}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold">{promo.title}</h2>
              <p className="mt-1 text-sm text-gray-300">{promo.subtitle}</p>
            </div>
            <div className="text-xs text-gray-400">
              Periode: {formatDateID(promo.periodStart)} – {formatDateID(promo.periodEnd)}
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-sm text-gray-600 leading-relaxed">{promo.description}</p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {promo.creditPrograms.map((cp) => (
                <div
                  key={cp.id}
                  className="rounded-xl border border-gray-200 bg-ice-50 p-4 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase text-blue-600">
                      {cp.leasing.shortName} · {cp.name}
                    </span>
                    <h3 className="mt-1 font-bold text-navy-950">
                      Yamaha {cp.variant.model.name} {cp.variant.name}
                    </h3>
                    <div className="mt-3 flex justify-between text-xs tabular-nums">
                      <span className="text-gray-600">
                        DP Bayar: <strong>{formatIDR(Number(cp.dpAmount) - Number(cp.discountAmount))}</strong>
                      </span>
                      <span className="font-bold text-blue-600">
                        {formatIDR(cp.monthlyAmount)}/bln ({cp.tenor}x)
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/simulator?variant=${cp.variantId}&program=${cp.id}`}
                    className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    <span>Hitung di Simulator</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}