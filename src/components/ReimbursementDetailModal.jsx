import { useState } from "react";
import { formatCurrency } from "../utils/formatCurrency";
import Button from "./Button";
import { ApprovalProgressLine } from "./ApprovalProgressLine";

export function ReimbursementDetailModal({
  reimbursement,
  onClose,
  onApprove,
  onReject,
}) {
  const [notes, setNotes] = useState("");

  if (!reimbursement) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-6 my-8">
        <div className="flex items-start justify-between border-b border-border pb-4">
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              Detail Pengajuan
            </span>
            <h3 className="text-xl font-bold text-slate-900">
              {reimbursement.reimbursementId}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors cursor-pointer"
            aria-label="Tutup"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Pengaju</p>
            <p className="font-medium text-slate-900">
              {reimbursement.submittedBy}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Nominal</p>
            <p className="font-bold text-primary text-base">
              {formatCurrency(reimbursement.amount)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Departemen</p>
            <p className="font-medium text-slate-900">
              {reimbursement.department}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Nomor Invoice</p>
            <p className="font-medium text-slate-900">
              {reimbursement.invoiceNumber}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Tanggal Transaksi</p>
            <p className="font-medium text-slate-900">{reimbursement.date}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Tanggal Invoice</p>
            <p className="font-medium text-slate-900">{reimbursement.invoiceDate}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Rekening Tujuan</p>
            <p className="font-medium text-slate-900">
              {reimbursement.accountType?.toUpperCase()} -{" "}
              {reimbursement.accountNumber} ({reimbursement.accountName})
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Deskripsi</p>
            <p className="font-medium text-slate-900 mt-0.5">
              {reimbursement.description}
            </p>
          </div>
        </div>

        {/* Approval Progress Line */}
        <div>
          <h4 className="text-sm font-semibold text-slate-900 mb-4">
            Alur Persetujuan (Approval Progress)
          </h4>
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5">
            <ApprovalProgressLine approvals={reimbursement.approvals} />
          </div>
        </div>

        {/* Action section for Approvers */}
        {(onApprove || onReject) && reimbursement.status === "pending" && (
          <div className="border-t border-border pt-4 space-y-3">
            <label className="block text-sm font-medium text-slate-700">
              Catatan Approval (Opsional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tambahkan catatan persetujuan atau alasan penolakan..."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              {onReject && (
                <Button
                  variant="outline"
                  className="border-red-300 text-red-600 hover:bg-red-50"
                  onClick={() => onReject(reimbursement.id, notes)}
                >
                  Tolak
                </Button>
              )}
              {onApprove && (
                <Button onClick={() => onApprove(reimbursement.id, notes)}>
                  Setujui
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReimbursementDetailModal;
