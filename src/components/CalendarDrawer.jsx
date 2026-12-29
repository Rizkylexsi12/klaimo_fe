import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "./Icons";
import { formatCurrency } from "../utils/formatCurrency";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const NOTES_STORAGE_KEY = "klaimo_calendar_notes";

function loadNotes() {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
}

const TYPE_META = {
  reimbursement: {
    label: "Reimbursement",
    dot: "bg-blue-600",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  procurement: {
    label: "Procurement",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  "cash-advance": {
    label: "Cash Advance",
    dot: "bg-rose-500",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getItemDateKey(item) {
  return item.neededDate || item.date || item.submittedDate?.slice(0, 10) || "";
}

export function CalendarDrawer({
  isOpen,
  onClose,
  reimbursements = [],
  onSelectReimbursement,
}) {
  const todayKey = toDateKey(new Date());
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [notesByDate, setNotesByDate] = useState(loadNotes);
  const [noteInput, setNoteInput] = useState("");

  const persistNotes = (next) => {
    setNotesByDate(next);
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleAddNote = (e) => {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const existing = notesByDate[selectedDate] || [];
    const next = {
      ...notesByDate,
      [selectedDate]: [...existing, { id: Date.now(), text: trimmed }],
    };
    persistNotes(next);
    setNoteInput("");
  };

  const handleDeleteNote = (noteId) => {
    const existing = notesByDate[selectedDate] || [];
    const remaining = existing.filter((n) => n.id !== noteId);
    const next = { ...notesByDate };
    if (remaining.length > 0) {
      next[selectedDate] = remaining;
    } else {
      delete next[selectedDate];
    }
    persistNotes(next);
  };

  const itemsByDate = useMemo(() => {
    const map = {};
    reimbursements.forEach((item) => {
      const key = getItemDateKey(item);
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(item);
    });
    return map;
  }, [reimbursements]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const firstDayWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = [];
  for (let i = 0; i < firstDayWeekday; i++) {
    calendarCells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(
      `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`
    );
  }

  const selectedItems = itemsByDate[selectedDate] || [];

  const recentAndUpcoming = useMemo(() => {
    return [...reimbursements]
      .filter((r) => Boolean(getItemDateKey(r)))
      .sort((a, b) => getItemDateKey(b).localeCompare(getItemDateKey(a)))
      .slice(0, 4);
  }, [reimbursements]);

  const goPrevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const goNextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const goToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(toDateKey(now));
  };

  const renderRequestCard = (item) => {
    const typeKey = item.type || "reimbursement";
    const meta = TYPE_META[typeKey] || TYPE_META.reimbursement;
    const dateKey = getItemDateKey(item);

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onSelectReimbursement && onSelectReimbursement(item)}
        className="w-full text-left rounded-xl border border-slate-200 bg-white hover:border-[#3a80f6]/50 hover:bg-slate-50/70 p-3 transition-colors cursor-pointer space-y-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#14253e]">
            {item.reimbursementId}
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${meta.badge}`}
          >
            {meta.label}
          </span>
        </div>
        <p className="text-xs text-slate-600 line-clamp-1">
          {item.description}
        </p>
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400">{dateKey}</span>
          <span className="font-semibold text-[#14253e]">
            {formatCurrency(item.amount)}
          </span>
        </div>
      </button>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px]"
        />
      )}

      <aside
        aria-label="Schedule Calendar"
        className={`fixed top-0 right-0 z-50 h-screen w-80 sm:w-96 bg-white border-l border-slate-200 shadow-2xl flex flex-col transition-transform duration-300 ${isOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2573d9] flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#14253e]">
                Schedule Calendar
              </h2>
              <p className="text-[11px] text-slate-400">
                Payment &amp; request dates
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calendar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4 space-y-5">
          {/* Calendar Header Controls */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#14253e]">{monthLabel}</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goToday}
                className="text-[11px] font-semibold text-[#2573d9] hover:bg-blue-50 px-2 py-1 rounded-md cursor-pointer"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="p-1 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="p-1 rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 py-1"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-y-1 text-center -mt-3">
            {calendarCells.map((dateKey, idx) => {
              if (!dateKey) {
                return <div key={`empty-${idx}`} />;
              }
              const dayNum = Number(dateKey.slice(-2));
              const isToday = dateKey === todayKey;
              const isSelected = dateKey === selectedDate;
              const dayItems = itemsByDate[dateKey] || [];
              const types = Array.from(
                new Set(dayItems.map((i) => i.type || "reimbursement"))
              ).slice(0, 3);
              const hasNotes = (notesByDate[dateKey]?.length || 0) > 0;

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => setSelectedDate(dateKey)}
                  className={`mx-auto w-9 h-10 rounded-xl flex flex-col items-center justify-center gap-0.5 text-xs transition-colors cursor-pointer ${isSelected
                    ? "bg-[#2573d9] text-white font-bold shadow-xs"
                    : isToday
                      ? "bg-blue-50 text-[#2573d9] font-bold"
                      : "text-slate-700 hover:bg-slate-100 font-medium"
                    }`}
                >
                  <span>{dayNum}</span>
                  <span className="flex items-center gap-0.5 h-1.5">
                    {types.map((tKey) => (
                      <span
                        key={tKey}
                        className={`w-1.5 h-1.5 rounded-full ${isSelected
                          ? "bg-white"
                          : TYPE_META[tKey]?.dot || "bg-[#3a80f6]"
                          }`}
                      />
                    ))}
                    {hasNotes && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${isSelected ? "bg-amber-200" : "bg-amber-500"
                          }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            {Object.values(TYPE_META).map((meta) => (
              <div
                key={meta.label}
                className="flex items-center gap-1.5 text-[11px] text-slate-500"
              >
                <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                <span>{meta.label}</span>
              </div>
            ))}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Notes</span>
            </div>
          </div>

          {/* Selected Date Notes */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Notes • {selectedDate}
            </h4>

            {(notesByDate[selectedDate] || []).length > 0 && (
              <ul className="space-y-1.5">
                {notesByDate[selectedDate].map((note) => (
                  <li
                    key={note.id}
                    className="flex items-start justify-between gap-2 rounded-xl bg-amber-50/70 border border-amber-200/80 px-3 py-2 text-xs text-slate-700"
                  >
                    <span className="leading-relaxed break-words min-w-0 flex-1">
                      {note.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteNote(note.id)}
                      aria-label="Delete note"
                      className="text-slate-400 hover:text-red-500 shrink-0 cursor-pointer"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Add a note for this date..."
                className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:border-[#2573d9] focus:outline-none focus:ring-2 focus:ring-[#2573d9]/20"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-[#2573d9] hover:bg-[#1d63bf] text-white text-xs font-semibold px-3.5 py-2 transition-colors cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>

          {/* Selected Date Requests */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {selectedDate}
            </h4>
            {selectedItems.length > 0 ? (
              <div className="space-y-2">
                {selectedItems.map(renderRequestCard)}
              </div>
            ) : (
              <p className="text-xs text-slate-400 py-2">
                No requests on this date.
              </p>
            )}
          </div>

          {/* Recent & Upcoming fallback */}
          {selectedItems.length === 0 && recentAndUpcoming.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Recent &amp; Upcoming
              </h4>
              <div className="space-y-2">
                {recentAndUpcoming.map(renderRequestCard)}
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default CalendarDrawer;
