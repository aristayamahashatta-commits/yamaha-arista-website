// components/simulator/credit-simulator.tsx
"use client";

import { useState, useMemo } from "react";
import { calculateCustomCredit } from "@/lib/credit/engine";
import { formatIDR } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/wa/deeplink";
import type { CatalogModelDTO } from "@/lib/pricing/queries";
import {
  Check,
  Share2,
  MessageCircle,
  Copy,
  ShieldAlert,
} from "lucide-react";

const TENOR_OPTIONS = [11, 17, 23, 29, 35];

export function CreditSimulator({
  models,
  initialVariantId,
}: {
  models: CatalogModelDTO[];
  initialVariantId?: string;
  initialProgramId?: string; // Dibiarkan agar tidak error saat dipanggil dari page.tsx
}) {
  const allVariants = useMemo(
    () =>
      models.flatMap((m) =>
        m.variants.map((v) => ({
          ...v,
          modelName: m.name,
          modelSlug: m.slug,
          categoryName: m.categoryName,
        }))
      ),
    [models]
  );

  const defaultVariant =
    allVariants.find((v) => v.id === initialVariantId) || allVariants[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant?.id || ""
  );
  const activeVariant =
    allVariants.find((v) => v.id === selectedVariantId) || allVariants[0];

  // State Simulasi Kustom
  const [customDp, setCustomDp] = useState<number>(() =>
    activeVariant ? Math.round(activeVariant.otrPrice * 0.15) : 3500000
  );
  const [customTenor, setCustomTenor] = useState<number>(35);
  const [customLeasing, setCustomLeasing] = useState<string>("BAF");

  // State Simpan & Share
  const [saving, setSaving] = useState(false);
  const [savedToken, setSavedToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleVariantChange = (newVarId: string) => {
    setSelectedVariantId(newVarId);
    setSavedToken(null);
    const nextVar = allVariants.find((v) => v.id === newVarId);
    if (nextVar) {
      setCustomDp(Math.round(nextVar.otrPrice * 0.15));
    }
  };

  // Hasil perhitungan utama
  const simulation = useMemo(() => {
    if (!activeVariant) return null;

    // Karena mode program dihapus, kita selalu menggunakan kalkulasi custom
    const rateByLeasing =
      customLeasing === "BAF" ? 1.85 : customLeasing === "OTO" ? 1.95 : 2.05;

    return calculateCustomCredit({
      otr: activeVariant.otrPrice,
      dpAmount: customDp,
      tenor: customTenor,
      flatRateMonthlyPct: rateByLeasing,
      adminFee: 500000,
      insurancePct: 1.5,
      isAddm: true,
    });
  }, [activeVariant, customDp, customTenor, customLeasing]);

  if (!activeVariant || !simulation) return null;

  const minDpAllowed = Math.round(activeVariant.otrPrice * 0.1);
  const maxDpAllowed = Math.round(activeVariant.otrPrice * 0.3);

  const handleSaveSimulation = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/simulasi/simpan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "custom", // Selalu custom
          variantId: activeVariant.id,
          dpAmount: simulation.dpNet,
          tenor: simulation.tenor,
          leasingName: customLeasing,
        }),
      });
      const json = await res.json();
      if (json.ok && json.token) {
        setSavedToken(json.token);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/simulator/${savedToken}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const waDeepLink = buildWhatsAppUrl({
    modelName: activeVariant.modelName,
    variantName: activeVariant.name,
    otrPrice: activeVariant.otrPrice,
    leasingName: customLeasing,
    programName: "Simulasi Kustom",
    dpAmount: simulation.dpNet,
    tenor: simulation.tenor,
    monthlyAmount: simulation.monthly,
    simulationToken: savedToken || undefined,
    intent: "simulasi",
  });

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      {/* KOLOM KIRI: KONFIGURASI INPUT */}
      <div className="lg:col-span-7 space-y-6">
        {/* Langkah 1: Pilih Motor & Varian */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <label
              htmlFor="select-variant"
              className="text-xs font-bold uppercase tracking-wider text-blue-600"
            >
              1. Pilih Unit & Varian
            </label>
            <span className="text-xs font-semibold text-navy-950 tabular-nums">
              OTR: {formatIDR(activeVariant.otrPrice)}
            </span>
          </div>

          <select
            id="select-variant"
            value={selectedVariantId}
            onChange={(e) => handleVariantChange(e.target.value)}
            className="h-12 w-full rounded-xl border border-gray-200 bg-ice-50 px-4 text-sm font-bold text-navy-950"
          >
            {models.map((m) => (
              <optgroup key={m.id} label={`${m.categoryName} — ${m.name}`}>
                {m.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    Yamaha {m.name} {v.name} — {formatIDR(v.otrPrice)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </section>

        {/* Langkah 2: Atur DP & Tenor */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 space-y-6">
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-blue-600 mb-3">
              2. Atur DP & Tenor Sendiri
            </span>
          </div>

          {/* Slider DP */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="dp-slider" className="text-xs font-bold text-navy-950">
                Uang Muka (DP Murni)
              </label>
              <span className="text-base font-extrabold text-blue-600 tabular-nums">
                {formatIDR(customDp)} (
                {Math.round((customDp / activeVariant.otrPrice) * 100)}%)
              </span>
            </div>
            <input
              id="dp-slider"
              type="range"
              min={minDpAllowed}
              max={maxDpAllowed}
              step={100000}
              value={customDp}
              onChange={(e) => {
                setCustomDp(Number(e.target.value));
                setSavedToken(null);
              }}
              className="w-full accent-blue-600 h-2 bg-gray-200 rounded-lg cursor-pointer"
            />
            <div className="mt-2 flex gap-2">
              {[0.1, 0.15, 0.2, 0.3].map((pct) => {
                const preset = Math.round((activeVariant.otrPrice * pct) / 100000) * 100000;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setCustomDp(preset)}
                    className="rounded-full border border-gray-200 bg-ice-50 px-3 py-1 text-xs font-semibold text-navy-950 hover:border-blue-500"
                  >
                    {pct * 100}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Segmented Tenor */}
          <div>
            <span className="block text-xs font-bold text-navy-950 mb-2">
              Pilih Tenor (Bulan)
            </span>
            <div className="grid grid-cols-5 gap-2">
              {TENOR_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setCustomTenor(t);
                    setSavedToken(null);
                  }}
                  className={`h-11 rounded-xl border text-sm font-bold tabular-nums transition-all ${
                    customTenor === t
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-200 bg-white text-navy-950 hover:border-blue-500"
                  }`}
                >
                  {t}x
                </button>
              ))}
            </div>
          </div>

          {/* Pilihan Leasing */}
          <div>
            <span className="block text-xs font-bold text-navy-950 mb-2">
              Estimasi Rate Leasing Mitra
            </span>
            <div className="grid grid-cols-3 gap-2">
              {["kredit"].map((ls) => (
                <button
                  key={ls}
                  type="button"
                  onClick={() => setCustomLeasing(ls)}
                  className={`h-10 rounded-lg border text-xs font-bold ${
                    customLeasing === ls
                      ? "border-navy-950 bg-navy-950 text-white"
                      : "border-gray-200 bg-ice-50 text-navy-950"
                  }`}
                >
                  {ls}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* KOLOM KANAN: STICKY RESULT CARD */}
      <aside
        aria-live="polite"
        className="lg:col-span-5 lg:sticky lg:top-20 rounded-2xl bg-navy-950 text-white p-6 border border-navy-800 shadow-floating space-y-6"
      >
        {/* --- LOGO MITRA BESAR --- */}
        <div className="flex flex-col items-center justify-center gap-4 pb-4 border-b border-navy-800">
          <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">
            Mitra Pembiayaan Resmi
          </span>
          <div className="flex flex-wrap justify-center items-center gap-3">
            <img src="/logo-baf.png" alt="BAF" className="h-8 w-auto object-contain bg-white rounded-md px-2 py-1" />
            <img src="/logo-adira.png" alt="Adira" className="h-8 w-auto object-contain bg-white rounded-md px-2 py-1" />
            <img src="/logo-oto.png" alt="OTO" className="h-8 w-auto object-contain bg-white rounded-md px-2 py-1" />
            <img src="/logo-bca.png" alt="BCA" className="h-8 w-auto object-contain bg-white rounded-md px-2 py-1" />
            <img src="/logo-imfi.png" alt="IMFI" className="h-8 w-auto object-contain bg-white rounded-md px-2 py-1" />
            <img src="/logo-muf.png" alt="MUF" className="h-8 w-auto object-contain bg-white rounded-md px-2 py-1" />
          </div>
        </div>

        {/* --- ANGSURAN BESAR DI TENGAH --- */}
        <div className="text-center py-6">
          <span className="text-sm font-medium text-gray-400 block mb-2">
            Estimasi Angsuran per Bulan
          </span>
          <p className="text-5xl font-extrabold tracking-tight text-white tabular-nums">
            {formatIDR(simulation.monthly)}
          </p>
        </div>

          {/* --- RINGKASAN DP PO (Mengikuti Slider) --- */}
        <div className="rounded-xl bg-navy-900 p-4 border border-navy-800 tabular-nums text-center">
          <span className="text-xs text-gray-400 block mb-1">DP PO</span>
          <span className="block text-2xl font-extrabold text-cyan-400">
            {formatIDR(customDp)} {/* <--- Ini akan mengikuti nilai slider */}
          </span>
        </div>

        {/* Saved Token Banner */}
        {savedToken && (
          <div className="rounded-xl bg-success/15 border border-success/40 p-3 text-xs flex items-center justify-between gap-2">
            <div>
              <span className="font-bold text-white block">
                Simulasi Tersimpan: {savedToken}
              </span>
              <span className="text-gray-300">Tautan unik siap dibagikan ke pasangan/sales.</span>
            </div>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-white px-2.5 font-semibold text-navy-950"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Tersalin" : "Salin"}</span>
            </button>
          </div>
        )}

        {/* CTA Actions */}
        <div className="space-y-2.5 pt-1">
          <a
            href={waDeepLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Kirim Rincian ke WhatsApp Sales</span>
          </a>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveSimulation}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-navy-800 bg-navy-900 text-xs font-semibold text-gray-200 hover:bg-navy-800 transition-colors disabled:opacity-50"
          >
            <Share2 className="h-4 w-4 text-cyan-400" />
            <span>
              {saving
                ? "Menyimpan..."
                : savedToken
                ? `ID Tersimpan (${savedToken})`
                : "Simpan & Buat Link Bagikan"}
            </span>
          </button>
        </div>

        {/* Tulisan Negotiable & Disclaimer */}
        <div className="space-y-3 pt-2">
          <div className="text-center">
            <span className="inline-block text-lg font-extrabold text-cyan-400 tracking-wide uppercase">
              Harga Negotiable
            </span>
          </div>
          <div className="flex items-start gap-2 rounded-lg bg-navy-900/70 p-3 text-[11px] text-gray-400 leading-relaxed">
            <ShieldAlert className="h-4 w-4 text-warning shrink-0 mt-0.5" />
            <p>
              Simulasi ini adalah estimasi berdasarkan program aktif. Angsuran, TDP, dan persetujuan kredit final ditentukan oleh pihak leasing setelah survei & verifikasi dokumen.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}