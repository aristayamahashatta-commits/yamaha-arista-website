// app/(admin)/admin/actions.ts
"use server";

import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/db/client";
import { getCurrentAdmin } from "@/lib/auth/session";

export async function publishNewOtrPrice(formData: FormData) {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("Unauthorized");

  const variantId = String(formData.get("variantId"));
  const newPrice = BigInt(Number(formData.get("otrPrice")));
  const reason = String(formData.get("reason") || "Pembaruan OTR resmi");

  const bandung = await prisma.region.findFirst({ where: { code: "BDG" } });
  if (!bandung) throw new Error("Region tidak ditemukan");

  const currentActive = await prisma.priceList.findFirst({
    where: { variantId, regionId: bandung.id, status: "published", effectiveTo: null },
    orderBy: { effectiveFrom: "desc" },
  });

  const now = new Date();
  if (currentActive) {
    await prisma.priceList.update({
      where: { id: currentActive.id },
      data: { effectiveTo: now, status: "archived" },
    });
  }

  const created = await prisma.priceList.create({
    data: {
      variantId,
      regionId: bandung.id,
      version: (currentActive?.version ?? 0) + 1,
      otrPrice: newPrice,
      effectiveFrom: now,
      status: "published",
      createdBy: admin.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "PUBLISH_PRICE",
      entity: "PriceList",
      entityId: created.id,
      before: currentActive ? { otrPrice: Number(currentActive.otrPrice) } : undefined,
      after: { otrPrice: Number(newPrice), reason },
    },
  });

  // Invalidate cache seluruh halaman publik seketika
  revalidateTag("pricing");
  revalidateTag("catalog");
}

export async function updateLeadStatus(formData: FormData) {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("Unauthorized");

  const leadId = String(formData.get("leadId"));
  const nextStatus = String(formData.get("status"));

  const prev = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!prev) return;

  await prisma.lead.update({
    where: { id: leadId },
    data: { status: nextStatus, assignedToId: admin.id },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "UPDATE_LEAD_STATUS",
      entity: "Lead",
      entityId: leadId,
      before: { status: prev.status },
      after: { status: nextStatus },
    },
  });
}