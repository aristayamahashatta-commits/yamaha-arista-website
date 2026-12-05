// components/layout/sticky-mobile-cta.tsx
"use client";

import Link from "next/link";
import { Calculator, MessageCircle } from "lucide-react";

export function StickyMobileCTA() {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur-md px-4 py-2 sm:hidden pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
      <div className="grid grid-cols-2 gap-2.5">
        <Link
          href="/simulator"
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white active:scale-[0.985]"
        >
          <Calculator className="h-4 w-4" />
          <span>Simulasi</span>
        </Link>
        
        {/* Dropdown WhatsApp CS */}
        <details className="group relative w-full">
          <summary className="flex h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-lg border border-gray-200 bg-ice-50 text-sm font-semibold text-navy-950 active:scale-[0.985] [&::-webkit-details-marker]:hidden">
            <MessageCircle className="h-4 w-4 text-success" />
            <span>WhatsApp</span>
          </summary>
          {/* Menu CS yang muncul ke atas */}
          <div className="absolute bottom-full mb-2 left-0 w-full flex flex-col gap-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
            <a
              href="https://wa.me/6285220301110"
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-md px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50"
            >
              Gista
            </a>
            <a
              href="https://wa.me/6289609897420"
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-md px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50"
            >
              Benna
            </a>
            <a
              href="https://wa.me/6281389927550"
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-md px-3 py-2 text-sm font-medium text-navy-950 hover:bg-ice-50"
            >
              Rahmat
            </a>
          </div>
        </details>
      </div>
    </div>
  );
}