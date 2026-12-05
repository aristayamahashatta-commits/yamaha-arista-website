// app/(public)/simulator/[token]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db/client";
import { formatIDR, formatDateID } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/wa/deeplink";
import { MessageCircle, ArrowLeft, Printer } from "lucide-react";

export const metadata: Metadata = {
  title: "Rincian Simulasi Kredit Tersimpan",
  robots: { index: false, follow: false },
};

export default async function SavedSimulationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const sim = await prisma.simulation.findUnique({
    where: { publicToken: token.toUpperCase() },
    include: {
      variant: { include: { model: true } },
    },
  });

  if (!sim) notFound();

  const breakdown = (sim.breakdownJson as { label: string; amount: number }[]) || [];
  const waUrl = buildWhatsAppUrl({
    modelName: sim.variant.model.name,
    variantName: sim.variant.name,
    otrPrice: Number(sim.otrSnapshot),
    leasingName: sim.leasingName,
    programName: sim.programName,
    dpAmount: Number(sim.dpAmount),
    tenor: sim.tenor,
    monthlyAmount: Number(sim.monthlyAmount),
    simulationToken: sim.publicToken,
    intent: "simulasi",
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/simulator"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Hitung Simulasi Baru</span>
        </Link>
        <span className="rounded-full bg-navy-950 px-3 py-1 text-xs font-bold text-cyan-400">
          ID: {sim.publicToken}
        </span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="bg-navy-950 p-6 text-white">
          <span className="text-xs text-gray-400">
            Snapshot Simulasi Kredit · Dibuat {formatDateID(sim.createdAt)}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold">
            Yamaha {sim.variant.model.name} — {sim.variant.name}
          </h1>
          <p className="mt-1 text-xs text-cyan-400">
            {sim.leasingName} · {sim.programName}
          </p>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl bg-ice-50 p-4 border border-gray-200 tabular-nums">
            <div>
              <span className="text-xs text-gray-600 block">Harga OTR Snapshot</span>
              <span className="text-base font-bold text-navy-950">
                {formatIDR(sim.otrSnapshot)}
              </span>
            </div>
            <div>
              <span className="text-xs text-gray-600 block">Total Bayar Pertama (TDP)</span>
              <span className="text-base font-bold text-navy-950">
                {formatIDR(sim.tdpAmount)}
              </span>
            </div>
            <div>
              <span className="text-xs text-gray-600 block">Cicilan ({sim.tenor} Bln)</span>
              <span className="text-lg font-extrabold text-blue-600">
                {formatIDR(sim.monthlyAmount)}/bln
              </span>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <h2 className="font-bold text-navy-950">Rincian Komponen TDP</h2>
            {breakdown.map((b, i) => (
              <div key={i} className="flex justify-between border-b border-gray-100 py-2 tabular-nums">
                <span className="text-gray-600">{b.label}</span>
                <span className="font-semibold text-navy-950">{formatIDR(b.amount)}</span>
              </div>
            ))}
            <div className="flex justify-between pt-2 font-bold text-navy-950 tabular-nums">
              <span>Total Pembayaran Keseluruhan</span>
              <span>{formatIDR(sim.totalPayment)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Lanjutkan Pengajuan via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}