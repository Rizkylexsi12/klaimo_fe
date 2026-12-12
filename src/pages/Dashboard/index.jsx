import { useState } from "react";
import { useNavigate } from "react-router";
import { Menu, Plus } from "../../components/Icons";
import { Sidebar } from "../../components/Sidebar";
import { Profile } from "../../components/Profile";
import { DashboardOverview } from "../../components/DashboardOverview";
import { ReimbursementForm } from "../../components/ReimbursementForm";
import { ReimbursementList } from "../../components/ReimbursementList";
import { ReimbursementDetailModal } from "../../components/ReimbursementDetailModal";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState({
    name: "Budi Staff",
    email: "budi@klaimo.id",
    role: "superuser",
  });

  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [reimbursements, setReimbursements] = useState([
    {
      id: 1,
      reimbursementId: "KLMO-2026-0001",
      category: "transport",
      typeExpense: "operational",
      underPT: "pt-klaimo-indonesia",
      department: "Marketing",
      amount: "350000",
      accountType: "rekening",
      accountNumber: "1234567890",
      accountName: "Budi Staff",
      date: "2026-05-25",
      invoiceDate: "2026-05-25",
      invoiceNumber: "INV-2026-0525-001",
      status: "approved",
      submittedDate: "2026-05-25T10:00:00",
      submittedBy: "Budi Staff",
      description:
        "Transport Grab ke kantor client di Sudirman untuk presentasi proposal proyek baru.",
      approvals: [
        {
          role: "hr",
          label: "HR",
          status: "completed",
          approver: "Siti HR",
          approvedAt: "2026-05-25T11:00:00",
          notes: "Disetujui, biaya sesuai dengan kebutuhan operasional",
        },
        {
          role: "finance",
          label: "Finance",
          status: "completed",
          approver: "Ahmad Finance",
          approvedAt: "2026-05-25T14:00:00",
          notes: "Budget tersedia, approved",
        },
        {
          role: "cfo",
          label: "CFO",
          status: "completed",
          approver: "Dewi CFO",
          approvedAt: "2026-05-26T09:00:00",
        },
        {
          role: "direktur_utama",
          label: "Direktur Utama",
          status: "completed",
          approver: "Joko Direktur",
          approvedAt: "2026-05-26T15:00:00",
          notes: "Approved",
        },
      ],
    },
    {
      id: 2,
      reimbursementId: "KLMO-2026-0002",
      category: "office",
      typeExpense: "operational",
      underPT: "pt-klaimo-digital",
      department: "Finance",
      amount: "275000",
      accountType: "va",
      accountNumber: "9876543210",
      accountName: "Budi Staff",
      date: "2026-05-28",
      invoiceDate: "2026-05-28",
      invoiceNumber: "INV-2026-0528-002",
      status: "pending",
      submittedDate: "2026-05-28T14:30:00",
      submittedBy: "Budi Staff",
      description:
        "Pembelian printer ink, kertas A4, dan perlengkapan tulis untuk tim.",
      approvals: [
        {
          role: "hr",
          label: "HR",
          status: "completed",
          approver: "Siti HR",
          approvedAt: "2026-05-28T15:00:00",
          notes: "Pembelian perlengkapan kantor sesuai kebutuhan",
        },
        { role: "finance", label: "Finance", status: "current" },
        { role: "cfo", label: "CFO", status: "pending" },
        { role: "direktur_utama", label: "Direktur Utama", status: "pending" },
      ],
    },
    {
      id: 3,
      reimbursementId: "KLMO-2026-0003",
      category: "meals",
      typeExpense: "entertainment",
      underPT: "pt-klaimo-indonesia",
      department: "Marketing",
      amount: "450000",
      accountType: "rekening",
      accountNumber: "1234567890",
      accountName: "Budi Staff",
      date: "2026-05-20",
      invoiceDate: "2026-05-20",
      invoiceNumber: "INV-2026-0520-003",
      status: "approved",
      submittedDate: "2026-05-20T16:00:00",
      submittedBy: "Budi Staff",
      description:
        "Lunch meeting dengan client untuk membahas scope proyek. 3 orang di restaurant Jepang.",
      approvals: [
        {
          role: "hr",
          label: "HR",
          status: "completed",
          approver: "Siti HR",
          approvedAt: "2026-05-20T17:00:00",
          notes: "Business lunch dengan client, approved",
        },
        {
          role: "finance",
          label: "Finance",
          status: "completed",
          approver: "Ahmad Finance",
          approvedAt: "2026-05-21T10:00:00",
          notes: "Masuk kategori entertainment, disetujui",
        },
        {
          role: "cfo",
          label: "CFO",
          status: "completed",
          approver: "Dewi CFO",
          approvedAt: "2026-05-21T14:00:00",
          notes: "OK",
        },
        {
          role: "direktur_utama",
          label: "Direktur Utama",
          status: "completed",
          approver: "Joko Direktur",
          approvedAt: "2026-05-22T09:00:00",
        },
      ],
    },
  ]);

  const [selectedReimbursement, setSelectedReimbursement] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const logout = () => {
    navigate("/sign-in");
  };

  const generateReimbursementId = () => {
    const year = new Date().getFullYear();
    const count = reimbursements.length + 1;
    const paddedCount = count.toString().padStart(4, "0");
    return `KLMO-${year}-${paddedCount}`;
  };

  const handleSubmit = (data) => {
    const newReimbursement = {
      ...data,
      reimbursementId: generateReimbursementId(),
      submittedBy: user?.name,
      approvals: [
        { role: "hr", label: "HR", status: "current" },
        { role: "finance", label: "Finance", status: "pending" },
        { role: "cfo", label: "CFO", status: "pending" },
        { role: "direktur_utama", label: "Direktur Utama", status: "pending" },
      ],
    };
    setReimbursements([newReimbursement, ...reimbursements]);
    setActiveTab("list");
  };

  const handleApprove = (id, notes) => {
    const userRole = user?.role;
    if (!userRole || userRole === "staff") return;

    setReimbursements(
      reimbursements.map((r) => {
        if (r.id !== id) return r;

        const updatedApprovals = r.approvals.map((approval) => {
          if (userRole === "superuser" && approval.status === "current") {
            return {
              ...approval,
              status: "completed",
              approver: user?.name,
              approvedAt: new Date().toISOString(),
              notes: notes,
            };
          }
          if (approval.role === userRole && approval.status === "current") {
            return {
              ...approval,
              status: "completed",
              approver: user?.name,
              approvedAt: new Date().toISOString(),
              notes: notes,
            };
          }
          return approval;
        });

        const currentApprovalIndex = updatedApprovals.findIndex(
          (a) => a.status === "completed" && a.approver === user?.name
        );

        if (
          currentApprovalIndex !== -1 &&
          currentApprovalIndex < updatedApprovals.length - 1
        ) {
          const nextApprovalIndex = updatedApprovals.findIndex(
            (a, idx) => idx > currentApprovalIndex && a.status === "pending"
          );
          if (nextApprovalIndex !== -1) {
            updatedApprovals[nextApprovalIndex] = {
              ...updatedApprovals[nextApprovalIndex],
              status: "current",
            };
          }
        }

        const allCompleted = updatedApprovals.every(
          (a) => a.status === "completed"
        );
        const newStatus = allCompleted ? "approved" : r.status;

        return {
          ...r,
          approvals: updatedApprovals,
          status: newStatus,
        };
      })
    );
    setSelectedReimbursement(null);
  };

  const handleReject = (id, notes) => {
    const userRole = user?.role;
    if (!userRole || userRole === "staff") return;

    setReimbursements(
      reimbursements.map((r) => {
        if (r.id !== id) return r;

        const updatedApprovals = r.approvals.map((approval) => {
          if (userRole === "superuser" && approval.status === "current") {
            return {
              ...approval,
              status: "rejected",
              approver: user?.name,
              approvedAt: new Date().toISOString(),
              notes: notes,
            };
          }
          if (approval.role === userRole && approval.status === "current") {
            return {
              ...approval,
              status: "rejected",
              approver: user?.name,
              approvedAt: new Date().toISOString(),
              notes: notes,
            };
          }
          return approval;
        });

        return {
          ...r,
          approvals: updatedApprovals,
          status: "rejected",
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

  const getTabReimbursements = () => {
    if (activeTab === "pending" || activeTab === "tasks") {
      return filteredReimbursements.filter((r) => r.status === "pending");
    }
    if (activeTab === "approved") {
      return filteredReimbursements.filter((r) => r.status === "approved");
    }
    if (activeTab === "rejected") {
      return filteredReimbursements.filter((r) => r.status === "rejected");
    }
    return filteredReimbursements;
  };

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex">
      {/* Sidebar Component */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        onOpenProfile={() => setShowProfile(true)}
        onLogout={logout}
        isOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* Right Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Top Bar */}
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

        {/* Main Content */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 lg:px-10 py-8">
          {activeTab === "dashboard" && (
            <DashboardOverview
              reimbursements={filteredReimbursements}
              user={user}
              onSelectReimbursement={setSelectedReimbursement}
            />
          )}

          {activeTab === "new" && (
            <div>
              <div className="mb-6">
                <p className="text-xs font-medium text-slate-400">
                  Reimbursement
                </p>
                <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
                  Create new order
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Isi formulir di bawah untuk mengajukan penggantian biaya baru
                </p>
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)]">
                <ReimbursementForm onSubmit={handleSubmit} />
              </div>
            </div>
          )}

          {activeTab !== "dashboard" && activeTab !== "new" && (
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-400 uppercase">
                    Reimbursement
                  </p>
                  <h2 className="text-2xl font-extrabold text-[#14253e] mt-0.5">
                    {activeTab === "tasks" && "Your tasks (Menunggu Approval)"}
                    {activeTab === "list" && "Daftar Pengajuan"}
                    {activeTab === "pending" && "Menunggu Approval"}
                    {activeTab === "approved" && "Pengajuan Disetujui"}
                    {activeTab === "rejected" && "Pengajuan Ditolak"}
                    {![
                      "tasks",
                      "list",
                      "pending",
                      "approved",
                      "rejected",
                    ].includes(activeTab) && "Daftar Pengajuan"}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Menampilkan {getTabReimbursements().length} pengajuan
                  </p>
                </div>
              </div>
              <ReimbursementList
                reimbursements={getTabReimbursements()}
                onSelect={setSelectedReimbursement}
              />
            </div>
          )}
        </main>
      </div>

      {/* Detail Modal */}
      {selectedReimbursement && (
        <ReimbursementDetailModal
          reimbursement={selectedReimbursement}
          onClose={() => setSelectedReimbursement(null)}
          onApprove={
            canApproveThisReimbursement(selectedReimbursement)
              ? handleApprove
              : undefined
          }
          onReject={
            canApproveThisReimbursement(selectedReimbursement)
              ? handleReject
              : undefined
          }
        />
      )}

      {/* Profile Modal */}
      {showProfile && (
        <Profile
          user={user}
          onChangeRole={(newRole) =>
            setUser((prev) => ({ ...prev, role: newRole }))
          }
          onClose={() => setShowProfile(false)}
        />
      )}

      {/* Floating Action Button - Mobile Only */}
      <button
        onClick={() => setActiveTab("new")}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-[#2573d9] text-white rounded-full shadow-lg hover:shadow-xl transition-all flex items-center justify-center z-40"
        aria-label="Ajukan Baru"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  );
}

export default Dashboard;
