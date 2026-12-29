import { NavLink } from "react-router";
import {
  User,
  LogOut,
  X,
  LayoutDashboard,
  Clock,
  FileEdit,
  FileText,
  ShoppingBag,
  Tag,
  Building,
  Wallet,
  BarChart,
  Banknote,
} from "./Icons";
import logo from "../assets/Logo.svg";
import { useLanguage } from "../contexts/LanguageContext";

export function Sidebar({
  company,
  user,
  hasPendingSettlements = false,
  hasDrafts = false,
  onOpenProfile,
  onLogout,
  isOpen = false,
  onCloseMobile,
}) {
  const { lang, setLang, t } = useLanguage();

  const sections = [
    {
      title: t("sectionDashboard"),
      key: "DASHBOARD",
      items: [
        { to: "/dashboard", label: t("overview"), icon: LayoutDashboard },
        {
          to: "/settlements",
          label: t("pendingSettlement"),
          icon: Clock,
          hasDot: hasPendingSettlements,
        },
        {
          to: "/drafts",
          label: t("myDrafts"),
          icon: FileEdit,
          hasDot: hasDrafts,
        },
      ],
    },
    {
      title: t("sectionReimbursement"),
      key: "REIMBURSEMENT",
      items: [
        { to: "/reimbursements", label: t("reimbursementList"), icon: FileText, end: true },
        { to: "/procurements", label: t("procurementList"), icon: ShoppingBag },
        { to: "/cash-advances", label: t("cashAdvanceList"), icon: Banknote },
      ],
    },
    {
      title: t("sectionManage"),
      key: "MANAGE",
      items: [
        { to: "/categories", label: t("categories"), icon: Tag },
        { to: "/companies", label: t("companies"), icon: Building },
        { to: "/budgets", label: t("budgets"), icon: Wallet },
        { to: "/reporting", label: t("reporting"), icon: BarChart },
      ],
    },
  ];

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
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-[#eef4fb] border-r border-slate-200/80 flex flex-col justify-between px-5 py-6 overflow-y-auto transition-transform duration-200 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="relative flex items-center justify-center mb-6 px-1">
            <img
              src={logo}
              alt="Klaimo"
              className="h-9 w-auto object-contain"
            />

            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="lg:hidden absolute right-1 p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Company Switcher */}
          {company && (
            <div className="mb-3 flex items-center gap-2.5 rounded-lg bg-white border border-slate-200/90 px-3 py-2 shadow-2xs">
              <div
                className={`w-7 h-7 shrink-0 rounded-md bg-gradient-to-br ${company.gradient} text-white text-[10px] font-extrabold flex items-center justify-center`}
              >
                {company.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#162d4c] truncate">
                  {company.name}
                </p>
                <NavLink
                  to="/select-company"
                  className="text-[10px] font-medium text-[#2573d9] hover:underline"
                >
                  {t("switchCompany")}
                </NavLink>
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          <NavLink
            to="/reimbursements/new"
            onClick={onCloseMobile}
            className="block text-center w-full mb-7 rounded-lg bg-[#2573d9] hover:bg-[#1d63bf] active:bg-[#1956a8] text-white font-semibold text-xs py-2.5 px-4 shadow-xs transition-colors"
          >
            {t("createNewOrder")}
          </NavLink>

          {/* Navigation Groups */}
          <div className="space-y-6">
            {sections
              .filter(
                (section) =>
                  !(user?.role === "staff" && section.key === "MANAGE")
              )
              .map((section) => (
                <div key={section.title}>
                  <p className="px-2.5 mb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                    {section.title}
                  </p>
                  <ul className="space-y-0.5">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.to}>
                          <NavLink
                            to={item.to}
                            end={item.end}
                            onClick={onCloseMobile}
                            className={({ isActive }) =>
                              `flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${isActive
                                ? "bg-[#d4e3f9] text-[#162d4c] font-semibold"
                                : "text-slate-600 hover:bg-[#e2ecf8] hover:text-slate-900 font-medium"
                              }`
                            }
                          >
                            {Icon && <Icon className="w-4 h-4 shrink-0" />}
                            <span>{item.label}</span>
                            {item.hasDot && (
                              <span
                                aria-label="Has items"
                                className="ml-auto w-2 h-2 rounded-full bg-red-500 shrink-0"
                              />
                            )}
                          </NavLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
          </div>
        </div>

        {/* User Footer */}
        <div className="pt-5 mt-6 border-t border-slate-200/80 space-y-2">
          {/* Language Switcher */}
          <div className="flex items-center justify-between px-2.5 py-1">
            <span className="text-[11px] font-medium text-slate-500">
              {t("language")}
            </span>
            <div className="inline-flex rounded-lg bg-white border border-slate-200 p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                  lang === "en"
                    ? "bg-[#2573d9] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("id")}
                className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                  lang === "id"
                    ? "bg-[#2573d9] text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ID
              </button>
            </div>
          </div>

          {user && (
            <>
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
                  <span>{t("logout")}</span>
                </button>
              )}
            </>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
