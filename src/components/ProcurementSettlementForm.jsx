import { useState } from "react";
import Button from "./Button";
import PdfUpload from "./PdfUpload";
import { formatCurrency } from "../utils/formatCurrency";

export function ProcurementSettlementForm({ reimbursement, onSubmit }) {
  const advance = Number(reimbursement.amount) || 0;
  const [receipts, setReceipts] = useState([]);
  const [remaining, setRemaining] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const remainingNum = Number(remaining);
  const hasRemaining = remaining !== "" && !Number.isNaN(remainingNum);
  const spent = hasRemaining ? advance - remainingNum : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (receipts.length === 0) {
      setError("Upload at least 1 receipt (PDF)");
      return;
    }
    if (!hasRemaining || remainingNum < 0 || remainingNum > advance) {
      setError(
        `Remaining amount must be between Rp 0 and ${formatCurrency(advance)}`
      );
      return;
    }
    setError("");

    onSubmit(reimbursement.id, {
      receipts: receipts.map((f) => ({
        name: f.name,
        size: f.size,
        url: URL.createObjectURL(f),
      })),
      spentAmount: advance - remainingNum,
      remainingAmount: remainingNum,
      notes,
      reportedAt: new Date().toISOString(),
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-amber-200 bg-amber-50/60 rounded-2xl p-4 space-y-4"
    >
      <div>
        <h4 className="text-sm font-semibold text-slate-900">
          Fund Usage Report
        </h4>
        <p className="text-xs text-slate-600 mt-0.5">
          Procurement funds have been approved. Report usage by uploading
          receipts and entering any remaining amount to be returned.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Receipts / Proof of Purchase (PDF) <span className="text-red-500">*</span>
        </label>

        {receipts.length > 0 && (
          <ul className="space-y-2 mb-2">
            {receipts.map((f, idx) => (
              <li
                key={`${f.name}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-300 bg-white px-3.5 py-2"
              >
                <span className="text-sm text-slate-900 truncate">
                  {f.name}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setReceipts((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="shrink-0 text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <PdfUpload
          file={null}
          onChange={(f) => {
            if (f) {
              setReceipts((prev) => [...prev, f]);
              setError("");
            }
          }}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Remaining Amount to Return (IDR){" "}
          <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          min="0"
          max={advance}
          value={remaining}
          onChange={(e) => setRemaining(e.target.value)}
          placeholder="Enter 0 if no remaining balance"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
        />
      </div>

      <div className="grid grid-cols-3 gap-3 text-center text-xs">
        <div className="rounded-xl bg-white border border-slate-200 p-2.5">
          <p className="text-slate-500">Funds Received</p>
          <p className="font-bold text-slate-900 mt-0.5">
            {formatCurrency(advance)}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-2.5">
          <p className="text-slate-500">Amount Spent</p>
          <p className="font-bold text-slate-900 mt-0.5">
            {spent !== null && spent >= 0 ? formatCurrency(spent) : "-"}
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 p-2.5">
          <p className="text-slate-500">Remaining Returned</p>
          <p className="font-bold text-emerald-700 mt-0.5">
            {hasRemaining ? formatCurrency(remainingNum) : "-"}
          </p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Notes (optional)
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Additional notes on fund usage..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
        />
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <div className="flex justify-end">
        <Button type="submit">Submit Report</Button>
      </div>
    </form>
  );
}

export default ProcurementSettlementForm;
