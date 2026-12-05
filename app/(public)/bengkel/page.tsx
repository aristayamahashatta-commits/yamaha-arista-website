// app/(public)/bengkel/page.tsx
import type { Metadata } from "next";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { LeadCaptureForm } from "@/components/forms/lead-capture-form";
import { Wrench } from "lucide-react";

export const metadata: Metadata = {
  title: "Bengkel Resmi Yamaha & Suku Cadang Asli (YGP)",
  description: "Booking servis berkala, Kartu Servis Gratis (KSG), dan suku cadang asli Yamaha Genuine Parts di Bandung.",
};

export default async function BengkelPage() {
  const models = await getCatalogWithActivePrices();
  const variantOptions = models.flatMap((m) =>
    m.variants.map((v) => ({ id: v.id, label: `Yamaha ${m.name} — ${v.name}` }))
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shrink-0">
          <Wrench className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-navy-950 sm:text-3xl">
            Bengkel Resmi Yamaha &amp; Suku Cadang Asli
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Layanan servis berkala dengan teknisi bersertifikat Yamaha Technical Academy dan peralatan diagnostik FI.
          </p>
        </div>
      </div>

      <LeadCaptureForm
        defaultType="service"
        variants={variantOptions}
        title="Booking Antrean Servis Bengkel"
      />
    </div>
  );
}