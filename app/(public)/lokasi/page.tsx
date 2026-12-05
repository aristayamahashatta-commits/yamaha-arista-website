// app/(public)/lokasi/page.tsx
import type { Metadata } from "next";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { LazyMapFacade } from "@/components/location/lazy-map-facade";
import { LeadCaptureForm } from "@/components/forms/lead-capture-form";
import { MapPin, Clock, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Lokasi Showroom & Booking Test Drive Yamaha Bandung",
  description:
    "Alamat lengkap, jam operasional, dan booking test drive resmi di Dealer Yamaha Arista Soekarno Hatta Bandung.",
};

export default async function LokasiPage() {
  const models = await getCatalogWithActivePrices();
  const variantOptions = models.flatMap((m) =>
    m.variants.map((v) => ({ id: v.id, label: `Yamaha ${m.name} — ${v.name}` }))
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Showroom &amp; Layanan 3S (Sales, Service, Sparepart)
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-navy-950">
          Kunjungi Showroom Yamaha Soekarno Hatta
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <LazyMapFacade />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-2xl border border-gray-200 bg-white p-5 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-navy-950">
                <MapPin className="h-4 w-4 text-blue-600" />
                <span>Alamat Showroom</span>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Jl. Soekarno Hatta No. 717-719, Buah Batu, Kota Bandung
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-navy-950">
                <Clock className="h-4 w-4 text-blue-600" />
                <span>Jam Operasional</span>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Senin–Sabtu: 08.30–17.00<br />Minggu: 09.00–15.00 WIB
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-navy-950">
                <Phone className="h-4 w-4 text-blue-600" />
                <span>Layanan Pelanggan</span>
              </div>
              <p className="text-gray-600 leading-relaxed">
                Sales Counter, Test Drive, Tukar Tambah &amp; Bengkel Resmi
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <LeadCaptureForm
            defaultType="test_drive"
            variants={variantOptions}
            title="Booking Jadwal Test Drive / Kunjungan"
          />
        </div>
      </div>
    </div>
  );
}