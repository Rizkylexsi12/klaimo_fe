import { createBrowserRouter, Navigate } from "react-router"
import Signin from "../pages/SignIn"
import Signup from "../pages/SignUp"
import ForgotPassword from "../pages/Forgot-Password"
import DashboardLayout from "../components/DashboardLayout"
import ComingSoon from "../components/ComingSoon"
import Overview from "../pages/Dashboard/overview"
import Tasks from "../pages/Tasks"
import Reimbursements from "../pages/Reimbursements"
import PendingReimbursements from "../pages/Reimbursements/pending"
import ApprovedReimbursements from "../pages/Reimbursements/approved"
import RejectedReimbursements from "../pages/Reimbursements/rejected"
import NewReimbursement from "../pages/Reimbursements/new"

const router = createBrowserRouter([
    { path: '/', element: <Navigate to="/dashboard" replace /> },
    { path: '/sign-in', element: <Signin /> },
    { path: '/sign-up', element: <Signup /> },
    { path: '/forgot-password', element: <ForgotPassword /> },
    {
        element: <DashboardLayout />,
        children: [
            { path: '/dashboard', element: <Overview /> },
            { path: '/tasks', element: <Tasks /> },
            { path: '/reimbursements', element: <Reimbursements /> },
            { path: '/reimbursements/new', element: <NewReimbursement /> },
            { path: '/reimbursements/pending', element: <PendingReimbursements /> },
            { path: '/reimbursements/approved', element: <ApprovedReimbursements /> },
            { path: '/reimbursements/rejected', element: <RejectedReimbursements /> },
            { path: '/invoices', element: <ComingSoon title="Invoices" /> },
            { path: '/categories', element: <ComingSoon title="Kategori Biaya" /> },
            { path: '/companies', element: <ComingSoon title="Daftar Perusahaan" /> },
            { path: '/budgets', element: <ComingSoon title="Budgets" /> },
            { path: '/reporting', element: <ComingSoon title="Reporting" /> },
        ],
    },
])

export default router;
