import { createPortal } from "react-dom";
import { formatCurrency } from "../utils/formatCurrency";

const CATEGORY_LABELS = {
  transport: "Transportasi",
  office: "Perlengkapan Kantor",
  meals: "Konsumsi / Meals",
  medical: "Kesehatan / Medis",
  other: "Lainnya",
};

const TYPE_LABELS = {
  operational: "Operasional",
  entertainment: "Entertainment",
  project: "Kebutuhan Proyek",
};

const PT_LABELS = {
  "pt-klaimo-indonesia": "PT Klaimo Indonesia",
  "pt-klaimo-digital": "PT Klaimo Digital",
};

const DEPARTMENT_LABELS = {
  "marketing-sales": "Marketing & Sales",
  "hr-ga": "HR & GA",
  "admin-finance": "Admin & Finance",
};

const ACCOUNT_LABELS = {
  rekening: "Transfer Rekening Bank",
  va: "Virtual Account",
  cash: "Tunai",
};

function formatDate(value, withTime = false) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

function Row({ label, children }) {
  return (
    <tr>
      <td className="py-1.5 pr-4 align-top text-slate-500 w-44">{label}</td>
      <td className="py-1.5 pr-2 align-top w-3 text-slate-500">:</td>
      <td className="py-1.5 align-top font-medium text-slate-900">
        {children || "-"}
      </td>
    </tr>
  );
}

