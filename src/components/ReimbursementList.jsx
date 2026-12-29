import { formatCurrency } from "../utils/formatCurrency";
import { ApprovalProgressLine } from "./ApprovalProgressLine";

const CATEGORY_LABELS = {
  transport: "Transport",
  office: "Office Supplies",
  meals: "Meals & Beverages",
  medical: "Medical",
  other: "Other",
};

const PT_LABELS = {
  "pt-klaimo-indonesia": "PT Klaimo Indonesia",
  "pt-klaimo-digital": "PT Klaimo Digital",
};

const STATUS_BADGE = {
  approved: {
    label: "Approved",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 border-red-200",
  },
};

export function ReimbursementList({ reimbursements = [], onSelect }) {
  if (reimbursements.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-muted-foreground">No requests found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {reimbursements.map((item) => {
        const badge = STATUS_BADGE[item.status] || STATUS_BADGE.pending;

        return (
          <div
            key={item.id}
            onClick={() => onSelect && onSelect(item)}
            className="bg-card border border-border rounded-xl p-5 hover:border-primary/50 hover:shadow-md transition-all cursor-pointer space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">
                    {item.reimbursementId}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  {item.type === "procurement" && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full border font-medium bg-indigo-50 text-indigo-700 border-indigo-200">
                      Procurement
                    </span>
                  )}
                  {item.type === "cash-advance" && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full border font-medium bg-violet-50 text-violet-700 border-violet-200">
                      Cash Advance
                    </span>
                  )}
                  {item.type === "cash-advance" &&
                    item.status === "approved" &&
                    !item.settlement && (
                      <span className="text-xs px-2.5 py-0.5 rounded-full border font-medium bg-amber-50 text-amber-700 border-amber-200">
                        Awaiting settlement
                      </span>
                    )}
                </div>
                <p className="text-sm text-slate-700 line-clamp-2">
                  {item.description}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground pt-1">
                  <span>
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span>•</span>
                  <span>{PT_LABELS[item.underPT] || item.underPT}</span>
                  <span>•</span>
                  <span>Dept: {item.department}</span>
                  <span>•</span>
                  <span>By: {item.submittedBy}</span>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-border">
                <span className="text-lg font-bold text-primary">
                  {formatCurrency(item.amount)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.date}
                </span>
              </div>
            </div>

            {/* Role Approval Progress Line */}
            {item.approvals && item.approvals.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <ApprovalProgressLine approvals={item.approvals} compact />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ReimbursementList;
