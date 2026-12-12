import Button from "./Button";

const ROLES = [
  { value: "staff", label: "Staff" },
  { value: "hr", label: "HR" },
  { value: "finance", label: "Finance" },
  { value: "cfo", label: "CFO" },
  { value: "direktur_utama", label: "Direktur Utama" },
  { value: "superuser", label: "Superuser (Bisa Approve Semua)" },
];

export function Profile({ user, onChangeRole, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h3 className="text-lg font-bold text-slate-900">Profil Pengguna</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white text-xl font-bold">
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

        {onChangeRole && (
          <div className="border-t border-border pt-4">
            <label className="block text-xs font-medium text-muted-foreground mb-1.5">
              Simulasi Ganti Role (Untuk Testing Approval)
            </label>
            <select
              value={user?.role}
              onChange={(e) => onChangeRole(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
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
            Tutup
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