export function ReimbursementPrint({ reimbursement }) {
  if (!reimbursement) return null;

  const r = reimbursement;
  const company = PT_LABELS[r.underPT] || r.underPT;
  const isCash = r.accountType === "cash";
  const approvals = r.approvals || [];
  const finalApproval = approvals[approvals.length - 1];
  const isProcurement = r.type === "procurement";
  const settlement = r.settlement;

  return createPortal(
    <div id="print-area" className="print-area hidden print:block bg-white text-slate-900 text-[12px] leading-relaxed">
      {/* Header */}
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">{company}</h1>
          <p className="text-slate-500">Sistem Pengajuan Penggantian Biaya Klaimo</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">
            Nomor Dokumen
          </p>
          <p className="text-base font-bold">{r.reimbursementId}</p>
        </div>
      </div>

      {/* Title */}
      <div className="text-center my-6">
        <h2 className="text-lg font-extrabold tracking-wide uppercase">
          {isProcurement ? "Bukti Pencairan Dana Pengadaan" : "Bukti Penggantian Biaya"}
        </h2>
        <span className="inline-block mt-2 border-2 border-emerald-600 text-emerald-700 font-bold uppercase tracking-widest text-[11px] px-4 py-1 rounded">
          Disetujui
        </span>
      </div>

      {/* Detail */}
      <section className="mb-5">
        <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
          Informasi Pengajuan
        </h3>
        <table className="w-full">
          <tbody>
            <Row label="Diajukan oleh">{r.submittedBy}</Row>
            <Row label="Tanggal Pengajuan">
              {formatDate(r.submittedDate || r.date)}
            </Row>
            <Row label="Perusahaan">{company}</Row>
            <Row label="Departemen">
              {DEPARTMENT_LABELS[r.department] || r.department}
            </Row>
            <Row label="Kategori">
              {CATEGORY_LABELS[r.category] || r.category}
            </Row>
            <Row label="Tipe Pengeluaran">
              {TYPE_LABELS[r.typeExpense] || r.typeExpense}
            </Row>
            <Row label="Tanggal Transaksi">{formatDate(r.date)}</Row>
            {isProcurement ? (
              <Row label="Tanggal Dibutuhkan">{formatDate(r.neededDate)}</Row>
            ) : (
              <>
                <Row label="Nomor Invoice">{r.invoiceNumber}</Row>
                <Row label="Tanggal Invoice">{formatDate(r.invoiceDate)}</Row>
              </>
            )}
            <Row label="Deskripsi">{r.description}</Row>
            {r.attachment && <Row label="Lampiran">{r.attachment.name}</Row>}
          </tbody>
        </table>
      </section>

      {/* Amount */}
      <section className="mb-5 border-2 border-slate-900 rounded px-4 py-3 flex items-center justify-between">
        <span className="font-bold uppercase text-[11px] tracking-wider">
          {isProcurement ? "Total Dana Disetujui" : "Total Penggantian"}
        </span>
        <span className="text-xl font-extrabold">
          {formatCurrency(r.amount)}
        </span>
      </section>

      {/* Payment */}
      <section className="mb-5">
        <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
          Pembayaran
        </h3>
        <table className="w-full">
          <tbody>
            <Row label="Metode">{ACCOUNT_LABELS[r.accountType] || r.accountType}</Row>
            {!isCash && <Row label="Nomor Rekening / VA">{r.accountNumber}</Row>}
            <Row label="Nama Penerima">{r.accountName}</Row>
          </tbody>
        </table>
      </section>

      {/* Settlement (pengadaan) */}
      {isProcurement && (
        <section className="mb-5 break-inside-avoid">
          <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
            Laporan Penggunaan Dana
          </h3>
          {settlement ? (
            <table className="w-full">
              <tbody>
                <Row label="Dana Diterima">{formatCurrency(r.amount)}</Row>
                <Row label="Dana Terpakai">
                  {formatCurrency(settlement.spentAmount)}
                </Row>
                <Row label="Sisa Dikembalikan">
                  {formatCurrency(settlement.remainingAmount)}
                </Row>
                <Row label="Bon Terlampir">
                  {settlement.receipts.map((f) => f.name).join(", ")}
                </Row>
                <Row label="Tanggal Laporan">
                  {formatDate(settlement.reportedAt, true)}
                </Row>
                {settlement.notes && <Row label="Catatan">{settlement.notes}</Row>}
              </tbody>
            </table>
          ) : (
            <p className="text-slate-500 italic py-1.5">
              Laporan penggunaan dana belum disampaikan.
            </p>
          )}
        </section>
      )}

      {/* Approval history */}
      <section className="mb-6 break-inside-avoid">
        <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
          Riwayat Persetujuan
        </h3>
        <table className="w-full border-collapse mt-1">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className="border border-slate-300 px-2 py-1.5">Tahap</th>
              <th className="border border-slate-300 px-2 py-1.5">Approver</th>
              <th className="border border-slate-300 px-2 py-1.5">Waktu</th>
              <th className="border border-slate-300 px-2 py-1.5">Catatan</th>
            </tr>
          </thead>
          <tbody>
            {approvals.map((a) => (
              <tr key={a.role}>
                <td className="border border-slate-300 px-2 py-1.5 font-medium">
                  {a.label}
                </td>
                <td className="border border-slate-300 px-2 py-1.5">
                  {a.approver || "-"}
                </td>
                <td className="border border-slate-300 px-2 py-1.5">
                  {formatDate(a.approvedAt, true)}
                </td>
                <td className="border border-slate-300 px-2 py-1.5">
                  {a.notes || "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Signatures */}
      <section className="break-inside-avoid">
        <div
          className="grid gap-3 text-center"
          style={{
            gridTemplateColumns: `repeat(${approvals.length + 1}, minmax(0, 1fr))`,
          }}
        >
          <div>
            <p className="text-slate-500">Pengaju</p>
            <div className="h-20" />
            <p className="border-t border-slate-900 pt-1 font-semibold">
              {r.submittedBy}
            </p>
          </div>
          {approvals.map((a) => (
            <div key={a.role}>
              <p className="text-slate-500">{a.label}</p>
              <div className="h-20 flex items-center justify-center">
                <span className="text-emerald-700 border border-emerald-600 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider -rotate-6">
                  Approved
                </span>
              </div>
              <p className="border-t border-slate-900 pt-1 font-semibold">
                {a.approver || "-"}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <div className="mt-8 pt-3 border-t border-slate-300 text-[10px] text-slate-500 flex justify-between">
        <span>
          Dokumen ini dibuat otomatis oleh sistem Klaimo
          {finalApproval?.approvedAt
            ? ` • Disetujui penuh pada ${formatDate(finalApproval.approvedAt, true)}`
            : ""}
        </span>
        <span>Dicetak: {formatDate(new Date().toISOString(), true)}</span>
      </div>
    </div>,
    document.body
  );
}

export default ReimbursementPrint;
