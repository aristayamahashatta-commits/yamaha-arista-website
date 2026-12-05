// app/(public)/product/[model]/[variant]/promo/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { formatIDR } from "@/lib/utils";
import { CreditProgramsTable } from "@/components/product/credit-programs-table";

export default async function VariantPromoPage({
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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        href={`/product/${model.slug}/${variant.slug}`}
        className="text-xs font-semibold text-blue-600 hover:underline"
      >
        ← Kembali ke Halaman {model.name} {variant.name}
      </Link>

      <div className="border-b border-gray-200 pb-5">
        <h1 className="text-2xl font-extrabold text-navy-950 sm:text-3xl">
          Program Kredit Resmi: Yamaha {model.name} {variant.name}
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Harga Dasar OTR Bandung: <strong className="text-navy-950 tabular-nums">{formatIDR(variant.otrPrice)}</strong>
        </p>
      </div>

      <CreditProgramsTable modelName={model.name} variant={variant} />
    </div>
  );
}