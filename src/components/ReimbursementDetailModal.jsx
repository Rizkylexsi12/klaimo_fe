import { useState } from "react";
import { formatCurrency } from "../utils/formatCurrency";
import Button from "./Button";
import { ReimbursementPrint } from "./ReimbursementPrint";
import { ApprovalProgressLine } from "./ApprovalProgressLine";
import { ProcurementSettlementForm } from "./ProcurementSettlementForm";
import PdfUpload from "./PdfUpload";

const ACCOUNT_TYPE_LABELS = {
  rekening: "Bank Account",
  va: "Virtual Account",
  cash: "Cash",
};

export function ReimbursementDetailModal({
  reimbursement,
  onClose,
  onApprove,
  onReject,
  onSettle,
}) {
  const today = new Date().toISOString().split("T")[0];
  const [notes, setNotes] = useState("");
  const [approvalFile, setApprovalFile] = useState(null);
  const [approvalFileError, setApprovalFileError] = useState("");
  const [paymentDate, setPaymentDate] = useState(today);
  const [paymentDateError, setPaymentDateError] = useState("");

  if (!reimbursement) return null;

  const currentApproval = reimbursement.approvals?.find(
    (a) => a.status === "current"
  );
  const isCashierStage =
    currentApproval?.role === "cashier_tunai" ||
    currentApproval?.role === "cashier_non_tunai";

  const handleApproveClick = () => {
    if (isCashierStage) {
      let hasError = false;
      if (!paymentDate) {
        setPaymentDateError("Payment date is required");
        hasError = true;
      }
      if (!approvalFile) {
        setApprovalFileError("Proof of transfer (PDF/JPG/PNG) is required");
        hasError = true;
      }
      if (hasError) return;
    }
    onApprove(
      reimbursement.id,
      notes,
      approvalFile,
      isCashierStage ? paymentDate : undefined
    );
  };

  const isProcurement = reimbursement.type === "procurement";
  const isCashAdvance = reimbursement.type === "cash-advance";
  const settlement = reimbursement.settlement;
  const items = (reimbursement.items || []).filter(
    (item) => item.name?.trim() || Number(item.unitPrice) > 0
  );
  const itemsTotal = items.reduce(
    (sum, item) =>
      sum + (item.totalPrice ?? (Number(item.qty) || 0) * (Number(item.unitPrice) || 0)),
    0
  );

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
                {isProcurement
                  ? "Procurement Details"
                  : isCashAdvance
                  ? "Cash Advance Details"
                  : "Request Details"}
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
                  {isProcurement
                    ? "Vendor Payment"
                    : isCashAdvance
                    ? "Requested Funds"
                    : "Amount"}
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
                <>
                  <div>
                    <p className="text-muted-foreground">Vendor Name</p>
                    <p className="font-medium text-slate-900">
                      {reimbursement.vendorName || "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Due Date</p>
                    <p className="font-medium text-slate-900">
                      {reimbursement.neededDate || "-"}
                    </p>
                  </div>
                </>
              ) : isCashAdvance ? (
                <div>
                  <p className="text-muted-foreground">Date Needed</p>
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
                <p className="text-muted-foreground">Payment Method</p>
                <p className="font-medium text-slate-900">
                  {ACCOUNT_TYPE_LABELS[reimbursement.accountType] ||
                    reimbursement.accountType ||
                    "-"}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Destination Account</p>
                <p className="font-medium text-slate-900">
                  {reimbursement.accountType === "cash"
                    ? reimbursement.accountName || "-"
                    : `${reimbursement.bankName
                      ? `${reimbursement.bankName.toUpperCase()} - `
                      : ""
                    }${reimbursement.accountNumber} (${reimbursement.accountName
                    })`}
                </p>
              </div>
              {reimbursement.paymentDate && (
                <div>
                  <p className="text-muted-foreground">Payment Date</p>
                  <p className="font-medium text-slate-900">
                    {reimbursement.paymentDate}
                  </p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground">Description</p>
                <p className="font-medium text-slate-900 mt-0.5">
                  {reimbursement.description}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Attachment</p>
                {reimbursement.attachment ? (
                  <a
                    href={reimbursement.attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-indigo-600 hover:text-indigo-500 break-all"
                  >
                    {reimbursement.attachment.name}
                  </a>
                ) : (
                  <p className="font-medium text-slate-900">-</p>
                )}
              </div>
            </div>

            {/* Item Details */}
            {items.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-3">
                  Item Details
                </h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2.5 w-10 text-center">No</th>
                        <th className="px-3 py-2.5">Item Name</th>
                        <th className="px-3 py-2.5 w-16 text-center">Qty</th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">
                          {isCashAdvance ? "Estimated Price" : "Unit Price"}
                        </th>
                        <th className="px-3 py-2.5 text-right whitespace-nowrap">
                          {isCashAdvance ? "Estimated Total" : "Total Price"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {items.map((item, idx) => {
                        const rowTotal =
                          item.totalPrice ??
                          (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                        return (
                          <tr key={idx}>
                            <td className="px-3 py-2 text-center text-slate-500 font-medium">
                              {idx + 1}
                            </td>
                            <td className="px-3 py-2 text-slate-900">
                              {item.name || "-"}
                            </td>
                            <td className="px-3 py-2 text-center text-slate-700">
                              {item.qty || 0}
                            </td>
                            <td className="px-3 py-2 text-right text-slate-700 whitespace-nowrap">
                              {formatCurrency(item.unitPrice)}
                            </td>
                            <td className="px-3 py-2 text-right font-medium text-slate-900 whitespace-nowrap">
                              {formatCurrency(rowTotal)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200">
                      <tr>
                        <td
                          colSpan={4}
                          className="px-3 py-2.5 text-right font-semibold text-slate-700"
                        >
                          Total
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-900 whitespace-nowrap">
                          {formatCurrency(itemsTotal)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* Cash Advance: laporan penggunaan dana */}
            {isCashAdvance && reimbursement.status === "approved" && (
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
                      <p className="text-slate-500">
                        {settlement.excessAmount > 0
                          ? "Over Advance"
                          : "Remaining Returned"}
                      </p>
                      <p
                        className={`font-bold mt-0.5 ${
                          settlement.excessAmount > 0
                            ? "text-red-600"
                            : "text-emerald-700"
                        }`}
                      >
                        {formatCurrency(
                          settlement.excessAmount > 0
                            ? settlement.excessAmount
                            : settlement.remainingAmount
                        )}
                      </p>
                    </div>
                  </div>
                  {Array.isArray(settlement.items) &&
                    settlement.items.length > 0 && (
                      <div className="overflow-x-auto rounded-xl border border-emerald-200/80 bg-white">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                            <tr>
                              <th className="px-3 py-2 w-10 text-center">No</th>
                              <th className="px-3 py-2">Item Name</th>
                              <th className="px-3 py-2 w-14 text-center">Qty</th>
                              <th className="px-3 py-2 text-right whitespace-nowrap">
                                Est. Price
                              </th>
                              <th className="px-3 py-2 text-right whitespace-nowrap">
                                Actual Price
                              </th>
                              <th className="px-3 py-2 text-right whitespace-nowrap">
                                Actual Total
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {settlement.items.map((item, idx) => (
                              <tr key={idx}>
                                <td className="px-3 py-2 text-center text-slate-500 font-medium">
                                  {idx + 1}
                                </td>
                                <td className="px-3 py-2 text-slate-900">
                                  {item.name || "-"}
                                </td>
                                <td className="px-3 py-2 text-center text-slate-700">
                                  {item.qty}
                                </td>
                                <td className="px-3 py-2 text-right text-slate-500 whitespace-nowrap">
                                  {formatCurrency(item.estimatedUnitPrice)}
                                </td>
                                <td className="px-3 py-2 text-right text-slate-700 whitespace-nowrap">
                                  {formatCurrency(item.actualUnitPrice)}
                                </td>
                                <td className="px-3 py-2 text-right font-medium text-slate-900 whitespace-nowrap">
                                  {formatCurrency(item.actualTotal)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot className="bg-slate-50 border-t border-slate-200">
                            <tr>
                              <td
                                colSpan={5}
                                className="px-3 py-2 text-right font-semibold text-slate-700"
                              >
                                Total
                              </td>
                              <td className="px-3 py-2 text-right font-bold text-slate-900 whitespace-nowrap">
                                {formatCurrency(settlement.spentAmount)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    )}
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
                {isCashierStage && (
                  <div>
                    <label
                      htmlFor="cashier-payment-date"
                      className="block text-sm font-medium text-slate-700 mb-1.5"
                    >
                      Payment Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="cashier-payment-date"
                      type="date"
                      value={paymentDate}
                      onChange={(e) => {
                        setPaymentDate(e.target.value);
                        if (paymentDateError) setPaymentDateError("");
                      }}
                      className="w-full h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                    {paymentDateError && (
                      <p className="text-xs text-red-500 mt-1">
                        {paymentDateError}
                      </p>
                    )}
                  </div>
                )}
                <div>
                  <PdfUpload
                    label={
                      isCashierStage
                        ? "Proof of Transfer (PDF/JPG/PNG)"
                        : "Document Attachment (PDF/JPG/PNG, Optional)"
                    }
                    required={isCashierStage}
                    file={approvalFile}
                    onChange={(file) => {
                      setApprovalFile(file);
                      if (file && approvalFileError) setApprovalFileError("");
                    }}
                  />
                  {approvalFileError && (
                    <p className="text-xs text-red-500 mt-1.5">
                      {approvalFileError}
                    </p>
                  )}
                </div>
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
                    <Button onClick={handleApproveClick}>Approve</Button>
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
