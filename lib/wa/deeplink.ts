
export interface WhatsAppContextPayload {
  modelName: string;
  variantName?: string;
  colorName?: string;
  otrPrice?: number;
  programName?: string;
  leasingName?: string;
  dpAmount?: number;
  tenor?: number;
  monthlyAmount?: number;
  simulationToken?: string;
  intent?: "simulasi" | "cash" | "stok" | "test_drive" | "umum";
}

export function buildWhatsAppUrl(payload: WhatsAppContextPayload): string {
  const phone = process.env.NEXT_PUBLIC_WA_FALLBACK_NUMBER || "6281234567890";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dealer-yamaha.id";
  const dealerName = process.env.NEXT_PUBLIC_DEALER_NAME || "Dealer Resmi Yamaha";

  const lines: string[] = [
    `Halo Tim Sales *${dealerName}*, saya tertarik untuk konsultasi pembelian:`,
    "",
    `• *Unit:* Yamaha ${payload.modelName}${payload.variantName ? ` - ${payload.variantName}` : ""}`,
  ];

  if (payload.colorName) {
    lines.push(`• *Warna:* ${payload.colorName}`);
  }
  if (payload.otrPrice) {
    lines.push(`• *Harga OTR:* Rp${payload.otrPrice.toLocaleString("id-ID")}`);
  }

  if (payload.intent === "simulasi" && payload.monthlyAmount && payload.tenor) {
    lines.push("");
    lines.push("*Rincian Simulasi Kredit:*");
    if (payload.leasingName) lines.push(`• Leasing: ${payload.leasingName}`);
    if (payload.programName) lines.push(`• Program: ${payload.programName}`);
    if (payload.dpAmount !== undefined) {
      lines.push(`• DP: Rp${payload.dpAmount.toLocaleString("id-ID")}`);
    }
    lines.push(`• Tenor: ${payload.tenor} bulan`);
    lines.push(`• Estimasi Cicilan: *Rp${payload.monthlyAmount.toLocaleString("id-ID")}/bln*`);
    if (payload.simulationToken) {
      lines.push(`• ID Simulasi: ${payload.simulationToken}`);
      lines.push(`• Link Rincian: ${siteUrl}/simulator/${payload.simulationToken}`);
    }
  } else if (payload.intent === "test_drive") {
    lines.push("• *Kebutuhan:* Jadwal Test Drive di Showroom");
  } else if (payload.intent === "stok") {
    lines.push("• *Kebutuhan:* Cek Ketersediaan Unit & Estimasi Pengiriman");
  }

  lines.push("");
  lines.push("Mohon dibantu info ketersediaan & proses selanjutnya. Terima kasih.");

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${phone}?text=${text}`;
}