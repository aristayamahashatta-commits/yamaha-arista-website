// app/(public)/news/page.tsx
import type { Metadata } from "next";
import { prisma } from "@/lib/db/client";
import { formatDateID } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Berita & Panduan Kredit Motor Yamaha Bandung",
  description:
    "Artikel edukasi syarat kredit motor, perbandingan varian Yamaha, dan tips perawatan resmi bengkel.",
};

export default async function NewsPage() {
  const articles = await prisma.article.findMany({
    where: { status: "published" },
    orderBy: { publishedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Editorial & Panduan Pembelian
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-navy-950">
          Artikel &amp; Panduan Kredit Yamaha
        </h1>
      </div>

      <div className="space-y-6">
        {articles.map((art) => (
          <article
            key={art.id}
            className="rounded-2xl border border-gray-200 bg-white p-6 space-y-3"
          >
            <div className="flex items-center gap-3 text-xs text-gray-600">
              <span className="rounded-full bg-blue-600/10 px-3 py-0.5 font-bold text-blue-700">
                {art.category}
              </span>
              <span>{formatDateID(art.publishedAt)}</span>
              <span>· {art.readingMinutes} menit baca</span>
            </div>
            <h2 className="text-xl font-bold text-navy-950">{art.title}</h2>
            <p className="text-sm text-gray-600 leading-relaxed">{art.excerpt}</p>
            <div className="pt-3 border-t border-gray-100 text-sm text-navy-900 whitespace-pre-line leading-relaxed">
              {art.body}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}