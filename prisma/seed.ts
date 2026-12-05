import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function main() {
  console.log("Memulai seeding database Dealer Yamaha...");

  // ==========================================
  // 0. BERSIHKAN DATA LAMA (MENCEGAH DUPLIKAT & TMAX)
  // ==========================================
  console.log("Menghapus data lama...");
  await prisma.creditProgram.deleteMany({});
  await prisma.simulation.deleteMany({});
  await prisma.lead.deleteMany({});
  await prisma.priceList.deleteMany({});
  await prisma.variantColor.deleteMany({});
  await prisma.color.deleteMany({});
  await prisma.variant.deleteMany({});
  await prisma.model.deleteMany({});
  await prisma.promo.deleteMany({});
  // Hapus kategori lama agar tidak ada sisa
  await prisma.category.deleteMany({});

  console.log("Data lama berhasil dibersihkan. Memulai data baru...");

  // ==========================================
  // 1. MASTER DATA (ADMIN, KATEGORI, LEASING)
  // ==========================================
  const superAdminRole = await prisma.role.upsert({
    where: { code: "super_admin" },
    update: {},
    create: { code: "super_admin", name: "Super Administrator", permissions: ["*"] },
  });

  await prisma.user.upsert({
    where: { email: "admin@yamaha-bandung.id" },
    update: {},
    create: {
      name: "Firdaus Admin",
      email: "admin@yamaha-bandung.id",
      phone: "6285220301110",
      passwordHash: hashPassword("Yamaha2026!"),
      roleId: superAdminRole.id,
      totpSecret: "JBSWY3DPEHPK3PXP",
      totpEnabled: true,
    },
  });

  const bandung = await prisma.region.upsert({
    where: { code: "BDG" },
    update: {},
    create: { code: "BDG", name: "Kota Bandung & Cimahi", province: "Jawa Barat" },
  });

  const catMaxi = await prisma.category.upsert({
    where: { slug: "maxi" },
    update: {},
    create: { slug: "maxi", name: "MAXi Yamaha", description: "Skutik premium bertenaga besar.", sortOrder: 1 },
  });

  const catClassy = await prisma.category.upsert({
    where: { slug: "classy" },
    update: {},
    create: { slug: "classy", name: "Classy Yamaha", description: "Desain ikonik Blue Core Hybrid.", sortOrder: 2 },
  });

  const catMatic = await prisma.category.upsert({
    where: { slug: "matic" },
    update: {},
    create: { slug: "matic", name: "Matic", description: "Skutik lincah mobilitas harian.", sortOrder: 3 },
  });

  const catSport = await prisma.category.upsert({
    where: { slug: "others" },
    update: {},
    create: { slug: "others", name: "Sport & Lainnya", description: "Motor sport dan model lainnya.", sortOrder: 4 },
  });

  const baf = await prisma.leasing.upsert({
    where: { slug: "baf" },
    update: {},
    create: { slug: "baf", name: "Bussan Auto Finance (BAF)", shortName: "BAF", sortOrder: 1 },
  });

  const oto = await prisma.leasing.upsert({
    where: { slug: "oto" },
    update: {},
    create: { slug: "oto", name: "OTO Finance", shortName: "OTO", sortOrder: 2 },
  });

  const summit = await prisma.leasing.upsert({
    where: { slug: "summit" },
    update: {},
    create: { slug: "summit", name: "Summit Oto Finance", shortName: "Summit", sortOrder: 3 },
  });

  // Diperbarui untuk periode Desember 2026
  const validFrom = new Date("2026-12-01T00:00:00Z");
  // Berakhir 30 Desember agar tidak terbaca 1 Januari karena zona waktu WIB
  const validTo = new Date("2026-12-30T23:59:59Z"); 

  // --- PROMO DATA ---
  const promoNov = await prisma.promo.upsert({
    where: { slug: "promo-akhir-tahun-2026" },
    update: {},
    create: {
      slug: "promo-akhir-tahun-2026",
      title: "Gelegar Akhir Tahun Yamaha Bandung 2026",
      subtitle: "Potongan Tenor + Hemat DP Resmi BAF & OTO",
      description: "Program pembiayaan resmi khusus wilayah Bandung & Cimahi.",
      monthLabel: "Desember 2026",
      periodStart: validFrom,
      periodEnd: validTo,
      isFeatured: true,
    },
  });

  const promoNmax = await prisma.promo.upsert({
    where: { slug: "promo-nmax-spesial" },
    update: {},
    create: {
      slug: "promo-nmax-spesial",
      title: "Promo Spesial NMAX",
      subtitle: "DP Ringan & Angsuran Rendah untuk NMAX Series",
      description: "Penawaran terbatas untuk pembelian NMAX NEO, NMAX NEO S, dan NMAX TURBO.",
      monthLabel: "Desember 2026",
      periodStart: validFrom,
      periodEnd: validTo,
      isFeatured: true,
    },
  });

  const promoGear = await prisma.promo.upsert({
    where: { slug: "promo-gear-ultima" },
    update: {},
    create: {
      slug: "promo-gear-ultima",
      title: "Promo Gear Ultima Hybrid",
      subtitle: "Bebas DP & Cicilan Ringan",
      description: "Khusus pembelian Gear Ultima Hybrid, dapatkan potongan DP eksklusif.",
      monthLabel: "Desember 2026",
      periodStart: validFrom,
      periodEnd: validTo,
      isFeatured: false,
    },
  });

  const commonSpecs = {
    Mesin: { "Tipe Mesin": "4-Langkah, 4-Katup, SOHC", "Sistem Bahan Bakar": "Fuel Injection" },
    Dimensi: { "Tipe Rangka": "Underbone", "Suspensi Depan": "Teleskopik" },
  };

  // ==========================================
  // HELPER UNTUK MEMBUAT VARIAN, WARNA & HARGA
  // ==========================================
  async function createVariantAndPrice(
    modelId: string,
    slug: string,
    name: string,
    otr: number,
    dp: number,
    tenor35: number,
    colorsData: { name: string; hex: string; finish: string; img: string }[],
    defaultImg: string,
    targetPromoId: string = promoNov.id // Parameter promo default
  ) {
    const variant = await prisma.variant.upsert({
      where: { modelId_slug: { modelId, slug } },
      update: {},
      create: {
        modelId, slug, name, engineCc: 155, transmission: "Automatic", powerKw: 10, torqueNm: 12,
        weightKg: 130, seatHeightMm: 770, fuelLiter: 5, specsJson: commonSpecs, sortOrder: 1,
      },
    });

    for (let i = 0; i < colorsData.length; i++) {
      const c = colorsData[i];
      let color = await prisma.color.findFirst({
        where: { name: c.name, hex: c.hex, finish: c.finish }
      });

      if (!color) {
        color = await prisma.color.create({
          data: { name: c.name, hex: c.hex, finish: c.finish },
        });
      }

      await prisma.variantColor.upsert({
        where: {
          variantId_colorId: { variantId: variant.id, colorId: color.id }
        },
        update: { imageUrl: c.img || defaultImg },
        create: {
          variantId: variant.id,
          colorId: color.id,
          imageUrl: c.img || defaultImg, 
          isDefault: i === 0, 
        }
      });
    }

    const existingPrice = await prisma.priceList.findFirst({
      where: { variantId: variant.id, regionId: bandung.id }
    });
    if (!existingPrice) {
      await prisma.priceList.create({
        data: { variantId: variant.id, regionId: bandung.id, otrPrice: otr, status: "published" },
      });
    }

    const calculateMonthly = (months: number) => {
      const principal = otr - dp;
      const interest = principal * 0.0185 * months;
      return Math.round((principal + interest) / months / 1000) * 1000;
    };

    await prisma.creditProgram.deleteMany({
      where: { variantId: variant.id }
    });

    await prisma.creditProgram.createMany({
      data: [
        // --- PROGRAM BAF SAJA ---
        { variantId: variant.id, leasingId: baf.id, promoId: targetPromoId, name: "BAF 11x", dpAmount: dp, discountAmount: 0, monthlyAmount: calculateMonthly(11), tenor: 11, adminFee: 0, insuranceAmount: 0, isAddm: true, validFrom, validTo },
        { variantId: variant.id, leasingId: baf.id, promoId: targetPromoId, name: "BAF 17x", dpAmount: dp, discountAmount: 0, monthlyAmount: calculateMonthly(17), tenor: 17, adminFee: 0, insuranceAmount: 0, isAddm: true, validFrom, validTo },
        { variantId: variant.id, leasingId: baf.id, promoId: targetPromoId, name: "BAF 23x", dpAmount: dp, discountAmount: 0, monthlyAmount: calculateMonthly(23), tenor: 23, adminFee: 0, insuranceAmount: 0, isAddm: true, validFrom, validTo },
        { variantId: variant.id, leasingId: baf.id, promoId: targetPromoId, name: "BAF 29x", dpAmount: dp, discountAmount: 0, monthlyAmount: calculateMonthly(29), tenor: 29, adminFee: 0, insuranceAmount: 0, isAddm: true, validFrom, validTo },
        { variantId: variant.id, leasingId: baf.id, promoId: targetPromoId, name: "BAF 35x", dpAmount: dp, discountAmount: 0, monthlyAmount: tenor35, tenor: 35, adminFee: 0, insuranceAmount: 0, isAddm: true, validFrom, validTo },
      ],
    });
  }

  // ==========================================
  // DATA MODEL & VARIAN LENGKAP DENGAN GAMBAR RESMI
  // ==========================================

  // --- FAZZIO HYBRID ---
  const fazzio = await prisma.model.upsert({
    where: { slug: "fazzio" }, update: {},
    create: { slug: "fazzio", name: "Fazzio Hybrid", categoryId: catClassy.id, tagline: "White Canvas", summary: "Skutik kompak ekspresif.", description: "Fazzio", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012317153856719H48710.png", isFeatured: true },
  });
  await createVariantAndPrice(fazzio.id, "standard", "Fazzio Hybrid", 23095000, 2400000, 1008000, [
    { name: "Blue White", hex: "#4A90E2", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012317153856719H48710.png" },
    { name: "Black Red", hex: "#1A1A1A", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012315093684262D3348.png" },
    { name: "Grayceful Pink", hex: "#D3A4B0", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025062114190814455O18634.png" },
    { name: "Yolo Black", hex: "#000000", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025062114193117991G63536.png" }
  ], "");
  
  await createVariantAndPrice(fazzio.id, "neo-connected", "Fazzio Hybrid Neo Connected", 24650000, 2500000, 1075000, [
    { name: "Go Purple", hex: "#6B4C9A", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202601231711304860C78501.png" },
    { name: "Pink Mauve", hex: "#E0B0FF", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012315073710159J99507.png" },
    { name: "Green", hex: "#4CAF50", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012315075513962R64993.png" },
    { name: "White", hex: "#FFFFFF", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202601231508455255U66303.png" }
  ], "");
  
  await createVariantAndPrice(fazzio.id, "lux-connected", "Fazzio Hybrid Lux Connected", 25350000, 2600000, 1102000, [
    { name: "Greenish Gray", hex: "#8B9A8E", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012315110540976J2461.png" },
    { name: "Titan", hex: "#54585A", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012315101756736A45457.png" }
  ], "");


  // --- GRAND FILANO ---
  const filano = await prisma.model.upsert({
    where: { slug: "grand-filano" }, update: {},
    create: { slug: "grand-filano", name: "Grand Filano Hybrid", categoryId: catClassy.id, tagline: "The Next Level of Fashion", summary: "Skutik elegan dengan bagasi luas 27 liter.", description: "Grand Filano", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012310263681335O86751.png", isFeatured: true },
  });
  await createVariantAndPrice(filano.id, "hybrid-neo", "Grand Filano Hybrid Neo Connected", 28960000, 2900000, 1255000, [
    { name: "Prime Gray", hex: "#808080", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012310263681335O86751.png" },
    { name: "Greenish Gray", hex: "#8B9A8E", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012310255191745O23444.png" },
    { name: "Pink Mauve", hex: "#E0B0FF", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012310255677911L16899.png" },
    { name: "Essential White", hex: "#FFFFFF", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012310261915448E14156.png" }
  ], "");

  await createVariantAndPrice(filano.id, "hybrid-lux", "Grand Filano Hybrid Lux Connected", 29710000, 3000000, 1285000, [
    { name: "Royal Iron", hex: "#4B5358", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202601231028034876K13777.png" },
    { name: "Magma Black", hex: "#2A1F1D", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012310455516358M58371.png" }
  ], "");


  // --- NMAX (Menggunakan promoNmax.id) ---
  const nmax = await prisma.model.upsert({
    where: { slug: "nmax" }, update: {},
    create: { slug: "nmax", name: "NMAX", categoryId: catMaxi.id, tagline: "MAXi Yamaha", summary: "Skutik premium.", description: "NMAX", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202611200914554038H64319.png", isFeatured: true },
  });
  await createVariantAndPrice(nmax.id, "neo", "NMAX NEO", 34590000, 3500000, 1487000, [
    { name: "Matte Blue", hex: "#1E3A8A", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202611200914554038H64319.png" },
    { name: "Dark Red", hex: "#7F1D1D", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009151717229O34994.png" },
    { name: "White Metallic", hex: "#F3F4F6", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009173299968I52956.png" },
    { name: "Black Metallic", hex: "#111827", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009175188209I56317.png" }
  ], "", promoNmax.id);

  await createVariantAndPrice(nmax.id, "neo-s", "NMAX NEO S", 35590000, 3600000, 1529000, [
    { name: "Matte Blue", hex: "#1E3A8A", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009124624407H15997.png" },
    { name: "Dark Red", hex: "#7F1D1D", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009132484600X20898.png" },
    { name: "White Metallic", hex: "#F3F4F6", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009141144941E70171.png" },
    { name: "Black Metallic", hex: "#111827", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009143935115W26005.png" }
  ], "", promoNmax.id);

  await createVariantAndPrice(nmax.id, "turbo", "NMAX TURBO", 39460000, 4000000, 1689000, [
    { name: "Ceramic Grey", hex: "#D1D5DB", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202611200910166442K3825.png" },
    { name: "Matte Green", hex: "#4D7C0F", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026112009094651189H70694.png" }
  ], "", promoNmax.id);


  // --- AEROX ---
  const aerox = await prisma.model.upsert({
    where: { slug: "aerox" }, update: {},
    create: { slug: "aerox", name: "AEROX", categoryId: catMaxi.id, tagline: "Super Sport Scooter", summary: "Aerox", description: "Aerox", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2023102416264470586E6961.png", isFeatured: true },
  });
  await createVariantAndPrice(aerox.id, "all-new-155", "ALL NEW AEROX 155", 29705000, 3000000, 1285000, [
    { name: "Dull Blue Orange", hex: "#1E3A8A", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2023102416264470586E6961.png" },
    { name: "Silver Cyan", hex: "#06B6D4", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2023102416255597157E83827.png" },
    { name: "Metallic Red", hex: "#B91C1C", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202310241625591732N30808.png" },
    { name: "Black Grey", hex: "#374151", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2023102416263316247N20315.png" }
  ], "");

  await createVariantAndPrice(aerox.id, "alpha", "AEROX ALPHA", 31285000, 3200000, 1348000, [
    { name: "Black", hex: "#000000", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026020515082054412B82352.png" },
    { name: "Red", hex: "#FF0000", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026020515061329919C46613.png" },
    { name: "Blue", hex: "#0033A0", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026020515060448745C51316.png" }
  ], "");

  await createVariantAndPrice(aerox.id, "alpha-cybercity", "AEROX ALPHA CYBERCITY", 31835000, 3200000, 1374000, [
    { name: "Matte Blue Red", hex: "#1E3A8A", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026020516063336640M90207.png" }
  ], "");

  await createVariantAndPrice(aerox.id, "alpha-turbo", "AEROX ALPHA TURBO", 40935000, 4100000, 1752000, [
    { name: "Elixir Dark Silver", hex: "#6E7681", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026020515050852238N68798.png" }
  ], "");


  // --- GEAR ULTIMA (Menggunakan promoGear.id) ---
  const gear = await prisma.model.upsert({
    where: { slug: "gear-ultima" }, update: {},
    create: { slug: "gear-ultima", name: "Gear Ultima Hybrid", categoryId: catClassy.id, tagline: "Hybrid Premium", summary: "Gear Ultima", description: "Gear", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026040210355699153B34831.png", isFeatured: false },
  });
  await createVariantAndPrice(gear.id, "standard", "Gear Ultima Hybrid", 20450000, 2100000, 899000, [
    { name: "Putih", hex: "#FFFFFF", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026040210355699153B34831.png" },
    { name: "Hitam", hex: "#000000", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026040210362244135P20329.png" }
  ], "", promoGear.id);

  await createVariantAndPrice(gear.id, "solid", "Gear Ultima Hybrid Solid", 20870000, 2100000, 919000, [
    { name: "Solid Orange", hex: "#FF6600", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026040210302746779S97325.png" },
    { name: "Solid Blue", hex: "#0033A0", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026040210302746779S97325.png" }
  ], "", promoGear.id);

  await createVariantAndPrice(gear.id, "smart", "Gear Ultima Hybrid Smart", 22985000, 2300000, 1007000, [
    { name: "Magma Black", hex: "#2A1F1D", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026040210281363446A2951.png" },
    { name: "Matte Blue", hex: "#1E3A8A", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026040210285549459N49815.png" }
  ], "", promoGear.id);


   // --- FREEGO ---
  const freego = await prisma.model.upsert({
    where: { slug: "freego" }, update: {},
    create: { slug: "freego", name: "FreeGo 125", categoryId: catMatic.id, tagline: "Matic Irit", summary: "FreeGo", description: "FreeGo", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025060914390790747E27231.png", isFeatured: false },
  });
  await createVariantAndPrice(freego.id, "standard", "FreeGo 125", 23205000, 2400000, 1013000, [
    { name: "Putih", hex: "#FFFFFF", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025060914390790747E27231.png" },
    { name: "Red", hex: "#FF0000", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202506091439118073C8496.png" },
    { name: "Sand", hex: "#D2B48C", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025060914391694380Z32312.png" },
    { name: "Black", hex: "#000000", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/202506091439217808E18394.png" }
  ], "");

  await createVariantAndPrice(freego.id, "connected", "FreeGo 125 C", 25115000, 2600000, 1092000, [
    { name: "Magma Black", hex: "#2A1F1D", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025060914385589502M90490.png" },
    { name: "Silver", hex: "#C0C0C0", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025060914390157601M77440.png" }
  ], "");


  // --- XMAX ---
  const xmax = await prisma.model.upsert({
    where: { slug: "xmax" }, update: {},
    create: { slug: "xmax", name: "XMAX", categoryId: catMaxi.id, tagline: "Maxi Scooter Premium", summary: "XMAX", description: "XMAX", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026011410361864796E17453.png", isFeatured: true },
  });
  await createVariantAndPrice(xmax.id, "connected", "XMAX CONNECTED", 70460000, 7100000, 2976000, [
    { name: "Metallic Blue", hex: "#1E3A8A", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026011410361864796E17453.png" },
    { name: "Metallic Black", hex: "#111827", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026011410411324315K95315.png" },
    { name: "Ceramic Grey", hex: "#D1D5DB", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026011410370912244S46425.png" },
    { name: "Elixir Dark Silver", hex: "#6E7681", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026011410364512389Y58336.png" }
  ], "");

  // --- XSR 155 ---
  const xsr = await prisma.model.upsert({
    where: { slug: "xsr-155" }, update: {},
    create: { slug: "xsr-155", name: "XSR 155", categoryId: catSport.id, tagline: "Sport Heritage", summary: "XSR", description: "XSR", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025012015091380240D96357.png", isFeatured: true },
  });
  await createVariantAndPrice(xsr.id, "all-new", "ALL NEW XSR 155", 40845000, 4100000, 1748000, [
    { name: "Metallic Brown Authentic", hex: "#8B4513", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025012015091380240D96357.png" },
    { name: "Metallic Black Elegance", hex: "#111827", finish: "metallic", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2022122614535230076F30677.png" },
    { name: "Matte Silver Premium", hex: "#C0C0C0", finish: "matte", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2025012015100168918C54101.png" }
  ], "");


  // --- WR 155 ---
  const wr = await prisma.model.upsert({
    where: { slug: "wr-155" }, update: {},
    create: { slug: "wr-155", name: "WR 155", categoryId: catSport.id, tagline: "Dual Purpose", summary: "WR", description: "WR", heroImageUrl: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012216212099486L85017.png", isFeatured: true },
  });
  await createVariantAndPrice(wr.id, "standard", "WR 155", 41675000, 4200000, 1781000, [
    { name: "Blue", hex: "#0033A0", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012216212099486L85017.png" },
    { name: "Black", hex: "#000000", finish: "glossy", img: "https://www.yamaha-motor.co.id/uploads/products/new_product_model_image/2026012216212651507H98695.png" }
  ], "");

  // FAQ
   // FAQ (Bersihkan dulu agar tidak duplikat)
  await prisma.faq.deleteMany({});
  await prisma.faq.createMany({
    data: [
      { scope: "global", question: "Apa saja syarat pengajuan kredit motor Yamaha?", answer: "Syarat utama meliputi e-KTP, Kartu Keluarga (KK), serta bukti penghasilan.", sortOrder: 1 },
      { scope: "global", question: "Apa perbedaan ADDM dan ADDB?", answer: "ADDM berarti angsuran pertama dibayar di muka. ADDB berarti angsuran pertama jatuh tempo 1 bulan kemudian.", sortOrder: 2 },
    ],
  });

  console.log("Seeding selesai dengan sukses!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
    .finally(async () => {
    await prisma.$disconnect();
  });