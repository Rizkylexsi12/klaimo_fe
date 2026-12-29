import { useNavigate } from "react-router";
import { companies } from "../../data/companies";
import { clearSelectedCompany, setSelectedCompany } from "../../utils/company";
import { useLanguage } from "../../contexts/LanguageContext";
import logo from "../../assets/Logo.svg";

function SelectCompany() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const handleSelect = (id) => {
    setSelectedCompany(id);
    navigate("/dashboard");
  };

  const handleLogout = () => {
    clearSelectedCompany();
    navigate("/sign-in");
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col items-center justify-center px-6 py-12">
      <div className="text-center mb-12">
        <img
          src={logo}
          alt="Klaimo"
          className="h-10 w-auto mx-auto mb-6 object-contain"
        />
        <h1 className="text-3xl sm:text-5xl font-medium tracking-tight text-slate-900">
          {t("selectCompanyTitle")}
        </h1>
        <p className="text-slate-500 mt-3 text-sm sm:text-base">
          {t("selectCompanySubtitle")}
        </p>
      </div>

      <div className="flex flex-wrap items-start justify-center gap-6 sm:gap-10 max-w-5xl">
        {companies.map((company) => (
          <button
            key={company.id}
            type="button"
            onClick={() => handleSelect(company.id)}
            className="group w-32 sm:w-40 flex flex-col items-center gap-3 cursor-pointer focus:outline-none"
          >
            <div
              className={`w-32 h-32 sm:w-40 sm:h-40 rounded-xl bg-gradient-to-br ${company.gradient} flex items-center justify-center text-4xl sm:text-5xl font-extrabold text-white/95 border-4 border-transparent shadow-md transition-all duration-200 group-hover:border-slate-900 group-hover:scale-105 group-hover:shadow-xl group-focus-visible:border-slate-900 group-focus-visible:scale-105`}
            >
              {company.initials}
            </div>
            <div className="text-center">
              <p className="text-sm sm:text-base font-medium text-slate-600 group-hover:text-slate-900 group-focus-visible:text-slate-900 transition-colors">
                {company.name}
              </p>
              <p className="text-xs text-slate-400 mt-0.5 hidden sm:block">
                {company.description}
              </p>
            </div>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-16 border border-slate-300 text-slate-500 hover:text-slate-900 hover:border-slate-900 tracking-widest uppercase text-xs px-6 py-2.5 rounded-lg transition-colors cursor-pointer"
      >
        {t("signOut")}
      </button>
    </div>
  );
}

export default SelectCompany;
