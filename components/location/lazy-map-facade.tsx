// components/location/lazy-map-facade.tsx
"use client";

import { useState } from "react";
import { MapPin, Navigation } from "lucide-react";

export function LazyMapFacade() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-navy-950">
      {!loaded ? (
        <div className="flex flex-col items-center justify-center p-10 text-center text-white min-h-[320px] space-y-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600/20 border border-blue-400/30">
            <MapPin className="h-6 w-6 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold">Yamaha Arista Soekarno Hatta Bandung</h3>
            <p className="mt-1 text-xs text-gray-400 max-w-md">
              Jl. Soekarno Hatta No. 717-719, Jatisari, Kec. Buah Batu, Kota Bandung 40286
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="h-10 rounded-xl bg-blue-600 px-5 text-xs font-bold text-white hover:bg-blue-700"
            >
              Muat Peta Interaktif
            </button>
            <a
              href="https://maps.google.com/?q=Yamaha+Arista+Soekarno+Hatta+Bandung"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-navy-800 bg-navy-900 px-4 text-xs font-semibold text-white"
            >
              <Navigation className="h-3.5 w-3.5 text-cyan-400" />
              <span>Buka Google Maps</span>
            </a>
          </div>
        </div>
      ) : (
        <iframe
          title="Peta Lokasi Yamaha Arista Soekarno Hatta Bandung"
          src="https://www.google.com/maps?q=Jl.+Soekarno+Hatta+No.+717+Bandung&output=embed"
          className="h-[360px] w-full border-0"
          loading="lazy"
        />
      )}
    </div>
  );
}