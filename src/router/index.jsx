import { createBrowserRouter, Navigate } from "react-router"
import Signin from "../pages/SignIn"
import ForgotPassword from "../pages/Forgot-Password"
import DashboardLayout from "../components/DashboardLayout"
import ComingSoon from "../components/ComingSoon"
import Overview from "../pages/Dashboard/overview"
import PendingSettlements from "../pages/Settlements"
import Drafts from "../pages/Drafts"
import Reimbursements from "../pages/Reimbursements"
import NewReimbursement from "../pages/Reimbursements/new"
import Budgets from "../pages/Budgets"
import NotFound from "../pages/NotFound"
import SelectCompany from "../pages/SelectCompany"

const router = createBrowserRouter([
    { path: '/', element: <Navigate to="/select-company" replace /> },
    { path: '/select-company', element: <SelectCompany /> },
    { path: '/sign-in', element: <Signin /> },
    { path: '/forgot-password', element: <ForgotPassword /> },
    {
        element: <DashboardLayout />,
        children: [
            { path: '/dashboard', element: <Overview /> },
            { path: '/settlements', element: <PendingSettlements /> },
            { path: '/drafts', element: <Drafts /> },
            {
                path: '/reimbursements',
                element: <Reimbursements key="reimbursement" requestType="reimbursement" />,
            },
            {
                path: '/procurements',
                element: <Reimbursements key="procurement" requestType="procurement" />,
            },
            {
                path: '/cash-advances',
                element: <Reimbursements key="cash-advance" requestType="cash-advance" />,
            },
            { path: '/reimbursements/new', element: <NewReimbursement /> },
            { path: '/categories', element: <ComingSoon title="Kategori Biaya" /> },
            { path: '/companies', element: <ComingSoon title="Daftar Perusahaan" /> },
            { path: '/budgets', element: <Budgets /> },
            { path: '/reporting', element: <ComingSoon title="Reporting" /> },
        ],
    },
    { path: '*', element: <NotFound /> },
])

export default router;
