import { Link, useNavigate, useOutletContext } from "react-router";
import Button from "../../components/Button";
import { useLanguage } from "../../contexts/LanguageContext";
import { formatCurrency } from "../../utils/formatCurrency";

const CATEGORY_LABELS = {
  transport: "Transport",
  office: "Office Supplies",
  meals: "Meals & Beverages",
  medical: "Medical",
  other: "Other",
};

const DEPARTMENT_LABELS = {
  "marketing-sales": "Marketing & Sales",
  "hr-ga": "HR & GA",
  "admin-finance": "Admin & Finance",
};

function Drafts() {
  const { drafts = [], onDeleteDraft } = useOutletContext();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const getDraftAmount = (draft) => {
    if (Number(draft.amount) > 0) return Number(draft.amount);
    if (Array.isArray(draft.items)) {
      return draft.items.reduce(
        (sum, item) =>
          sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
        0
      );
    }
    return 0;
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase">
            Reimbursement &amp; Procurement
          </p>
          <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
            {t("myDrafts")}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {drafts.length} saved draft(s)
          </p>
        </div>
      </div>

      {drafts.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center space-y-4 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
          <p className="text-sm text-slate-500">
            You have no saved drafts yet.
          </p>
          <Link to="/reimbursements/new">
            <Button>{t("createNewOrder")}</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {drafts.map((draft) => {
            const isProcurement = draft.type === "procurement";
            const isCashAdvance = draft.type === "cash-advance";
            const amount = getDraftAmount(draft);
            const savedDate = draft.savedAt
              ? new Date(draft.savedAt).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "-";

            return (
              <div
                key={draft.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${
                        isProcurement
                          ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                          : isCashAdvance
                          ? "bg-violet-50 text-violet-700 border-violet-200"
                          : "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {isProcurement
                        ? "Procurement"
                        : isCashAdvance
                        ? "Cash Advance"
                        : "Reimbursement"}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full border font-medium bg-amber-50 text-amber-700 border-amber-200">
                      Draft
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 line-clamp-2">
                    {draft.description?.trim() || "Untitled draft"}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span>
                      {CATEGORY_LABELS[draft.category] || draft.category || "-"}
                    </span>
                    <span>•</span>
                    <span>
                      {DEPARTMENT_LABELS[draft.department] ||
                        draft.department ||
                        "-"}
                    </span>
                    <span>•</span>
                    <span>Saved {savedDate}</span>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 shrink-0">
                  <span className="text-lg font-bold text-[#14253e]">
                    {formatCurrency(amount)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      onClick={() =>
                        navigate("/reimbursements/new", { state: { draft } })
                      }
                    >
                      Continue
                    </Button>
                    <Button
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => onDeleteDraft && onDeleteDraft(draft.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Drafts;
