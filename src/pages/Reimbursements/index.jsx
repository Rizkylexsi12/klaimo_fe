import { useState } from "react";
import { useOutletContext } from "react-router";
import { ReimbursementList } from "../../components/ReimbursementList";
import { useLanguage } from "../../contexts/LanguageContext";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Awaiting Approval" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "highest", label: "Highest Amount" },
  { value: "lowest", label: "Lowest Amount" },
];

function Reimbursements() {
  const { t } = useLanguage();
  const { reimbursements, onSelect } = useOutletContext();
  const [activeStatus, setActiveStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filtered = reimbursements.filter((r) => {
    if (activeStatus !== "all" && r.status !== activeStatus) return false;
    const itemDate = r.date || r.submittedDate?.slice(0, 10) || "";
    if (startDate && itemDate < startDate) return false;
    if (endDate && itemDate > endDate) return false;
    return true;
  });

  const items = [...filtered].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.submittedDate || b.date) - new Date(a.submittedDate || a.date);
    }
    if (sortBy === "oldest") {
      return new Date(a.submittedDate || a.date) - new Date(b.submittedDate || b.date);
    }
    if (sortBy === "highest") {
      return (Number(b.amount) || 0) - (Number(a.amount) || 0);
    }
    if (sortBy === "lowest") {
      return (Number(a.amount) || 0) - (Number(b.amount) || 0);
    }
    return 0;
  });

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-medium text-slate-400 uppercase">
          Reimbursement
        </p>
        <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
          {t("requestsList")}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {t("showingRequests", { count: items.length })}
        </p>
      </div>

      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl bg-slate-200/60 p-1 gap-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveStatus(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activeStatus === tab.id
                  ? "bg-white text-[#14253e] shadow-xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700 focus:border-indigo-600 focus:outline-none"
            />
            <span className="text-xs text-slate-400">-</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
              className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-700 focus:border-indigo-600 focus:outline-none"
            />
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 px-1.5 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <label
            htmlFor="sort-reimbursements-list"
            className="text-xs font-medium text-slate-500"
          >
            Sort by:
          </label>
          <select
            id="sort-reimbursements-list"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-600 focus:outline-none cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ReimbursementList reimbursements={items} onSelect={onSelect} />
    </div>
  );
}

export default Reimbursements;
