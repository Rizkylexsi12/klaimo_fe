import { useState } from "react";
import { useOutletContext } from "react-router";
import {
  formatCurrency,
  formatIdrInput,
  handleIdrInputChange,
  parseIdrInput,
} from "../../utils/formatCurrency";
import Button from "../../components/Button";

function Budgets() {
  const { user, company, budgets, onSetBudget } = useOutletContext();
  const isSuperuser = user?.role === "superuser";

  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const startEdit = (row) => {
    setEditingId(row.category);
    setDraft(parseIdrInput(row.limit));
    setError("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setError("");
  };

  const save = (row) => {
    const value = Number(draft);
    if (draft === "" || Number.isNaN(value) || value < 0) {
      setError("Please enter a valid budget amount (minimum 0)");
      return;
    }
    onSetBudget(row.category, value);
    setEditingId(null);
    setError("");
  };

  const totalLimit = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalUsed = budgets.reduce((sum, b) => sum + b.used, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-400 uppercase">
          {company?.name || "Budget Management"}
        </p>
        <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
          Budgets
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Reimbursement and procurement budget limits per category.
        </p>
      </div>

      <div
        className={`rounded-xl border px-4 py-3 text-xs ${
          isSuperuser
            ? "bg-indigo-50 border-indigo-100 text-indigo-800"
            : "bg-slate-50 border-slate-200 text-slate-600"
        }`}
      >
        {isSuperuser
          ? "As a superuser, you can set the budget limit for each category."
          : "Budgets can only be configured by a superuser. You can view remaining budgets before submitting."}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { title: "Total Budget", value: formatCurrency(totalLimit) },
          { title: "Used / Allocated", value: formatCurrency(totalUsed) },
          {
            title: "Remaining Budget",
            value: formatCurrency(Math.max(totalLimit - totalUsed, 0)),
          },
        ].map((card) => (
          <div
            key={card.title}
            className="bg-white rounded-2xl border border-slate-100 px-5 py-4 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]"
          >
            <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
              {card.title}
            </p>
            <p className="text-xl font-extrabold text-[#14253e] mt-1.5">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] divide-y divide-slate-100">
        {budgets.map((row) => {
          const percent =
            row.limit > 0 ? Math.min((row.used / row.limit) * 100, 100) : 100;
          const over = row.used > row.limit;
          const isEditing = editingId === row.category;
          const barColor = over
            ? "bg-red-500"
            : percent >= 80
            ? "bg-amber-500"
            : "bg-[#2573d9]";

          return (
            <div key={row.category} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[#14253e]">{row.label}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Used {formatCurrency(row.used)} of{" "}
                    {formatCurrency(row.limit)}
                  </p>
                </div>

                {isSuperuser &&
                  (isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={formatIdrInput(draft)}
                        onChange={(e) => handleIdrInputChange(e, setDraft)}
                        autoFocus
                        className="w-40 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                      />
                      <Button onClick={() => save(row)}>Save</Button>
                      <Button variant="secondary" onClick={cancelEdit}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button variant="outline" onClick={() => startEdit(row)}>
                      Set budget
                    </Button>
                  ))}
              </div>

              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${percent}%` }}
                />
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-slate-500">
                  {Math.round(percent)}% used
                </span>
                <span
                  className={`font-semibold ${
                    over ? "text-red-600" : "text-emerald-700"
                  }`}
                >
                  {over
                    ? `Exceeded by ${formatCurrency(row.used - row.limit)}`
                    : `Remaining ${formatCurrency(row.remaining)}`}
                </span>
              </div>

              {isEditing && error && (
                <p className="text-xs text-red-500">{error}</p>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-400">
        Budgets are calculated from pending and approved requests. Rejected
        requests do not reduce the budget.
      </p>
    </div>
  );
}

export default Budgets;
