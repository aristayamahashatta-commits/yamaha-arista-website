// components/layout/footer.tsx
import Link from "next/link";
import { MapPin, Clock, Phone, ShieldCheck, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-navy-950 text-white border-t border-navy-800 pb-20 sm:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          
          {/* Kolom 1: Identitas */}
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <img 
                src="/logo-yamaha.png" 
                alt="Logo Yamaha" 
                className="h-8 w-auto object-contain" 
              />
              <span className="font-bold tracking-tight text-base">YAMAHA ARISTA</span>
            </div>
            
            <p className="text-[13px] text-gray-400 leading-relaxed pr-2">
              Showroom digital resmi Yamaha Bandung. Transparansi harga OTR terkini, simulasi kredit program resmi leasing, dan layanan purna jual terpadu.
            </p>
            
            {/* Instagram Link */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.instagram.com/yamahaaristasoetta.official/"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-8 w-8 items-center justify-center rounded-full bg-navy-900 border border-navy-800 text-gray-400 transition-all hover:bg-pink-600 hover:border-pink-600 hover:text-white"
                aria-label="Instagram Yamaha Arista"
              >
                <Instagram className="h-4 w-4 transition-transform group-hover:scale-110" />
              </a>
              <span className="text-xs text-gray-500">
                @yamahaaristasoetta.official
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-md bg-navy-900 border border-navy-800 px-3 py-1.5 text-[11px] font-medium text-gray-300">
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
              <span>Dealer Resmi & Terverifikasi</span>
            </div>
          </div>

          {/* Kolom 2: Kategori Motor */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-4">
              Kategori Unit
            </h3>
            <ul className="space-y-3 text-[13px] text-gray-400">
              <li><Link href="/models?kategori=maxi" className="hover:text-white transition-colors">MAXi Yamaha (NMAX, XMAX, Aerox)</Link></li>
              <li><Link href="/models?kategori=classy" className="hover:text-white transition-colors">Classy Yamaha (Grand Filano, Fazzio)</Link></li>
              <li><Link href="/models?kategori=matic" className="hover:text-white transition-colors">Matic (Gear 125, FreeGo, Mio M3)</Link></li>
              <li><Link href="/models?kategori=others" className="hover:text-white transition-colors">Sport & Naked (R15, MT-15, XSR 155)</Link></li>
              <li className="pt-1"><Link href="/pricelist" className="text-cyan-400 font-medium hover:text-cyan-300">Tabel Pricelist OTR Lengkap →</Link></li>
            </ul>
          </div>

          {/* Kolom 3: Alat Keputusan & Layanan */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-4">
              Alat Pembelian & Layanan
            </h3>
            <ul className="space-y-3 text-[13px] text-gray-400">
              <li><Link href="/simulator" className="hover:text-white transition-colors">Simulator Kredit Resmi</Link></li>
              <li><Link href="/compare" className="hover:text-white transition-colors">Bandingkan Spesifikasi & TCO</Link></li>
              <li><Link href="/promo" className="hover:text-white transition-colors">Promo Bulanan & Arsip</Link></li>
              <li><Link href="/bengkel" className="hover:text-white transition-colors">Booking Servis & Suku Cadang</Link></li>
              <li><Link href="/news" className="hover:text-white transition-colors">Panduan Kredit & Berita</Link></li>
            </ul>
          </div>

          {/* Kolom 4: Lokasi & Jam */}
          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-4">
              Showroom Utama
            </h3>
            <ul className="space-y-4 text-[13px] text-gray-400">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <span className="leading-relaxed">Jl. Soekarno Hatta No. 717-719, Jatisari, Buah Batu, Kota Bandung 40286</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <span className="block">Senin – Sabtu: 08.30 – 17.00 WIB</span>
                  <span className="block">Minggu: 09.00 – 15.00 WIB</span>
                </div>
              </li>
              <li className="flex items-center gap-3 pt-1">
                <Phone className="h-4 w-4 text-blue-500 shrink-0" />
                <Link href="/lokasi" className="underline decoration-gray-600 underline-offset-4 hover:text-white transition-colors">
                  Lihat Peta & Petunjuk Arah
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Legal */}
        <div className="mt-12 border-t border-navy-800 pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-[11px] text-gray-500">
          <p className="max-w-3xl leading-relaxed">
            Harga OTR berlaku untuk wilayah Bandung & sekitarnya (sudah termasuk PPN & BBNKB), dapat berubah sewaktu-waktu tanpa pemberitahuan. Simulasi kredit bersifat estimasi berdasarkan program leasing mitra.
          </p>
          <div className="flex flex-wrap gap-5 shrink-0">
            <Link href="/privacy" className="hover:text-gray-300 transition-colors">Kebijakan Privasi</Link>
            <Link href="/tos" className="hover:text-gray-300 transition-colors">Syarat & Ketentuan</Link>
            <Link href="/admin" className="hover:text-gray-300 transition-colors">Portal Staf</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}