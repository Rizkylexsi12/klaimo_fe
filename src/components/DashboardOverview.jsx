import { formatCurrency } from "../utils/formatCurrency";
import { useLanguage } from "../contexts/LanguageContext";
import NotificationBell from "./NotificationBell";

const CATEGORY_LABELS = {
  meals: "Food & beverage",
  office: "Office & Supplies",
  transport: "Transport",
  medical: "Medical",
  other: "Other",
};

const REQUEST_TYPE_LABELS = {
  reimbursement: "Reimbursement",
  procurement: "Procurement",
  "cash-advance": "Cash Advance",
};

const DEPARTMENT_LABELS = {
  "marketing-sales": "Marketing & Sales",
  "hr-ga": "HR & GA",
  "admin-finance": "Admin & Finance",
};

function groupSpend(items, getKey, getLabel) {
  const map = new Map();
  let grandTotal = 0;

  items.forEach((item) => {
    if (item.status === "rejected") return;
    const key = getKey(item) || "other";
    const amount = Number(item.amount) || 0;
    grandTotal += amount;
    const prev = map.get(key) || { key, label: getLabel(key), total: 0, count: 0 };
    map.set(key, {
      ...prev,
      total: prev.total + amount,
      count: prev.count + 1,
    });
  });

  return Array.from(map.values())
    .sort((a, b) => b.total - a.total)
    .map((row) => ({
      ...row,
      percent: grandTotal > 0 ? Math.round((row.total / grandTotal) * 100) : 0,
    }));
}

const STATUS_BADGE = {
  approved: {
    label: "Approved",
    className: "bg-[#ebf3fa] text-[#3b6ea5]",
  },
  pending: {
    label: "Awaiting approval",
    className: "bg-[#e6f0fb] text-[#3b6ea5]",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-600",
  },
};

