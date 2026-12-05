
import { prisma } from "@/lib/db/client";
import { unstable_cache } from "next/cache";

export interface CatalogVariantDTO {
  id: string;
  slug: string;
  name: string;
  year: number;
  engineCc: number;
  transmission: string;
  powerKw: number;
  torqueNm: number;
  weightKg: number;
  seatHeightMm: number;
  fuelLiter: number;
  specsJson: Record<string, Record<string, string>>;
  otrPrice: number;
  priceVersion: number;
  priceUpdatedAt: string;
  minMonthlyInstallment: number | null;
  minTenor: number | null;
  colors: {
    id: string;
    name: string;
    hex: string;
    finish: string;
    imageUrl: string;
    isDefault: boolean;
  }[];
  programs: {
    id: string;
    name: string;
    leasingId: string;
    leasingName: string;
    leasingShortName: string;
    dpAmount: number;
    discountAmount: number;
    monthlyAmount: number;
    tenor: number;
    adminFee: number;
    insuranceAmount: number;
    isAddm: boolean;
    validTo: string;
  }[];
}

export interface CatalogModelDTO {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  tagline: string;
  summary: string;
  description: string;
  heroImageUrl: string;
  isFeatured: boolean;
  startingOtrPrice: number;
  startingMonthlyInstallment: number | null;
  latestPriceUpdate: string;
  variants: CatalogVariantDTO[];
}

export const getCatalogWithActivePrices = unstable_cache(
  async (): Promise<CatalogModelDTO[]> => {
    const now = new Date();
    const models = await prisma.model.findMany({
      where: { status: "published" },
      include: {
        category: true,
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          include: {
            colors: {
              include: { color: true },
            },
            priceLists: {
              where: {
                status: "published",
                //effectiveFrom: { lte: now },
                OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }],
              },
              orderBy: { effectiveFrom: "desc" },
              take: 1,
            },
            creditPrograms: {
              where: {
                status: "published",
                //validFrom: { lte: now },
                validTo: { gte: now },
              },
              include: { leasing: true },
              orderBy: [{ monthlyAmount: "asc" }, { dpAmount: "asc" }],
            },
          },
        },
      },
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
    });

    return models
      .map((m) => {
        const variants: CatalogVariantDTO[] = m.variants
          .filter((v) => v.priceLists.length > 0)
          .map((v) => {
            const activePrice = v.priceLists[0];
            const lowestProgram = v.creditPrograms[0] ?? null;

            return {
              id: v.id,
              slug: v.slug,
              name: v.name,
              year: v.year,
              engineCc: v.engineCc,
              transmission: v.transmission,
              powerKw: Number(v.powerKw),
              torqueNm: Number(v.torqueNm),
              weightKg: v.weightKg,
              seatHeightMm: v.seatHeightMm,
              fuelLiter: Number(v.fuelLiter),
              specsJson: (v.specsJson as Record<string, Record<string, string>>) || {},
              otrPrice: Number(activePrice.otrPrice),
              priceVersion: activePrice.version,
              priceUpdatedAt: activePrice.publishedAt.toISOString(),
              minMonthlyInstallment: lowestProgram ? Number(lowestProgram.monthlyAmount) : null,
              minTenor: lowestProgram ? lowestProgram.tenor : null,
              colors: v.colors.map((vc) => ({
                id: vc.color.id,
                name: vc.color.name,
                hex: vc.color.hex,
                finish: vc.color.finish,
                imageUrl: vc.imageUrl,
                isDefault: vc.isDefault,
              })),
              programs: v.creditPrograms.map((p) => ({
                id: p.id,
                name: p.name,
                leasingId: p.leasingId,
                leasingName: p.leasing.name,
                leasingShortName: p.leasing.shortName,
                dpAmount: Number(p.dpAmount),
                discountAmount: Number(p.discountAmount),
                monthlyAmount: Number(p.monthlyAmount),
                tenor: p.tenor,
                adminFee: Number(p.adminFee),
                insuranceAmount: Number(p.insuranceAmount),
                isAddm: p.isAddm,
                validTo: p.validTo.toISOString(),
              })),
            };
          });

        const startingOtrPrice =
          variants.length > 0 ? Math.min(...variants.map((v) => v.otrPrice)) : 0;

        const monthlyCandidates = variants
          .map((v) => v.minMonthlyInstallment)
          .filter((n): n is number => n !== null);

        const startingMonthlyInstallment =
          monthlyCandidates.length > 0 ? Math.min(...monthlyCandidates) : null;

        const latestPriceUpdate =
          variants[0]?.priceUpdatedAt ?? new Date().toISOString();

        return {
          id: m.id,
          slug: m.slug,
          name: m.name,
          categorySlug: m.category.slug,
          categoryName: m.category.name,
          tagline: m.tagline,
          summary: m.summary,
          description: m.description,
          heroImageUrl: m.heroImageUrl,
          isFeatured: m.isFeatured,
          startingOtrPrice,
          startingMonthlyInstallment,
          latestPriceUpdate,
          variants,
        };
      })
      .filter((m) => m.variants.length > 0);
  },
  ["catalog-active-prices"],
  { tags: ["pricing", "catalog"], revalidate: 600 }
);