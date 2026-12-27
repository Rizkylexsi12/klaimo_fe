import { useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { Menu, Plus } from "./Icons";
import { Sidebar } from "./Sidebar";
import { Profile } from "./Profile";
import { ReimbursementDetailModal } from "./ReimbursementDetailModal";
import LoadingSpinner from "./LoadingSpinner";
import { initialReimbursements } from "../data/mockReimbursements";
import { budgetCategories } from "../data/budgetCategories";

function DashboardLayout() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "Budi Staff",
    email: "budi@klaimo.id",
    role: "superuser",
    employeeId: "EMP-2026-001",
    birthDate: "1995-08-17",
    accessibleCompanies: ["pt-klaimo-indonesia", "pt-klaimo-digital"],
    accountType: "rekening",
    accountNumber: "1234567890",
    accountName: "Budi Staff",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [reimbursements, setReimbursements] = useState(initialReimbursements);
  const [selectedReimbursement, setSelectedReimbursement] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [budgetLimits, setBudgetLimits] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const logout = () => {
    navigate("/sign-in");
  };

  const handleSubmit = (data) => {
    const year = new Date().getFullYear();
    const count = reimbursements.length + 1;
    const newReimbursement = {
      type: "reimbursement",
      ...data,
      reimbursementId: `KLMO-${year}-${count.toString().padStart(4, "0")}`,
      submittedBy: user?.name,
      approvals: [
        { role: "hr", label: "HR", status: "current" },
        { role: "finance", label: "Finance", status: "pending" },
        { role: "cfo", label: "CFO", status: "pending" },
        data.accountType === "cash"
          ? { role: "cashier_tunai", label: "Cashier Tunai", status: "pending" }
          : { role: "cashier_non_tunai", label: "Cashier Non Tunai", status: "pending" },
      ],
    };
    setReimbursements([newReimbursement, ...reimbursements]);
    navigate("/reimbursements");
  };

  const handleSettle = (id, settlement) => {
    const target = reimbursements.find((r) => r.id === id);
    if (!target) return;
    const updated = { ...target, settlement };
    setReimbursements(reimbursements.map((r) => (r.id === id ? updated : r)));
    setSelectedReimbursement(updated);
  };

  const decide = (id, notes, decision, file) => {
    const userRole = user?.role;
    if (!userRole || userRole === "staff") return;

    setReimbursements(
      reimbursements.map((r) => {
        if (r.id !== id) return r;

        const updatedApprovals = r.approvals.map((approval) => {
          const canAct =
            approval.status === "current" &&
            (userRole === "superuser" || approval.role === userRole);
          if (!canAct) return approval;
          return {
            ...approval,
            status: decision === "approve" ? "completed" : "rejected",
            approver: user?.name,
            approvedAt: new Date().toISOString(),
            notes,
            ...(file
              ? {
                  attachment: {
                    name: file.name,
                    size: file.size,
                    url: URL.createObjectURL(file),
                  },
                }
              : {}),
          };
        });

        if (decision === "reject") {
          return { ...r, approvals: updatedApprovals, status: "rejected" };
        }

        const doneIndex = updatedApprovals.findIndex(
          (a) => a.status === "completed" && a.approver === user?.name
        );
        if (doneIndex !== -1) {
          const nextIndex = updatedApprovals.findIndex(
            (a, idx) => idx > doneIndex && a.status === "pending"
          );
          if (nextIndex !== -1) {
            updatedApprovals[nextIndex] = {
              ...updatedApprovals[nextIndex],
              status: "current",
            };
          }
        }

        const allCompleted = updatedApprovals.every(
          (a) => a.status === "completed"
        );
        return {
          ...r,
          approvals: updatedApprovals,
          status: allCompleted ? "approved" : r.status,
        };
      })
    );
    setSelectedReimbursement(null);
  };

  const canApproveThisReimbursement = (reimbursement) => {
    if (!user || user.role === "staff") return false;
    if (user.role === "superuser") return true;
    const currentApproval = reimbursement.approvals?.find(
      (a) => a.status === "current"
    );
    return currentApproval?.role === user.role;
  };

  const filteredReimbursements = reimbursements.filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    if (isLoading) {
    return <LoadingSpinner fullScreen size="lg" label="Loading..." />;
  }

  return (
      item.reimbursementId?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.department?.toLowerCase().includes(q) ||
      item.submittedBy?.toLowerCase().includes(q)
    );
  });

  const budgetRows = budgetCategories.map((cat) => {
    const limit = budgetLimits[cat.id] ?? cat.defaultBudget;
    const used = reimbursements
      .filter((r) => r.category === cat.id && r.status !== "rejected")
      .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    return {
      category: cat.id,
      label: cat.label,
      limit,
      used,
      remaining: Math.max(limit - used, 0),
    };
  });

  const handleSetBudget = (categoryId, amount) => {
    setBudgetLimits((prev) => ({
      ...prev,
      [categoryId]: amount,
    }));
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen size="lg" label="Loading..." />;
  }

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex">
      <Sidebar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        onOpenProfile={() => setShowProfile(true)}
        onLogout={logout}
        isOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-1 rounded-lg hover:bg-slate-100 text-slate-700"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-extrabold text-base text-[#14253e]">
              klaimo <span className="text-[#2573d9]">procure</span>
            </span>
          </div>
          <button
            onClick={() => setShowProfile(true)}
            className="w-8 h-8 rounded-full bg-[#2573d9] text-white text-xs font-bold flex items-center justify-center"
          >
            {user?.name?.charAt(0).toUpperCase()}
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 lg:px-10 py-8">
          <Outlet
            context={{
              user,
              reimbursements: filteredReimbursements,
              budgets: budgetRows,
              onSetBudget: user?.role === "superuser" ? handleSetBudget : undefined,
              onSelect: setSelectedReimbursement,
              onSubmit: handleSubmit,
            }}
          />
        </main>
      </div>

      {selectedReimbursement && (
        <ReimbursementDetailModal
          reimbursement={selectedReimbursement}
          onClose={() => setSelectedReimbursement(null)}
          onSettle={
            selectedReimbursement.submittedBy === user?.name ||
            user?.role === "superuser"
              ? handleSettle
              : undefined
          }
          onApprove={
            canApproveThisReimbursement(selectedReimbursement)
              ? (id, notes, file) => decide(id, notes, "approve", file)
              : undefined
          }
          onReject={
            canApproveThisReimbursement(selectedReimbursement)
              ? (id, notes, file) => decide(id, notes, "reject", file)
              : undefined
          }
        />
      )}

      {showProfile && (
        <Profile
          user={user}
          onChangeRole={(newRole) =>
            setUser((prev) => ({ ...prev, role: newRole }))
          }
          onUpdateProfile={(updates) =>
            setUser((prev) => ({ ...prev, ...updates }))
          }
          onClose={() => setShowProfile(false)}
        />
      )}

      <button
        onClick={() => navigate("/reimbursements/new")}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-[#2573d9] text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center z-40"
        aria-label="Ajukan Baru"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}

export default DashboardLayout;
