
"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function LeadCaptureForm({
  defaultType = "purchase",
  variants,
  title = "Minta Penawaran Resmi & Konsultasi Kredit",
}: {
  defaultType?: "purchase" | "test_drive" | "trade_in" | "service";
  variants: { id: string; label: string }[];
  title?: string;
}) {
  const [type, setType] = useState(defaultType);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [variantId, setVariantId] = useState(variants[0]?.id || "");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          name,
          phone,
          variantId: variantId || undefined,
          notes,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        setErrorMsg(json.error || "Gagal mengirim formulir");
      } else {
        setSubmittedCode(json.leadCode);
      }
    } catch {
      setErrorMsg("Koneksi bermasalah, silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedCode) {
    return (
      <div className="rounded-2xl border border-success/40 bg-success/5 p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
        <h3 className="text-lg font-bold text-navy-950">
          Permintaan Terdaftar ({submittedCode})
        </h3>
        <p className="text-sm text-gray-600 max-w-md mx-auto">
          Terima kasih <strong>{name}</strong>. Data minat Anda sudah masuk ke sistem dealer kami dan tim sales akan menghubungi WhatsApp Anda maksimal dalam 15 menit jam kerja.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedCode(null);
            setName("");
            setPhone("");
            setNotes("");
          }}
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          Kirim permintaan lain
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4"
    >
      <h3 className="text-lg font-bold text-navy-950">{title}</h3>

      {/* Jenis Kebutuhan */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { id: "purchase", label: "Beli Cash/Kredit" },
          { id: "test_drive", label: "Test Drive" },
          { id: "trade_in", label: "Tukar Tambah" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setType(item.id as typeof type)}
            className={`h-9 rounded-lg border text-xs font-semibold transition-colors ${
              type === item.id
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-200 bg-ice-50 text-navy-950"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-name" className="block text-xs font-semibold text-navy-950 mb-1">
            Nama Lengkap *
          </label>
          <input
            id="lead-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Rizky Pratama"
            className="h-11 w-full rounded-lg border border-gray-200 bg-ice-50 px-3 text-sm"
          />
        </div>
        <div>
          <label htmlFor="lead-phone" className="block text-xs font-semibold text-navy-950 mb-1">
            Nomor WhatsApp Aktif *
          </label>
          <input
            id="lead-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0812xxxxxxxx"
            className="h-11 w-full rounded-lg border border-gray-200 bg-ice-50 px-3 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="lead-variant" className="block text-xs font-semibold text-navy-950 mb-1">
          Unit Motor Diminati
        </label>
        <select
          id="lead-variant"
          value={variantId}
          onChange={(e) => setVariantId(e.target.value)}
          className="h-11 w-full rounded-lg border border-gray-200 bg-ice-50 px-3 text-sm font-medium"
        >
          {variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="lead-notes" className="block text-xs font-semibold text-navy-950 mb-1">
          {type === "trade_in"
            ? "Info Motor Lama (Merk, Tipe, Tahun & Kondisi)"
            : type === "test_drive"
            ? "Rencana Hari & Jam Kunjungan Showroom"
            : "Catatan Tambahan (Rencana DP / Tenor)"}
        </label>
        <textarea
          id="lead-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-ice-50 p-3 text-sm"
        />
      </div>

      {errorMsg && <p className="text-xs font-semibold text-danger">{errorMsg}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? "Mengirim..." : "Kirim & Simpan Permintaan"}</span>
      </button>

      <p className="text-[11px] text-gray-600">
        Dengan mengirim formulir ini, Anda menyetujui pemrosesan data kontak sesuai Kebijakan Privasi UU PDP untuk keperluan layanan dealer.
      </p>
    </form>
  );
}