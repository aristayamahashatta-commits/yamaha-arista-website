// components/product/credit-programs-table.tsx
import Link from "next/link";
import { formatIDR, formatDateID } from "@/lib/utils";
import { buildWhatsAppUrl } from "@/lib/wa/deeplink";
import { Calculator, MessageCircle } from "lucide-react";
import type { CatalogVariantDTO } from "@/lib/pricing/queries";

export function CreditProgramsTable({
  modelName,
  variant,
}: {
  modelName: string;
  variant: CatalogVariantDTO;
}) {
  if (variant.programs.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-center">
        <p className="text-sm text-gray-600">
          Belum ada program promo khusus untuk varian ini. Gunakan mode simulasi bebas untuk menghitung estimasi cicilan.
        </p>
        <Link
          href={`/simulator?variant=${variant.id}`}
          className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white"
        >
          <Calculator className="h-4 w-4" />
          Buka Simulator Bebas
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 bg-navy-950 text-xs font-semibold uppercase tracking-wider text-gray-200">
              <th scope="col" className="py-3.5 px-4">Leasing & Nama Program</th>
              <th scope="col" className="py-3.5 px-4 text-right">DP Murni</th>
              <th scope="col" className="py-3.5 px-4 text-right">TDP Bayar</th>
              <th scope="col" className="py-3.5 px-4 text-center">Tenor</th>
              <th scope="col" className="py-3.5 px-4 text-right">Angsuran / Bln</th>
              <th scope="col" className="py-3.5 px-4 text-right">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {variant.programs.map((prog) => {
              const netDp = Math.max(0, prog.dpAmount - prog.discountAmount);
              const tdp =
                netDp +
                prog.adminFee +
                prog.insuranceAmount +
                (prog.isAddm ? prog.monthlyAmount : 0);

              const waUrl = buildWhatsAppUrl({
                modelName,
                variantName: variant.name,
                otrPrice: variant.otrPrice,
                leasingName: prog.leasingShortName,
                programName: prog.name,
                dpAmount: netDp,
                tenor: prog.tenor,
                monthlyAmount: prog.monthlyAmount,
                intent: "simulasi",
              });

              return (
                <tr key={prog.id} className="hover:bg-ice-50/70">
                  <td className="py-4 px-4">
                    <span className="inline-flex rounded bg-blue-600/10 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                      {prog.leasingShortName}
                    </span>
                    <p className="mt-1 font-semibold text-navy-950">{prog.name}</p>
                    <span className="text-[11px] text-gray-600">
                      Skema {prog.isAddm ? "ADDM" : "ADDB"} · Berlaku s.d.{" "}
                      {formatDateID(prog.validTo)}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right tabular-nums">
                    <span className="font-medium text-navy-950">
                      {formatIDR(netDp)}
                    </span>
                    {prog.discountAmount > 0 && (
                      <span className="block text-[11px] text-success font-medium">
                        Hemat {formatIDR(prog.discountAmount)}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right font-semibold text-navy-950 tabular-nums">
                    {formatIDR(tdp)}
                  </td>
                  <td className="py-4 px-4 text-center font-semibold text-navy-900 tabular-nums">
                    {prog.tenor}x
                  </td>
                  <td className="py-4 px-4 text-right font-extrabold text-base text-blue-600 tabular-nums">
                    {formatIDR(prog.monthlyAmount)}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/simulator?variant=${variant.id}&program=${prog.id}`}
                        className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-navy-950 hover:bg-ice-50"
                      >
                        <Calculator className="h-3.5 w-3.5 text-blue-600" />
                        <span>Rincian</span>
                      </Link>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Ambil</span>
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-600">
        *Tabel program kredit resmi di atas dirender sebagai HTML semantik dan dapat disalin. Nilai TDP sudah memperhitungkan potongan promo serta angsuran pertama (ADDM).
      </p>
    </div>
  );
}