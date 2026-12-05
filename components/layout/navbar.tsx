// components/layout/navbar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Calculator, PhoneCall } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/models", label: "Katalog Motor" },
  { href: "/pricelist", label: "Daftar Harga OTR" },
  { href: "/promo", label: "Promo" },
  { href: "/compare", label: "Bandingkan" },
  { href: "/lokasi", label: "Showroom & Bengkel" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
        
        {/* Brand Identity */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <img 
            src="/logo-yamaha.png" 
            alt="Logo Yamaha" 
            className="h-9 w-auto object-contain" 
          />
          <span className="text-sm font-bold tracking-tight text-navy-950 whitespace-nowrap">
            YAMAHA ARISTA Soekarno Hatta Bandung
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Navigasi Utama" className="hidden xl:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex h-10 items-center rounded-md px-3 text-[13px] font-semibold transition-all duration-300 whitespace-nowrap",
                  active
                    ? "bg-blue-600 text-white shadow-sm" 
                    : "text-navy-900 hover:bg-blue-100 hover:text-blue-800"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Primary Action */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Dropdown CS */}
          <details className="group relative">
            <summary className="inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-semibold text-navy-950 hover:bg-ice-50 transition-colors [&::-webkit-details-marker]:hidden">
              <PhoneCall className="h-4 w-4 text-success" />
              <span>CS</span>
            </summary>
            {/* Menu Dropdown */}
            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-gray-200 bg-white p-2 shadow-lg z-50">
              <a
                href="https://wa.me/6285220301110"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50"
              >
                Gista
              </a>
              <a
                href="https://wa.me/6289609897420"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50"
              >
                Benna
              </a>
              <a
                href="https://wa.me/6281389927550"
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50"
              >
                Rahmat
              </a>
            </div>
          </details>

          <Link
            href="/simulator"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 active:scale-[0.985] transition-all"
          >
            <Calculator className="h-4 w-4" />
            <span>Simulasi Kredit</span>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label="Buka menu navigasi"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-navy-950 xl:hidden shrink-0"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 pb-6 pt-3 xl:hidden">
          <nav aria-label="Menu Mobile" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex h-11 items-center rounded-lg px-3 text-base font-medium",
                    active 
                      ? "bg-blue-600 text-white" 
                      : "text-navy-950 hover:bg-ice-50"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3 pt-4 border-t border-gray-100">
            {/* Mobile CS Dropdown */}
            <details className="group relative w-full">
              <summary className="flex h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-lg border border-gray-200 text-sm font-semibold text-navy-950 [&::-webkit-details-marker]:hidden">
                <PhoneCall className="h-4 w-4 text-success" />
                Chat CS
              </summary>
              {/* Daftar CS (Posisi absolute bottom-full agar muncul ke atas) */}
              <div className="absolute bottom-full mb-2 left-0 w-full flex flex-col gap-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg z-50">
                <a href="https://wa.me/6285220301110" target="_blank" rel="noopener noreferrer" className="block rounded-md px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50">Gista</a>
                <a href="https://wa.me/6289609897420" target="_blank" rel="noopener noreferrer" className="block rounded-md px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50">Benna</a>
                <a href="https://wa.me/6281389927550" target="_blank" rel="noopener noreferrer" className="block rounded-md px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50">Rahmat</a>
              </div>
            </details>
            
            <Link
              href="/simulator"
              onClick={() => setMobileOpen(false)}
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white"
            >
              <Calculator className="h-4 w-4" />
              Simulasi
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}