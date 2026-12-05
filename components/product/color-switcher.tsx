// components/product/color-switcher.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ColorOption {
  id: string;
  name: string;
  hex: string;
  finish: string;
  imageUrl: string;
  isDefault: boolean;
}

export function ColorSwitcher({
  colors,
  modelName,
  variantName,
  galleryHref,
}: {
  colors: ColorOption[];
  modelName: string;
  variantName: string;
  galleryHref: string;
}) {
  const defaultColor = colors.find((c) => c.isDefault) || colors[0];
  const [selected, setSelected] = useState<ColorOption | undefined>(defaultColor);

  if (!selected) return null;

  return (
    <div className="space-y-4">
      {/* Stage Gambar Produk */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-navy-900 to-navy-950 border border-navy-800">
        <img
          src={selected.imageUrl}
          alt={`Yamaha ${modelName} ${variantName} warna ${selected.name}`}
          // PERUBAHAN DI SINI: object-cover menjadi object-contain dan tambah p-8
          className="h-full w-full object-contain p-8 transition-opacity duration-200"
        />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-xl bg-navy-950/80 px-4 py-2.5 backdrop-blur-md border border-white/10">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-gray-400">
              Warna Terpilih ({selected.finish})
            </span>
            <span className="text-sm font-bold text-white">{selected.name}</span>
          </div>
          <Link
            href={galleryHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Semua Warna</span>
          </Link>
        </div>
      </div>

      {/* Swatch Selector */}
      <div className="flex flex-wrap items-center gap-3">
        {colors.map((color) => {
          const active = color.id === selected.id;
          return (
            <button
              key={color.id}
              type="button"
              onClick={() => setSelected(color)}
              aria-pressed={active}
              className={cn(
                "flex items-center gap-2.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all",
                active
                  ? "border-blue-600 bg-blue-600/5 text-navy-950 ring-2 ring-blue-500/30"
                  : "border-gray-200 bg-white text-gray-600 hover:border-gray-400"
              )}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full border border-black/20"
                style={{ backgroundColor: color.hex }}
              >
                {active && <Check className="h-3 w-3 text-white drop-shadow" />}
              </span>
              <span>{color.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}