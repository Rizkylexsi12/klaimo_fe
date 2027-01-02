import { useState } from "react";
import Button from "./Button";
import PdfUpload from "./PdfUpload";
import {
  formatCurrency,
  formatIdrInput,
  handleIdrInputChange,
} from "../utils/formatCurrency";

export function ProcurementSettlementForm({ reimbursement, onSubmit }) {
  const advance = Number(reimbursement.amount) || 0;
  const [receipts, setReceipts] = useState([]);
  const [remaining, setRemaining] = useState("");
  const [settlementItems, setSettlementItems] = useState(() =>
    (reimbursement.items || [])
      .filter((item) => item.name?.trim() || Number(item.unitPrice) > 0)
      .map((item) => {
        const qty = Number(item.qty) || 0;
        const estimatedUnitPrice = Number(item.unitPrice) || 0;
        return {
          name: item.name || "-",
          qty,
          estimatedUnitPrice,
          estimatedTotal: item.totalPrice ?? qty * estimatedUnitPrice,
          actualUnitPrice: "",
        };
      })
  );
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  const hasItems = settlementItems.length > 0;
  const totalEstimated = settlementItems.reduce(
    (sum, item) => sum + item.estimatedTotal,
    0
  );
  const totalActual = settlementItems.reduce(
    (sum, item) => sum + item.qty * (Number(item.actualUnitPrice) || 0),
    0
  );
  const hasAnyActual = settlementItems.some(
    (item) => item.actualUnitPrice !== ""
  );
  const isOverAdvance = hasItems && hasAnyActual && totalActual > advance;

  const remainingNum = Number(remaining);
  const hasRemaining = remaining !== "" && !Number.isNaN(remainingNum);
  const spent = hasItems
    ? hasAnyActual
      ? totalActual
      : null
    : hasRemaining
    ? advance - remainingNum
    : null;
  const remainingDisplay = hasItems
    ? hasAnyActual
      ? Math.max(advance - totalActual, 0)
      : null
    : hasRemaining
    ? remainingNum
    : null;

  const handleActualPriceChange = (index, value) => {
    setSettlementItems((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, actualUnitPrice: value } : item
      )
    );
    if (error) setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (receipts.length === 0) {
      setError("Upload at least 1 receipt (PDF/JPG/PNG)");
      return;
    }

    if (hasItems) {
      const allFilled = settlementItems.every(
        (item) => item.actualUnitPrice !== ""
      );
      if (!allFilled) {
        setError("Please enter the actual price for all items");
        return;
      }
      setError("");

      onSubmit(reimbursement.id, {
        receipts: receipts.map((f) => ({
          name: f.name,
          size: f.size,
          url: URL.createObjectURL(f),
        })),
        items: settlementItems.map((item) => {
          const actualUnitPrice = Number(item.actualUnitPrice) || 0;
          return {
            name: item.name,
            qty: item.qty,
            estimatedUnitPrice: item.estimatedUnitPrice,
            estimatedTotal: item.estimatedTotal,
            actualUnitPrice,
            actualTotal: item.qty * actualUnitPrice,
          };
        }),
        spentAmount: totalActual,
        remainingAmount: Math.max(advance - totalActual, 0),
        excessAmount: Math.max(totalActual - advance, 0),
        notes,
        reportedAt: new Date().toISOString(),
      });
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
          Cash advance funds have been approved. Report usage by entering actual
          item prices and uploading receipts.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Receipts / Proof of Purchase (PDF/JPG/PNG) <span className="text-red-500">*</span>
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

      {hasItems ? (
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-700">
            Item Actual Prices <span className="text-red-500">*</span>
          </label>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2.5 w-10 text-center">No</th>
                  <th className="px-3 py-2.5 min-w-[140px]">Item Name</th>
                  <th className="px-3 py-2.5 w-16 text-center">Qty</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    Estimated Price
                  </th>
                  <th className="px-3 py-2.5 min-w-[130px]">Actual Price</th>
                  <th className="px-3 py-2.5 text-right whitespace-nowrap">
                    Actual Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {settlementItems.map((item, idx) => {
                  const actualTotal =
                    item.qty * (Number(item.actualUnitPrice) || 0);
                  return (
                    <tr key={idx}>
                      <td className="px-3 py-2 text-center text-slate-500 font-medium">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2 text-slate-900">{item.name}</td>
                      <td className="px-3 py-2 text-center text-slate-700">
                        {item.qty}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-500 whitespace-nowrap">
                        {formatCurrency(item.estimatedUnitPrice)}
                      </td>
                      <td className="px-2 py-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={formatIdrInput(item.actualUnitPrice)}
                          onChange={(e) =>
                            handleIdrInputChange(e, (val) =>
                              handleActualPriceChange(idx, val)
                            )
                          }
                          placeholder="0"
                          className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-right focus:border-indigo-600 focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-slate-900 whitespace-nowrap">
                        {item.actualUnitPrice !== ""
                          ? formatCurrency(actualTotal)
                          : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  <td
                    colSpan={3}
                    className="px-3 py-2.5 text-right font-semibold text-slate-700"
                  >
                    Total
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold text-slate-600 whitespace-nowrap">
                    <span className="block text-[10px] font-medium text-slate-400">
                      Estimated
                    </span>
                    {formatCurrency(totalEstimated)}
                  </td>
                  <td className="px-3 py-2.5" />
                  <td className="px-3 py-2.5 text-right font-bold text-slate-900 whitespace-nowrap">
                    <span className="block text-[10px] font-medium text-slate-400">
                      Actual
                    </span>
                    {hasAnyActual ? formatCurrency(totalActual) : "-"}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Remaining Amount to Return (IDR){" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={formatIdrInput(remaining)}
            onChange={(e) => handleIdrInputChange(e, setRemaining)}
            placeholder="Enter 0 if no remaining balance"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
          />
        </div>
      )}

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
          <p className="text-slate-500">
            {isOverAdvance ? "Over Advance" : "Remaining Returned"}
          </p>
          <p
            className={`font-bold mt-0.5 ${
              isOverAdvance ? "text-red-600" : "text-emerald-700"
            }`}
          >
            {isOverAdvance
              ? formatCurrency(totalActual - advance)
              : remainingDisplay !== null
              ? formatCurrency(remainingDisplay)
              : "-"}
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
