import { useState } from "react";
import { useLocation, useOutletContext } from "react-router";
import { ReimbursementForm } from "../../../components/ReimbursementForm";
import { ProcurementForm } from "../../../components/ProcurementForm";
import { CashAdvanceForm } from "../../../components/CashAdvanceForm";

const TABS = [
  { id: "reimbursement", label: "Reimbursement" },
  { id: "procurement", label: "Procurement" },
  { id: "cash-advance", label: "Cash Advance" },
];

const TAB_META = {
  reimbursement: {
    title: "Reimbursement Form",
    subtitle: "Request reimbursement for expenses you have already paid",
  },
  procurement: {
    title: "Procurement Form",
    subtitle: "Purchase goods or services with direct payment to the vendor",
  },
  "cash-advance": {
    title: "Cash Advance Form",
    subtitle:
      "Request advance funds, then report usage with receipts in Pending Settlement",
  },
};

function NewReimbursement() {
  const { onSubmit, onSaveDraft, company, budgets, user } = useOutletContext();
  const { state } = useLocation();
  const draft = state?.draft || null;

  const [activeTab, setActiveTab] = useState(
    draft?.type === "procurement"
      ? "procurement"
      : draft?.type === "cash-advance"
      ? "cash-advance"
      : "reimbursement"
  );

  const initialReimbursementDraft =
    draft && (!draft.type || draft.type === "reimbursement") ? draft : null;
  const initialProcurementDraft =
    draft?.type === "procurement" ? draft : null;
  const initialCashAdvanceDraft =
    draft?.type === "cash-advance" ? draft : null;

  const meta = TAB_META[activeTab] || TAB_META.reimbursement;

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400">Create new order</p>
        <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
          {meta.title}
        </h2>
        <p className="text-sm text-slate-500 mt-1">{meta.subtitle}</p>
      </div>

      <div className="inline-flex flex-wrap rounded-xl bg-slate-200/60 p-1 mb-4 gap-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === tab.id
                ? "bg-white text-[#14253e] shadow-xs"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
        {activeTab === "reimbursement" && (
          <ReimbursementForm
            key={initialReimbursementDraft?.id || "new-reimbursement"}
            onSubmit={onSubmit}
            onSaveDraft={onSaveDraft}
            defaultCompany={company?.id}
            budgets={budgets}
            user={user}
            initialData={initialReimbursementDraft}
          />
        )}
        {activeTab === "procurement" && (
          <ProcurementForm
            key={initialProcurementDraft?.id || "new-procurement"}
            onSubmit={onSubmit}
            onSaveDraft={onSaveDraft}
            defaultCompany={company?.id}
            budgets={budgets}
            initialData={initialProcurementDraft}
          />
        )}
        {activeTab === "cash-advance" && (
          <CashAdvanceForm
            key={initialCashAdvanceDraft?.id || "new-cash-advance"}
            onSubmit={onSubmit}
            onSaveDraft={onSaveDraft}
            defaultCompany={company?.id}
            budgets={budgets}
            user={user}
            initialData={initialCashAdvanceDraft}
          />
        )}
      </div>
    </div>
  );
}

export default NewReimbursement;
