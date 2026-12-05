// app/layout.tsx
import type { Metadata } from "next";
import "@/styles/tokens.css";
import { MotionProvider } from "@/components/ui/motion-provider";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Yamaha Arista Soekarno Hatta Bandung",
    template: "%s | Yamaha Arista",
  },
  description:
    "Showroom digital resmi Yamaha Bandung. Cek harga OTR konsisten, hitung cicilan program resmi leasing BAF, OTO, MUF, ADIRA, IMFI & BCA dalam hitungan detik.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}