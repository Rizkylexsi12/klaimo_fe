import { useState } from "react";
import { useOutletContext } from "react-router";
import { ReimbursementList } from "../../components/ReimbursementList";
import { useLanguage } from "../../contexts/LanguageContext";
import { Download } from "../../components/Icons";
import { exportReimbursementsToXlsx } from "../../utils/exportXlsx";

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

const REQUEST_TYPE_META = {
  reimbursement: { eyebrow: "Reimbursement", titleKey: "reimbursementList" },
  procurement: { eyebrow: "Procurement", titleKey: "procurementList" },
  "cash-advance": { eyebrow: "Cash Advance", titleKey: "cashAdvanceList" },
};

function Reimbursements({ requestType = "reimbursement" }) {
  const { t } = useLanguage();
  const { reimbursements, onSelect, company, user } = useOutletContext();
  const [activeStatus, setActiveStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [search, setSearch] = useState("");

  const meta = REQUEST_TYPE_META[requestType] || REQUEST_TYPE_META.reimbursement;

  const filtered = reimbursements.filter((r) => {
    const itemType = r.type || "reimbursement";
    if (itemType !== requestType) return false;
    if (activeStatus !== "all" && r.status !== activeStatus) return false;
    const itemDate = r.date || r.submittedDate?.slice(0, 10) || "";
    if (startDate && itemDate < startDate) return false;
    if (endDate && itemDate > endDate) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const matches =
        r.reimbursementId?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.department?.toLowerCase().includes(q) ||
        r.submittedBy?.toLowerCase().includes(q) ||
        r.invoiceNumber?.toLowerCase().includes(q) ||
        r.category?.toLowerCase().includes(q) ||
        r.items?.some((item) => item.name?.toLowerCase().includes(q));
      if (!matches) return false;
    }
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

  const handleExportXlsx = () => {
    exportReimbursementsToXlsx(items, {
      requestType,
      companyName: company?.name,
      exportedBy: user?.name || user?.email || "-",
    });
  };

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase">
            {meta.eyebrow}
          </p>
          <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
            {t(meta.titleKey)}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {t("showingRequests", { count: items.length })}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-8 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportXlsx}
            disabled={items.length === 0}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t("exportXlsx")}
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl bg-slate-200/60 p-1 gap-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveStatus(tab.id)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${activeStatus === tab.id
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
