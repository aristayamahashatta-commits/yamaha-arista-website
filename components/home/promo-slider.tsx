"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BANNERS = [
  "https://www.yamaha-motor.co.id/uploads/banner/6affafab42e75.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/6a70638cd3c57.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/6a38d00ed98d7.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/6aaa2656ab65f.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260302163513.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260205162206.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260123155120.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260123144232.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260123082531.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260122130901.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260121165414.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260121122809.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20260121014109.webp",
  "https://www.yamaha-motor.co.id/uploads/banner/20251208155226.webp",
];

export function PromoSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto slide setiap 4 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? BANNERS.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % BANNERS.length);
  };

  return (
    <section className="w-full relative overflow-hidden bg-navy-950">
      {/* 1. Container dibuat w-full tanpa max-width dan padding */}
      <div className="relative w-full aspect-[16/9] md:aspect-[2.5/1] lg:aspect-[2.2/1] overflow-hidden group">
        
        {/* Track Slider */}
        <div 
          className="flex h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {BANNERS.map((url, idx) => (
            <div key={idx} className="relative h-full w-full shrink-0">
              <img
                src={url}
                alt={`Promo Banner ${idx + 1}`}
                className="h-full w-full object-cover object-center"
                loading={idx === 0 ? "eager" : "lazy"}
              />
              {/* Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>
          ))}
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={goToPrev}
          aria-label="Banner Sebelumnya"
          className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md opacity-0 transition-opacity hover:bg-black/50 group-hover:opacity-100 z-10"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
        <button
          onClick={goToNext}
          aria-label="Banner Selanjutnya"
          className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md opacity-0 transition-opacity hover:bg-black/50 group-hover:opacity-100 z-10"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Dots Indicator */}
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/20 px-3 py-2 backdrop-blur-sm z-10">
          {BANNERS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Ke Banner ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentIndex === idx ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}