function Sparkline() {
  return (
    <svg
      viewBox="0 0 200 42"
      className="w-full h-10 mt-3 overflow-visible"
      fill="none"
    >
      <defs>
        <linearGradient id="sparklineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path
        d="M 4 32 L 32 29 L 58 33 L 88 20 L 116 24 L 146 13 L 172 18 L 196 9 L 196 40 L 4 40 Z"
        fill="url(#sparklineGrad)"
      />
      <path
        d="M 4 32 L 32 29 L 58 33 L 88 20 L 116 24 L 146 13 L 172 18 L 196 9"
        stroke="#4285dc"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DonutChart({ segments }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg viewBox="0 0 160 160" className="w-40 h-40 shrink-0 -rotate-90">
      {segments.map((seg) => {
        const dashArray = `${(seg.percent / 100) * circumference} ${circumference}`;
        const dashOffset = -((seg.offset / 100) * circumference);

        return (
          <circle
            key={seg.label}
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke={seg.color}
            strokeWidth="30"
            strokeDasharray={dashArray}
            strokeDashoffset={dashOffset}
          />
        );
      })}
    </svg>
  );
}

export function DashboardOverview({
  reimbursements = [],
  user,
  onSelectReimbursement,
  notifications = [],
  onSelectNotification,
  onMarkAllNotificationsRead,
}) {
  const { t } = useLanguage();
  const isStaff = user?.role === "staff";
  const scopedReimbursements = isStaff
    ? reimbursements.filter((r) => r.submittedBy === user?.name)
    : reimbursements;

  const totalCount = scopedReimbursements.length;
  const approvedList = scopedReimbursements.filter((r) => r.status === "approved");
  const pendingList = scopedReimbursements.filter((r) => r.status === "pending");
  const rejectedList = scopedReimbursements.filter((r) => r.status === "rejected");

  const totalAmount = scopedReimbursements.reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0
  );
  const approvedAmount = approvedList.reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0
  );
  const pendingAmount = pendingList.reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0
  );
  const rejectedAmount = rejectedList.reduce(
    (sum, r) => sum + (Number(r.amount) || 0),
    0
  );

  const stats = isStaff
    ? [
        {
          title: t("myTotalRequests"),
          value: totalCount,
          trend: formatCurrency(totalAmount),
        },
        {
          title: t("approved").toUpperCase(),
          value: approvedList.length,
          trend: formatCurrency(approvedAmount),
        },
        {
          title: t("awaitingApproval").toUpperCase(),
          value: pendingList.length,
          trend: formatCurrency(pendingAmount),
        },
        {
          title: t("rejected").toUpperCase(),
          value: rejectedList.length,
          trend: formatCurrency(rejectedAmount),
        },
      ]
    : [
        {
          title: "SPEND THIS MONTH",
          value: formatCurrency(totalAmount),
          trend: "4.2% lower",
        },
        {
          title: "ORDERS THIS MONTH",
          value: totalCount,
          trend: "12% higher",
        },
        {
          title: "INVOICES THIS MONTH",
          value: formatCurrency(approvedAmount),
          trend: "On track",
        },
        {
          title: "POTENTIAL SAVINGS",
          value: "Review",
          trend: `${pendingList.length} opportunities`,
        },
      ];

  // Calculate category distribution for the donut chart
  const categoryColors = ["#2678e4", "#3cb49b", "#78a2dc", "#c7d7eb"];
  const rawCategories = [
    { key: "meals", label: "Food & beverage", fallbackPct: 42 },
    { key: "office", label: "Cleaning & Office", fallbackPct: 23 },
    { key: "transport", label: "Transport", fallbackPct: 15 },
    { key: "other", label: "Other", fallbackPct: 20 },
  ];

  const categoryTotals = rawCategories.map((cat) => {
    const sum = scopedReimbursements
      .filter((r) =>
        cat.key === "other"
          ? !["meals", "office", "transport"].includes(r.category)
          : r.category === cat.key
      )
      .reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
    return { ...cat, sum };
  });

  const hasDynamicTotals = totalAmount > 0;
  const computedPercentages = categoryTotals.map((cat) =>
    hasDynamicTotals && cat.sum > 0
      ? Math.round((cat.sum / totalAmount) * 100)
      : cat.fallbackPct
  );

  // Normalize so percentages sum to 100
  const sumPct = computedPercentages.reduce((a, b) => a + b, 0) || 100;
  const normalizedSegments = computedPercentages.reduce((acc, pct, idx) => {
    const adjustedPct =
      idx === computedPercentages.length - 1
        ? Math.max(
            0,
            100 - acc.reduce((sumSoFar, item) => sumSoFar + item.percent, 0)
          )
        : Math.round((pct / sumPct) * 100);
    const prevOffset =
      acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].percent : 0;

    return [
      ...acc,
      {
        label: rawCategories[idx].label,
        percent: adjustedPct,
        color: categoryColors[idx % categoryColors.length],
        offset: prevOffset,
      },
    ];
  }, []);

  const firstName = user?.name ? user.name.split(" ")[0] : "Alex";

  return (
    <div className="space-y-7">
      {/* Greeting & Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">
            {t("goodMorning")}, {firstName}
          </p>
          <h1 className="text-3xl font-extrabold text-[#14253e] tracking-tight mt-0.5">
            {t("overview")}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-block rounded-full bg-[#162d4c] text-white text-[10px] font-bold tracking-widest uppercase px-4 py-2 shadow-xs">
            FICTIONAL DEMO DATA
          </span>
          <div className="hidden lg:block">
            <NotificationBell
              notifications={notifications}
              onSelectNotification={onSelectNotification}
              onMarkAllRead={onMarkAllNotificationsRead}
            />
          </div>
        </div>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white rounded-2xl border border-slate-100 px-5 pt-5 pb-4 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] flex flex-col justify-between"
          >
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                {stat.title}
              </p>
              <div className="text-2xl font-extrabold text-[#14253e] mt-1.5">
                {stat.value}
              </div>
              <p className="text-xs font-medium text-emerald-600 mt-1">
                {stat.trend}
              </p>
            </div>
            <Sparkline />
          </div>
        ))}
      </div>

      {/* Bottom 2 Columns: Recent Orders & Spend by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
          <h2 className="text-lg font-extrabold text-[#14253e] mb-4">
            {t("recentOrders")}
          </h2>

          <div className="divide-y divide-slate-100">
            {scopedReimbursements.slice(0, 5).map((item) => {
              const badge = STATUS_BADGE[item.status] || STATUS_BADGE.pending;
              return (
                <div
                  key={item.id}
                  onClick={() =>
                    onSelectReimbursement && onSelectReimbursement(item)
                  }
                  className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-6 min-w-0">
                    <span className="text-xs sm:text-sm font-bold text-[#14253e] shrink-0">
                      {item.reimbursementId}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm text-slate-600 truncate">
                        {CATEGORY_LABELS[item.category] || item.category} -{" "}
                        {DEPARTMENT_LABELS[item.department] || item.department}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 text-[11px] font-semibold px-3 py-1 rounded-md ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Spend by category */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
          <h2 className="text-lg font-extrabold text-[#14253e] mb-5">
            {t("spendByCategory")}
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-7 py-2">
            <DonutChart segments={normalizedSegments} />

            <div className="space-y-3 w-full">
              {normalizedSegments.map((seg) => (
                <div
                  key={seg.label}
                  className="flex items-center gap-2.5 text-sm"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <p className="text-slate-600">
                    <span className="font-bold text-[#14253e]">{seg.label}</span>{" "}
                    <span>{seg.percent}%</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2 Columns: Spend by Department & Spend by Company */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {[
          {
            title: t("spendByDepartment"),
            rows: groupSpend(
              scopedReimbursements,
              (r) => r.department,
              (k) => DEPARTMENT_LABELS[k] || k
            ),
            barColor: "bg-[#3a80f6]",
          },
          {
            title: t("spendByType"),
            rows: groupSpend(
              scopedReimbursements,
              (r) => r.type || "reimbursement",
              (k) => REQUEST_TYPE_LABELS[k] || k
            ),
            barColor: "bg-[#3cb49b]",
          },
        ].map((section) => (
          <div
            key={section.title}
            className="lg:col-span-6 bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]"
          >
            <h2 className="text-lg font-extrabold text-[#14253e] mb-5">
              {section.title}
            </h2>

            {section.rows.length === 0 ? (
              <p className="text-sm text-slate-400 py-4 text-center">
                {t("noRequestsFound")}
              </p>
            ) : (
              <div className="space-y-4">
                {section.rows.map((row) => (
                  <div key={row.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-semibold text-[#14253e]">
                          {row.label}
                        </span>
                        <span className="text-xs text-slate-400 ml-2">
                          ({row.count})
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#14253e]">
                          {formatCurrency(row.total)}
                        </span>
                        <span className="text-xs text-slate-400 ml-1.5">
                          {row.percent}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${section.barColor} transition-all duration-300`}
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default DashboardOverview;
