import { createPortal } from "react-dom";
import { formatCurrency } from "../utils/formatCurrency";

const CATEGORY_LABELS = {
  transport: "Transport",
  office: "Office Supplies",
  meals: "Meals & Beverages",
  medical: "Medical",
  other: "Other",
};

const TYPE_LABELS = {
  operational: "Operational",
  entertainment: "Entertainment",
  project: "Project Expense",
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
  rekening: "Bank Transfer",
  va: "Virtual Account",
  cash: "Cash",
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
  const isCashAdvance = r.type === "cash-advance";
  const settlement = r.settlement;

  return createPortal(
    <div id="print-area" className="print-area hidden print:block bg-white text-slate-900 text-[12px] leading-relaxed">
      {/* Header */}
      <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">{company}</h1>
          <p className="text-slate-500">Klaimo Expense Reimbursement System</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-widest text-slate-500">
            Document Number
          </p>
          <p className="text-base font-bold">{r.reimbursementId}</p>
        </div>
      </div>

      {/* Title */}
      <div className="text-center my-6">
        <h2 className="text-lg font-extrabold tracking-wide uppercase">
          {isProcurement
            ? "Procurement Payment Voucher"
            : isCashAdvance
            ? "Cash Advance Disbursement Voucher"
            : "Expense Reimbursement Voucher"}
        </h2>
        <span className="inline-block mt-2 border-2 border-emerald-600 text-emerald-700 font-bold uppercase tracking-widest text-[11px] px-4 py-1 rounded">
          Approved
        </span>
      </div>

      {/* Detail */}
      <section className="mb-5">
        <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
          Request Information
        </h3>
        <table className="w-full">
          <tbody>
            <Row label="Submitted By">{r.submittedBy}</Row>
            <Row label="Submission Date">
              {formatDate(r.submittedDate || r.date)}
            </Row>
            <Row label="Company">{company}</Row>
            <Row label="Department">
              {DEPARTMENT_LABELS[r.department] || r.department}
            </Row>
            <Row label="Category">
              {CATEGORY_LABELS[r.category] || r.category}
            </Row>
            <Row label="Expense Type">
              {TYPE_LABELS[r.typeExpense] || r.typeExpense}
            </Row>
            <Row label="Transaction Date">{formatDate(r.date)}</Row>
            {isProcurement ? (
              <>
                <Row label="Vendor Name">{r.vendorName || "-"}</Row>
                <Row label="Due Date">{formatDate(r.neededDate)}</Row>
              </>
            ) : isCashAdvance ? (
              <Row label="Date Needed">{formatDate(r.neededDate)}</Row>
            ) : (
              <>
                <Row label="Invoice Number">{r.invoiceNumber}</Row>
                <Row label="Invoice Date">{formatDate(r.invoiceDate)}</Row>
              </>
            )}
            <Row label="Description">{r.description}</Row>
            {r.attachment && <Row label="Attachment">{r.attachment.name}</Row>}
          </tbody>
        </table>
      </section>

      {/* Amount */}
      <section className="mb-5 border-2 border-slate-900 rounded px-4 py-3 flex items-center justify-between">
        <span className="font-bold uppercase text-[11px] tracking-wider">
          {isProcurement
            ? "Total Vendor Payment"
            : isCashAdvance
            ? "Total Approved Funds"
            : "Total Reimbursement"}
        </span>
        <span className="text-xl font-extrabold">
          {formatCurrency(r.amount)}
        </span>
      </section>

      {/* Payment */}
      <section className="mb-5">
        <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
          Payment Details
        </h3>
        <table className="w-full">
          <tbody>
            <Row label="Method">{ACCOUNT_LABELS[r.accountType] || r.accountType}</Row>
            {!isCash && (
              <Row label="Bank Name">
                {r.bankName ? r.bankName.toUpperCase() : "-"}
              </Row>
            )}
            {!isCash && <Row label="Account Number">{r.accountNumber}</Row>}
            <Row label="Recipient Name">{r.accountName}</Row>
            {r.paymentDate && (
              <Row label="Payment Date">{formatDate(r.paymentDate)}</Row>
            )}
          </tbody>
        </table>
      </section>

      {/* Settlement (cash advance) */}
      {isCashAdvance && (
        <section className="mb-5 break-inside-avoid">
          <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
            Fund Usage Report
          </h3>
          {settlement ? (
            <>
              <table className="w-full">
                <tbody>
                  <Row label="Funds Received">{formatCurrency(r.amount)}</Row>
                  <Row label="Amount Spent">
                    {formatCurrency(settlement.spentAmount)}
                  </Row>
                  {settlement.excessAmount > 0 ? (
                    <Row label="Over Advance">
                      {formatCurrency(settlement.excessAmount)}
                    </Row>
                  ) : (
                    <Row label="Remaining Returned">
                      {formatCurrency(settlement.remainingAmount)}
                    </Row>
                  )}
                  <Row label="Attached Receipts">
                    {settlement.receipts.map((f) => f.name).join(", ")}
                  </Row>
                  <Row label="Report Date">
                    {formatDate(settlement.reportedAt, true)}
                  </Row>
                  {settlement.notes && <Row label="Notes">{settlement.notes}</Row>}
                </tbody>
              </table>
              {Array.isArray(settlement.items) &&
                settlement.items.length > 0 && (
                  <table className="w-full border-collapse mt-2">
                    <thead>
                      <tr className="bg-slate-100 text-left">
                        <th className="border border-slate-300 px-2 py-1.5">
                          Item Name
                        </th>
                        <th className="border border-slate-300 px-2 py-1.5 text-center w-14">
                          Qty
                        </th>
                        <th className="border border-slate-300 px-2 py-1.5 text-right">
                          Est. Price
                        </th>
                        <th className="border border-slate-300 px-2 py-1.5 text-right">
                          Actual Price
                        </th>
                        <th className="border border-slate-300 px-2 py-1.5 text-right">
                          Actual Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {settlement.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="border border-slate-300 px-2 py-1.5">
                            {item.name || "-"}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-center">
                            {item.qty}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right">
                            {formatCurrency(item.estimatedUnitPrice)}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right">
                            {formatCurrency(item.actualUnitPrice)}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5 text-right font-medium">
                            {formatCurrency(item.actualTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
            </>
          ) : (
            <p className="text-slate-500 italic py-1.5">
              Fund usage report has not been submitted yet.
            </p>
          )}
        </section>
      )}

      {/* Approval history */}
      <section className="mb-6 break-inside-avoid">
        <h3 className="font-bold uppercase text-[11px] tracking-wider text-slate-500 mb-1 border-b border-slate-300 pb-1">
          Approval History
        </h3>
        <table className="w-full border-collapse mt-1">
          <thead>
            <tr className="bg-slate-100 text-left">
              <th className="border border-slate-300 px-2 py-1.5">Stage</th>
              <th className="border border-slate-300 px-2 py-1.5">Approver</th>
              <th className="border border-slate-300 px-2 py-1.5">Timestamp</th>
              <th className="border border-slate-300 px-2 py-1.5">Notes</th>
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
            <p className="text-slate-500">Requester</p>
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
          This document was automatically generated by Klaimo
          {finalApproval?.approvedAt
            ? ` • Fully approved on ${formatDate(finalApproval.approvedAt, true)}`
            : ""}
        </span>
        <span>Printed: {formatDate(new Date().toISOString(), true)}</span>
      </div>
    </div>,
    document.body
  );
}

export default ReimbursementPrint;
