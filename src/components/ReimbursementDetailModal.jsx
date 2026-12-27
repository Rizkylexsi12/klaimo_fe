import { useState } from "react";
import { formatCurrency } from "../utils/formatCurrency";
import Button from "./Button";
import { ReimbursementPrint } from "./ReimbursementPrint";
import { ApprovalProgressLine } from "./ApprovalProgressLine";
import { ProcurementSettlementForm } from "./ProcurementSettlementForm";
import PdfUpload from "./PdfUpload";

export function ReimbursementDetailModal({
  reimbursement,
  onClose,
  onApprove,
  onReject,
  onSettle,
}) {
  const [notes, setNotes] = useState("");
  const [approvalFile, setApprovalFile] = useState(null);

  if (!reimbursement) return null;

  const isProcurement = reimbursement.type === "procurement";
  const settlement = reimbursement.settlement;

  return (
    <>
      {reimbursement.status === "approved" && (
        <ReimbursementPrint reimbursement={reimbursement} />
      )}
      <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-card border border-border rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
          <div className="shrink-0 flex items-start justify-between border-b border-border px-6 py-4">
            <div>
              <span className="text-xs font-medium text-muted-foreground">
                {isProcurement ? "Procurement Details" : "Request Details"}
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                {reimbursement.reimbursementId}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {reimbursement.status === "approved" && (
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-4 h-4"
                  >
                    <path d="M6 9V2h12v7" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect width="12" height="8" x="6" y="14" />
                  </svg>
                  Print
                </button>
              )}
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors cursor-pointer"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Submitted By</p>
                <p className="font-medium text-slate-900">
                  {reimbursement.submittedBy}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">
                  {isProcurement ? "Requested Funds" : "Amount"}
                </p>
                <p className="font-bold text-primary text-base">
                  {formatCurrency(reimbursement.amount)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Department</p>
                <p className="font-medium text-slate-900">
                  {reimbursement.department}
                </p>
              </div>
              {isProcurement ? (
                <div>
                  <p className="text-muted-foreground">Due Date</p>
                  <p className="font-medium text-slate-900">
                    {reimbursement.neededDate || "-"}
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-muted-foreground">Invoice Number</p>
                    <p className="font-medium text-slate-900">
                      {reimbursement.invoiceNumber}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Transaction Date</p>
                    <p className="font-medium text-slate-900">{reimbursement.date}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Invoice Date</p>
                    <p className="font-medium text-slate-900">{reimbursement.invoiceDate}</p>
                  </div>
                </>
              )}
              <div>
                <p className="text-muted-foreground">Destination Account</p>
                <p className="font-medium text-slate-900">
                  {reimbursement.accountType?.toUpperCase()} -{" "}
                  {reimbursement.accountNumber} ({reimbursement.accountName})
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Description</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {reimbursement.description}
                </p>
              </div>
              {reimbursement.attachment && (
                <div>
                  <p className="text-muted-foreground">Attachment</p>
                  <a
                    href={reimbursement.attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-indigo-600 hover:text-indigo-500 break-all"
                  >
                    {reimbursement.attachment.name}
                  </a>
                </div>
              )}
            </div>

            {/* Procurement: laporan penggunaan dana */}
            {isProcurement && reimbursement.status === "approved" && (
              settlement ? (
                <div className="border border-emerald-200 bg-emerald-50/60 rounded-2xl p-4 space-y-3">
                  <h4 className="text-sm font-semibold text-slate-900">
                    Fund Usage Report
                  </h4>
                  <div className="grid grid-cols-3 gap-3 text-center text-xs">
                    <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                      <p className="text-slate-500">Funds Received</p>
                      <p className="font-bold text-slate-900 mt-0.5">
                        {formatCurrency(reimbursement.amount)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                      <p className="text-slate-500">Amount Spent</p>
                      <p className="font-bold text-slate-900 mt-0.5">
                        {formatCurrency(settlement.spentAmount)}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white border border-slate-200 p-2.5">
                      <p className="text-slate-500">Remaining Returned</p>
                      <p className="font-bold text-emerald-700 mt-0.5">
                        {formatCurrency(settlement.remainingAmount)}
                      </p>
                    </div>
                  </div>
                  <ul className="text-sm space-y-1">
                    {settlement.receipts.map((f, idx) => (
                      <li key={`${f.name}-${idx}`}>
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-indigo-600 hover:text-indigo-500 break-all"
                        >
                          Receipt {idx + 1}: {f.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                  {settlement.notes && (
                    <p className="text-xs text-slate-600 italic">
                      &ldquo;{settlement.notes}&rdquo;
                    </p>
                  )}
                </div>
              ) : onSettle ? (
                <ProcurementSettlementForm
                  reimbursement={reimbursement}
                  onSubmit={onSettle}
                />
              ) : (
                <p className="text-xs rounded-xl bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3">
                  Waiting for requester to submit fund usage report.
                </p>
              )
            )}

            {/* Approval Progress Line */}
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-4">
                Approval Progress
              </h4>
              <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5">
                <ApprovalProgressLine approvals={reimbursement.approvals} />
              </div>
            </div>

            {/* Action section for Approvers */}
            {(onApprove || onReject) && reimbursement.status === "pending" && (
              <div className="border-t border-border pt-4 space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                  Approval Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add approval notes or rejection reason..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
                <PdfUpload
                  label="Document Attachment (PDF, Optional)"
                  file={approvalFile}
                  onChange={setApprovalFile}
                />
                <div className="flex justify-end gap-2">
                  {onReject && (
                    <Button
                      variant="outline"
                      className="border-red-300 text-red-600 hover:bg-red-50"
                      onClick={() => onReject(reimbursement.id, notes, approvalFile)}
                    >
                      Reject
                    </Button>
                  )}
                  {onApprove && (
                    <Button onClick={() => onApprove(reimbursement.id, notes, approvalFile)}>
                      Approve
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default ReimbursementDetailModal;
