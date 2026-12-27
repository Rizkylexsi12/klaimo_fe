import { useState } from "react";
import { useOutletContext } from "react-router";
import { ReimbursementList } from "./ReimbursementList";
import { useLanguage } from "../contexts/LanguageContext";

const SORT_OPTIONS = [
  { value: "newest", labelKey: "newest" },
  { value: "oldest", labelKey: "oldest" },
  { value: "highest", labelKey: "highestAmount" },
  { value: "lowest", labelKey: "lowestAmount" },
];

function ReimbursementListPage({ title, status }) {
  const { t } = useLanguage();
  const { reimbursements, onSelect } = useOutletContext();
  const [sortBy, setSortBy] = useState("newest");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filtered = reimbursements.filter((r) => {
    if (status && r.status !== status) return false;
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
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase">
            Reimbursement
          </p>
          <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
            {title}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {t("showingRequests", { count: items.length })}
          </p>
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
                {t("reset")}
              </button>
            )}
          </div>

          <label
            htmlFor="sort-reimbursements"
            className="text-xs font-medium text-slate-500"
          >
            {t("sortBy")}
          </label>
          <select
            id="sort-reimbursements"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-indigo-600 focus:outline-none cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {t(opt.labelKey)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <ReimbursementList reimbursements={items} onSelect={onSelect} />
    </div>
  );
}

export default ReimbursementListPage;
