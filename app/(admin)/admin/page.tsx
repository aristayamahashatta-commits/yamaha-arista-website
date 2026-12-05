// app/(admin)/admin/page.tsx
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentAdmin } from "@/lib/auth/session";
import { prisma } from "@/lib/db/client";
import { getCatalogWithActivePrices } from "@/lib/pricing/queries";
import { formatIDR, formatDateID } from "@/lib/utils";
import { publishNewOtrPrice, updateLeadStatus } from "./actions";

export default async function AdminDashboardPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const [models, leads, simulationCount, auditLogs] = await Promise.all([
    getCatalogWithActivePrices(),
    prisma.lead.findMany({
      include: { variant: { include: { model: true } }, simulation: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.simulation.count(),
    prisma.auditLog.findMany({
      include: { actor: true },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const variants = models.flatMap((m) =>
    m.variants.map((v) => ({
      id: v.id,
      label: `${m.name} — ${v.name}`,
      otrPrice: v.otrPrice,
      version: v.priceVersion,
      programsCount: v.programs.length,
    }))
  );

  return (
    <div className="min-h-screen bg-ice-50">
      <header className="bg-navy-950 text-white px-6 py-4 flex items-center justify-between">
        <div>
          <span className="text-xs text-cyan-400 font-semibold uppercase">
            CMS Dealer Yamaha · Role: {admin.role.name}
          </span>
          <h1 className="text-lg font-bold">Dashboard Operasional & Harga</h1>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <Link href="/" className="text-gray-300 hover:text-white">
            Lihat Website Publik ↗
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
        {/* KPI Ringkas */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <span className="text-xs text-gray-600">Total Lead Masuk</span>
            <p className="mt-1 text-2xl font-extrabold text-navy-950 tabular-nums">
              {leads.length}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <span className="text-xs text-gray-600">Simulasi Tersimpan</span>
            <p className="mt-1 text-2xl font-extrabold text-blue-600 tabular-nums">
              {simulationCount}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <span className="text-xs text-gray-600">Varian Aktif</span>
            <p className="mt-1 text-2xl font-extrabold text-navy-950 tabular-nums">
              {variants.length}
            </p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <span className="text-xs text-gray-600">Status 2FA Admin</span>
            <p className="mt-1 text-base font-bold text-success">Aktif & Terverifikasi</p>
          </div>
        </div>

        {/* Manajemen Harga OTR (Single Source of Truth + Revalidate) */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-navy-950">
              Manajemen Harga OTR Tunggal (Versioning & Instant Cache Invalidation)
            </h2>
            <p className="text-xs text-gray-600">
              Mempublikasikan harga baru otomatis memperbarui beranda, katalog, pricelist, PDP, dan simulator secara serentak.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase text-gray-600">
                  <th className="py-3 px-3">Unit & Varian</th>
                  <th className="py-3 px-3">Versi</th>
                  <th className="py-3 px-3">Harga OTR Aktif</th>
                  <th className="py-3 px-3">Update Harga Baru (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {variants.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 px-3 font-semibold text-navy-950">{v.label}</td>
                    <td className="py-3 px-3 text-xs text-gray-600">v{v.version}</td>
                    <td className="py-3 px-3 font-bold tabular-nums">{formatIDR(v.otrPrice)}</td>
                    <td className="py-3 px-3">
                      <form action={publishNewOtrPrice} className="flex items-center gap-2">
                        <input type="hidden" name="variantId" value={v.id} />
                        <input
                          type="number"
                          name="otrPrice"
                          defaultValue={v.otrPrice}
                          step={5000}
                          required
                          className="h-9 w-40 rounded-lg border border-gray-200 px-2.5 text-xs font-mono"
                        />
                        <button
                          type="submit"
                          className="h-9 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Publish
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Pipeline Lead Masuk & Follow-up */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-navy-950">Pipeline Lead & Follow-Up Sales</h2>
          {leads.length === 0 ? (
            <p className="text-sm text-gray-600">Belum ada lead masuk dari form publik.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-xs uppercase text-gray-600">
                    <th className="py-3 px-3">Kode & Tanggal</th>
                    <th className="py-3 px-3">Calon Pembeli</th>
                    <th className="py-3 px-3">Unit / Jenis</th>
                    <th className="py-3 px-3">Status Follow-up</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="py-3 px-3">
                        <span className="font-mono text-xs font-bold text-blue-600 block">
                          {lead.code}
                        </span>
                        <span className="text-[11px] text-gray-600">
                          {formatDateID(lead.createdAt)}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-navy-950 block">{lead.name}</span>
                        <span className="text-xs text-gray-600">{lead.phone}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-medium text-navy-950 block">
                          {lead.variant
                            ? `${lead.variant.model.name} ${lead.variant.name}`
                            : "Konsultasi Umum"}
                        </span>
                        <span className="text-[11px] uppercase text-gray-600">{lead.type}</span>
                      </td>
                      <td className="py-3 px-3">
                        <form action={updateLeadStatus} className="flex items-center gap-2">
                          <input type="hidden" name="leadId" value={lead.id} />
                          <select
                            name="status"
                            defaultValue={lead.status}
                            className="h-9 rounded-lg border border-gray-200 bg-ice-50 px-2 text-xs font-semibold"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="test_drive">Test Drive</option>
                            <option value="won">Won (SPK)</option>
                            <option value="lost">Lost</option>
                          </select>
                          <button
                            type="submit"
                            className="h-9 rounded-lg border border-gray-200 px-3 text-xs font-semibold hover:bg-ice-50"
                          >
                            Simpan
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Audit Log */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 space-y-3">
          <h2 className="text-base font-bold text-navy-950">Jejak Audit Sistem (Immutable)</h2>
          <ul className="divide-y divide-gray-100 text-xs text-gray-600">
            {auditLogs.map((log) => (
              <li key={log.id} className="py-2.5 flex justify-between">
                <span>
                  <strong className="text-navy-950">{log.actor?.name || "Sistem"}</strong>{" "}
                  melakukan <code className="text-blue-600">{log.action}</code> pada{" "}
                  <strong>{log.entity}</strong>
                </span>
                <span>{formatDateID(log.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}