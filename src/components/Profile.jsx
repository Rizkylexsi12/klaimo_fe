import { useState } from "react";
import Button from "./Button";
import { companies } from "../data/companies";

const ROLES = [
  { value: "staff", label: "Staff" },
  { value: "hr", label: "HR" },
  { value: "finance", label: "Finance" },
  { value: "cfo", label: "CFO" },
  { value: "cashier_tunai", label: "Cashier Tunai" },
  { value: "cashier_non_tunai", label: "Cashier Non Tunai" },
  { value: "superuser", label: "Superuser (Can Approve All)" },
];

export function Profile({ user, onChangeRole, onUpdateProfile, onClose }) {
  const [accountNumber, setAccountNumber] = useState(user?.accountNumber || "");
  const [accountName, setAccountName] = useState(
    user?.accountName || user?.name || ""
  );
  const [saved, setSaved] = useState(false);

  const handleSaveAccount = (e) => {
    e.preventDefault();
    if (!onUpdateProfile) return;
    onUpdateProfile({
      accountNumber,
      accountName,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none";

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h3 className="text-lg font-bold text-slate-900">User Profile</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white text-xl font-bold shrink-0">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h4 className="font-bold text-slate-900">{user?.name}</h4>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
            <span className="inline-block mt-1 text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
              Role: {user?.role}
            </span>
          </div>
        </div>

        <div className="border-t border-border pt-4 space-y-3 text-sm">
          <h4 className="text-sm font-semibold text-slate-900">Personal Info</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Employee ID</p>
              <p className="font-medium text-slate-900">
                {user?.employeeId || "-"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Date of Birth</p>
              <p className="font-medium text-slate-900">
                {user?.birthDate
                  ? new Date(user.birthDate).toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })
                  : "-"}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground mb-1.5">
              Accessible Companies
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(user?.accessibleCompanies || []).length > 0 ? (
                companies
                  .filter((c) => user.accessibleCompanies.includes(c.id))
                  .map((c) => (
                    <span
                      key={c.id}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium border border-slate-200"
                    >
                      {c.name}
                    </span>
                  ))
              ) : (
                <span className="text-xs text-slate-400">-</span>
              )}
            </div>
          </div>
        </div>

        {onUpdateProfile && (
          <form
            onSubmit={handleSaveAccount}
            className="border-t border-border pt-4 space-y-3"
          >
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Default Bank Account
              </h4>
              <p className="text-xs text-muted-foreground">
                Automatically filled when submitting reimbursement or procurement.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Account Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Enter account number"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Account Holder Name
              </label>
              <input
                type="text"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
                placeholder="Name as on account"
                className={inputClass}
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              {saved ? (
                <span className="text-xs font-medium text-emerald-600">
                  Bank account saved
                </span>
              ) : (
                <span />
              )}
              <Button type="submit">Save Account</Button>
            </div>
          </form>
        )}

        {onChangeRole && (
          <div className="border-t border-border pt-4">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">
              Switch Role Simulation (For Approval Testing)
            </label>
            <select
              value={user?.role}
              onChange={(e) => onChangeRole(e.target.value)}
              className={inputClass}
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
