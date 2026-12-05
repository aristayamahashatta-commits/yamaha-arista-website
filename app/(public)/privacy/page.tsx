// app/(public)/privacy/page.tsx
export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-4 text-sm text-gray-600 leading-relaxed">
      <h1 className="text-2xl font-extrabold text-navy-950">
        Kebijakan Privasi (Kepatuhan UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi)
      </h1>
      <p>
        Dealer Resmi Yamaha mengumpulkan data minimum berupa nama, nomor WhatsApp, domisili kota, dan preferensi unit motor semata-mata untuk menindaklanjuti simulasi kredit, jadwal test drive, maupun penawaran resmi yang Anda minta.
      </p>
      <p>
        Kami tidak meminta nomor induk kependudukan (NIK) atau mengunggah dokumen sensitif melalui formulir publik situs ini. Data lead disimpan maksimal 24 bulan sejak interaksi terakhir dan dapat dihapus sewaktu-waktu atas permintaan subjek data.
      </p>
    </div>
  );
}