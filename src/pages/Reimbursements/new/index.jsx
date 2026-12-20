import { useState } from "react";
import { useOutletContext } from "react-router";
import { ReimbursementForm } from "../../../components/ReimbursementForm";
import { ProcurementForm } from "../../../components/ProcurementForm";

const TABS = [
  { id: "reimbursement", label: "Reimbursement" },
  { id: "procurement", label: "Procurement" },
];

function NewReimbursement() {
  const { onSubmit, budgets, user } = useOutletContext();
  const [activeTab, setActiveTab] = useState("reimbursement");

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400">Create new order</p>
        <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
          {activeTab === "reimbursement"
            ? "Reimbursement Form"
            : "Procurement Form"}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {activeTab === "reimbursement"
            ? "Request reimbursement for expenses you have already paid"
            : "Request advance funds, then report usage with receipts"}
        </p>
      </div>

      <div className="inline-flex rounded-xl bg-slate-200/60 p-1 mb-4">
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
        {activeTab === "reimbursement" ? (
          <ReimbursementForm
            onSubmit={onSubmit}
            budgets={budgets}
            user={user}
          />
        ) : (
          <ProcurementForm
            onSubmit={onSubmit}
            budgets={budgets}
            user={user}
          />
        )}
      </div>
    </div>
  );
}

export default NewReimbursement;
