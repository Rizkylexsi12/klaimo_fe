import { useOutletContext } from "react-router";
import { ReimbursementList } from "../../components/ReimbursementList";
import { useLanguage } from "../../contexts/LanguageContext";

function PendingSettlements() {
  const { reimbursements, user, onSelect } = useOutletContext();
  const { t } = useLanguage();

  const items = reimbursements.filter((r) => {
    const isUnsettled =
      r.type === "cash-advance" && r.status === "approved" && !r.settlement;
    if (!isUnsettled) return false;
    if (user?.role === "staff") {
      return r.submittedBy === user?.name;
    }
    return true;
  });

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400 uppercase">
          Cash Advance
        </p>
        <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
          {t("pendingSettlement")}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {items.length > 0
            ? `Showing ${items.length} approved cash advance request(s). Click a request to upload receipts and report remaining funds.`
            : "All approved cash advance funds have been reported."}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center text-sm text-slate-500 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
          No pending settlements right now.
        </div>
      ) : (
        <ReimbursementList reimbursements={items} onSelect={onSelect} />
      )}
    </div>
  );
}

export default PendingSettlements;
