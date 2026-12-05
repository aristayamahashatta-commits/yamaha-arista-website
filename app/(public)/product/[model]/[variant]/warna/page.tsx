// app/(public)/product/[model]/[variant]/warna/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";

export default async function VariantColorsPage({
  params,
}: {
  params: Promise<{ model: string; variant: string }>;
}) {
  const { model: modelSlug, variant: variantSlug } = await params;
  const models = await getCatalogWithActivePrices();
  const model = models.find((m) => m.slug === modelSlug);
  const variant = model?.variants.find((v) => v.slug === variantSlug);

  if (!model || !variant) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <Link
        href={`/product/${model.slug}/${variant.slug}`}
        className="text-xs font-semibold text-blue-600 hover:underline"
      >
        ← Kembali ke Detail {model.name} {variant.name}
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-navy-950 sm:text-3xl">
          Pilihan Warna Resmi: Yamaha {model.name} {variant.name}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Tersedia {variant.colors.length} opsi warna studio resmi tahun {variant.year}.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {variant.colors.map((c) => (
          <div
            key={c.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white"
          >
            <div className="aspect-[4/3] bg-navy-950">
              <img
                src={c.imageUrl}
                alt={`Yamaha ${model.name} ${variant.name} ${c.name}`}
                // PERUBAHAN DI SINI: object-cover menjadi object-contain dan tambah p-6
                className="h-full w-full object-contain p-6"
              />
            </div>
            <div className="flex items-center justify-between p-4">
              <div>
                <h2 className="font-bold text-navy-950">{c.name}</h2>
                <span className="text-xs uppercase tracking-wider text-gray-600">
                  Finish: {c.finish}
                </span>
              </div>
              <span
                className="h-7 w-7 rounded-full border border-black/20"
                style={{ backgroundColor: c.hex }}
                title={c.hex}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}