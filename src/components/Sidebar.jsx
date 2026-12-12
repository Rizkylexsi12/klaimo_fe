import { User, LogOut, X } from "./Icons";

export function Sidebar({
  activeTab,
  onSelectTab,
  searchQuery = "",
  onSearchChange,
  user,
  onOpenProfile,
  onLogout,
  isOpen = false,
  onCloseMobile,
}) {
  const sections = [
    {
      title: "DASHBOARD",
      items: [
        { id: "dashboard", label: "Overview" },
        { id: "tasks", label: "Your tasks" },
      ],
    },
    {
      title: "REIMBURSEMENT",
      items: [
        { id: "list", label: "Daftar Pengajuan" },
        { id: "pending", label: "Menunggu Approval" },
        { id: "approved", label: "Disetujui" },
        { id: "rejected", label: "Ditolak" },
        { id: "invoices", label: "Invoices" },
      ],
    },
    {
      title: "MANAGE",
      items: [
        { id: "categories", label: "Kategori Biaya" },
        { id: "companies", label: "Daftar Perusahaan" },
        { id: "budgets", label: "Budgets" },
        { id: "reporting", label: "Reporting" },
      ],
    },
  ];

  const handleNavClick = (id) => {
    if (onSelectTab) {
      onSelectTab(id);
    }
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-[#eef4fb] border-r border-slate-200/80 flex flex-col justify-between px-5 py-6 overflow-y-auto transition-transform duration-200 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-[#2573d9] to-[#6aa6f8] rotate-45 flex items-center justify-center shadow-xs">
                <div className="w-2.5 h-2.5 bg-white/90 rounded-[2px]" />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-extrabold text-[#1e3a5f] tracking-tight">
                  klaimo
                </span>
                <span className="block text-sm font-bold text-[#2573d9] -mt-0.5">
                  procure
                </span>
              </div>
            </div>

            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60"
                aria-label="Tutup menu"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Search Input */}
          <div className="mb-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              placeholder="Search for anything..."
              className="w-full rounded-lg bg-white border border-slate-200/90 px-3.5 py-2 text-xs text-slate-700 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#2573d9]/30 focus:border-[#2573d9]"
            />
          </div>

          {/* Primary Action Button */}
          <button
            type="button"
            onClick={() => handleNavClick("new")}
            className="w-full mb-7 rounded-lg bg-[#2573d9] hover:bg-[#1d63bf] active:bg-[#1956a8] text-white font-semibold text-xs py-2.5 px-4 shadow-xs transition-colors cursor-pointer"
          >
            + Create new order
          </button>

          {/* Navigation Groups */}
          <div className="space-y-6">
            {sections.map((section) => (
              <div key={section.title}>
                <p className="px-2.5 mb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  {section.title}
                </p>
                <ul className="space-y-0.5">
                  {section.items.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleNavClick(item.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#d4e3f9] text-[#162d4c] font-semibold"
                              : "text-slate-600 hover:bg-[#e2ecf8] hover:text-slate-900 font-medium"
                          }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* User Footer */}
        {user && (
          <div className="pt-5 mt-6 border-t border-slate-200/80 space-y-1">
            <button
              type="button"
              onClick={onOpenProfile}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[#e2ecf8] text-left transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-[#2573d9] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {user.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#162d4c] truncate">
                  {user.name}
                </p>
                <p className="text-[10px] text-slate-500 uppercase truncate">
                  Role: {user.role}
                </p>
              </div>
              <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
