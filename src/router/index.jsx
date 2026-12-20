import { createBrowserRouter, Navigate } from "react-router"
import Signin from "../pages/SignIn"
import ForgotPassword from "../pages/Forgot-Password"
import DashboardLayout from "../components/DashboardLayout"
import ComingSoon from "../components/ComingSoon"
import Overview from "../pages/Dashboard/overview"
import Tasks from "../pages/Tasks"
import Reimbursements from "../pages/Reimbursements"
import NewReimbursement from "../pages/Reimbursements/new"
import Budgets from "../pages/Budgets"
import NotFound from "../pages/NotFound"

const router = createBrowserRouter([
    { path: '/', element: <Navigate to="/dashboard" replace /> },
    { path: '/sign-in', element: <Signin /> },
    { path: '/forgot-password', element: <ForgotPassword /> },
    {
        element: <DashboardLayout />,
        children: [
            { path: '/dashboard', element: <Overview /> },
            { path: '/tasks', element: <Tasks /> },
            { path: '/reimbursements', element: <Reimbursements /> },
            { path: '/reimbursements/new', element: <NewReimbursement /> },
            { path: '/invoices', element: <ComingSoon title="Invoices" /> },
            { path: '/categories', element: <ComingSoon title="Kategori Biaya" /> },
            { path: '/companies', element: <ComingSoon title="Daftar Perusahaan" /> },
            { path: '/budgets', element: <Budgets /> },
            { path: '/reporting', element: <ComingSoon title="Reporting" /> },
            { path: '/loan', element: <ComingSoon title="Loans" /> },
        ],
    },
    { path: '*', element: <NotFound /> },
])

export default router;
