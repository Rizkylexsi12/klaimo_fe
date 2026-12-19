import { useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { Menu, Plus } from "./Icons";
import { Sidebar } from "./Sidebar";
import { Profile } from "./Profile";
import { ReimbursementDetailModal } from "./ReimbursementDetailModal";
import { initialReimbursements } from "../data/mockReimbursements";

function DashboardLayout() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "Budi Staff",
    email: "budi@klaimo.id",
    role: "superuser",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [reimbursements, setReimbursements] = useState(initialReimbursements);
  const [selectedReimbursement, setSelectedReimbursement] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const logout = () => navigate("/sign-in");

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
        { role: "direktur_utama", label: "Direktur Utama", status: "pending" },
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

  const decide = (id, notes, decision) => {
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
    return (
      item.reimbursementId?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.department?.toLowerCase().includes(q) ||
      item.submittedBy?.toLowerCase().includes(q)
    );
  });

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
              ? (id, notes) => decide(id, notes, "approve")
              : undefined
          }
          onReject={
            canApproveThisReimbursement(selectedReimbursement)
              ? (id, notes) => decide(id, notes, "reject")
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
