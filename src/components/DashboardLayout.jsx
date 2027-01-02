import { useEffect, useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router";
import { Calendar, Menu, Plus } from "./Icons";
import { Sidebar } from "./Sidebar";
import { Profile } from "./Profile";
import { ReimbursementDetailModal } from "./ReimbursementDetailModal";
import NotificationBell from "./NotificationBell";
import CalendarDrawer from "./CalendarDrawer";
import LoadingSpinner from "./LoadingSpinner";
import { initialReimbursements } from "../data/mockReimbursements";
import { budgetCategories } from "../data/budgetCategories";
import { clearSelectedCompany, getSelectedCompany } from "../utils/company";

const DRAFTS_STORAGE_KEY = "klaimo_drafts";

function loadDrafts() {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    underPT: "pt-klaimo-indonesia",
    requestId: 1,
    title: "KLMO-2026-0001 Approved",
    message:
      "Your request KLMO-2026-0001 has been fully approved by all stages.",
    createdAt: "2026-05-26T15:00:00",
    read: false,
  },
  {
    id: "notif-2",
    underPT: "pt-klaimo-digital",
    requestId: 2,
    title: "KLMO-2026-0002 Updated",
    message: "HR approved KLMO-2026-0002. Now awaiting Finance approval.",
    createdAt: "2026-05-28T15:00:00",
    read: false,
  },
];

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
    bankName: "bca",
    accountNumber: "1234567890",
    accountName: "Budi Staff",
  });
  const [reimbursements, setReimbursements] = useState(initialReimbursements);
  const [drafts, setDrafts] = useState(loadDrafts);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [selectedReimbursement, setSelectedReimbursement] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [budgetLimits, setBudgetLimits] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const company = getSelectedCompany();

  const logout = () => {
    clearSelectedCompany();
    navigate("/sign-in");
  };

  const persistDrafts = (next) => {
    setDrafts(next);
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleSaveDraft = (draftData) => {
    const draftId = draftData.id || Date.now();
    const draftRecord = {
      ...draftData,
      id: draftId,
      underPT: company?.id || draftData.underPT,
      savedAt: new Date().toISOString(),
      savedBy: user?.name,
    };
    const exists = drafts.some((d) => d.id === draftId);
    const next = exists
      ? drafts.map((d) => (d.id === draftId ? draftRecord : d))
      : [draftRecord, ...drafts];
    persistDrafts(next);
    navigate("/drafts");
  };

  const handleDeleteDraft = (id) => {
    persistDrafts(drafts.filter((d) => d.id !== id));
  };

  const handleSubmit = (data) => {
    const { draftId, ...rest } = data;
    const year = new Date().getFullYear();
    const count = reimbursements.length + 1;
    const newReimbursement = {
      type: "reimbursement",
      ...rest,
      underPT: company?.id || rest.underPT,
      reimbursementId: `KLMO-${year}-${count.toString().padStart(4, "0")}`,
      submittedBy: user?.name,
      approvals: [
        { role: "hr", label: "HR", status: "current" },
        { role: "finance", label: "Finance", status: "pending" },
        { role: "cfo", label: "CFO", status: "pending" },
        rest.accountType === "cash"
          ? { role: "cashier_tunai", label: "Cashier Tunai", status: "pending" }
          : { role: "cashier_non_tunai", label: "Cashier Non Tunai", status: "pending" },
      ],
    };
    setReimbursements([newReimbursement, ...reimbursements]);
    if (draftId) {
      persistDrafts(drafts.filter((d) => d.id !== draftId));
    }
    if (rest.type === "procurement") {
      navigate("/procurements");
    } else if (rest.type === "cash-advance") {
      navigate("/cash-advances");
    } else {
      navigate("/reimbursements");
    }
  };

  const handleSettle = (id, settlement) => {
    const target = reimbursements.find((r) => r.id === id);
    if (!target) return;
    const updated = { ...target, settlement };
    setReimbursements(reimbursements.map((r) => (r.id === id ? updated : r)));
    setSelectedReimbursement(updated);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        underPT: target.underPT,
        requestId: target.id,
        title: `${target.reimbursementId} Settled`,
        message: `Fund usage report submitted for ${target.reimbursementId}.`,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) =>
      prev.map((n) => (n.underPT === company?.id ? { ...n, read: true } : n))
    );
  };

  const handleSelectNotification = (notif) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    const found = reimbursements.find((r) => r.id === notif.requestId);
    if (found) {
      setSelectedReimbursement(found);
    }
  };

  const decide = (id, notes, decision, file, paymentDate) => {
    const userRole = user?.role;
    if (!userRole || userRole === "staff") return;

    const target = reimbursements.find((r) => r.id === id);
    let actedStage = null;
    let nextStage = null;
    let allCompletedAfter = false;

    setReimbursements(
      reimbursements.map((r) => {
        if (r.id !== id) return r;

        const updatedApprovals = r.approvals.map((approval) => {
          const canAct =
            approval.status === "current" &&
            (userRole === "superuser" || approval.role === userRole);
          if (!canAct) return approval;
          actedStage = approval;
          return {
            ...approval,
            status: decision === "approve" ? "completed" : "rejected",
            approver: user?.name,
            approvedAt: new Date().toISOString(),
            notes,
            ...(decision === "approve" && paymentDate ? { paymentDate } : {}),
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
            nextStage = updatedApprovals[nextIndex];
          }
        }

        allCompletedAfter = updatedApprovals.every(
          (a) => a.status === "completed"
        );
        return {
          ...r,
          approvals: updatedApprovals,
          status: allCompletedAfter ? "approved" : r.status,
          ...(paymentDate ? { paymentDate } : {}),
        };
      })
    );

    if (target && target.submittedBy === user?.name && actedStage) {
      const title =
        decision === "reject"
          ? `${target.reimbursementId} Rejected`
          : allCompletedAfter
            ? `${target.reimbursementId} Approved`
            : `${target.reimbursementId} Updated`;
      const message =
        decision === "reject"
          ? `${actedStage.label} rejected ${target.reimbursementId}${notes ? `: "${notes}"` : "."
          }`
          : allCompletedAfter
            ? `Your request ${target.reimbursementId} has been fully approved.`
            : `${actedStage.label} approved ${target.reimbursementId}. Now awaiting ${nextStage?.label || "next stage"
            } approval.`;
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          underPT: target.underPT,
          requestId: target.id,
          title,
          message,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev,
      ]);
    }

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

  const filteredReimbursements = reimbursements.filter(
    (item) => item.underPT === company?.id
  );

  if (!company) {
    return <Navigate to="/select-company" replace />;
  }

  const budgetRows = budgetCategories.map((cat) => {
    const limit = budgetLimits[company.id]?.[cat.id] ?? cat.defaultBudget;
    const used = reimbursements
      .filter(
        (r) =>
          r.underPT === company.id &&
          r.category === cat.id &&
          r.status !== "rejected"
      )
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
      [company.id]: { ...prev[company.id], [categoryId]: amount },
    }));
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen size="lg" label="Loading..." />;
  }

  const companyDrafts = drafts.filter((d) => d.underPT === company?.id);
  const hasDrafts = companyDrafts.length > 0;
  const hasPendingSettlements = filteredReimbursements.some((r) => {
    const isUnsettled =
      r.type === "cash-advance" && r.status === "approved" && !r.settlement;
    if (!isUnsettled) return false;
    return user?.role === "staff" ? r.submittedBy === user?.name : true;
  });
  const companyNotifications = notifications.filter(
    (n) => n.underPT === company?.id
  );

  return (
    <div className="min-h-screen bg-[#f6f9fc] flex">
      <Sidebar
        company={company}
        user={user}
        hasPendingSettlements={hasPendingSettlements}
        hasDrafts={hasDrafts}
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCalendarOpen(true)}
              aria-label="Open calendar drawer"
              className="p-2 rounded-xl bg-white border border-slate-200/90 text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer"
            >
              <Calendar className="w-5 h-5" />
            </button>
            <NotificationBell
              notifications={companyNotifications}
              onSelectNotification={handleSelectNotification}
              onMarkAllRead={handleMarkAllNotificationsRead}
            />
            <button
              onClick={() => setShowProfile(true)}
              className="w-8 h-8 rounded-full bg-[#2573d9] text-white text-xs font-bold flex items-center justify-center"
            >
              {user?.name?.charAt(0).toUpperCase()}
            </button>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 lg:px-10 py-8">
          <Outlet
            context={{
              user,
              reimbursements: filteredReimbursements,
              drafts: companyDrafts,
              notifications: companyNotifications,
              onSelectNotification: handleSelectNotification,
              onMarkAllNotificationsRead: handleMarkAllNotificationsRead,
              company,
              budgets: budgetRows,
              onSetBudget: user?.role === "superuser" ? handleSetBudget : undefined,
              onSelect: setSelectedReimbursement,
              onSubmit: handleSubmit,
              onSaveDraft: handleSaveDraft,
              onDeleteDraft: handleDeleteDraft,
            }}
          />
        </main>
      </div>

      {selectedReimbursement && (
        <ReimbursementDetailModal
          key={selectedReimbursement.id}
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
              ? (id, notes, file, paymentDate) =>
                  decide(id, notes, "approve", file, paymentDate)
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

      {/* Desktop Bottom-Right Calendar Drawer Toggle */}
      <button
        type="button"
        onClick={() => setIsCalendarOpen(true)}
        aria-label="Open calendar drawer"
        className="hidden lg:flex fixed right-6 bottom-6 z-30 items-center justify-center w-14 h-14 rounded-2xl bg-white border border-slate-200 text-[#2573d9] hover:bg-blue-50 shadow-lg hover:shadow-xl transition-all cursor-pointer"
      >
        <Calendar className="w-6 h-6" />
      </button>

      <CalendarDrawer
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        reimbursements={filteredReimbursements}
        onSelectReimbursement={(item) => {
          setSelectedReimbursement(item);
          setIsCalendarOpen(false);
        }}
      />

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
