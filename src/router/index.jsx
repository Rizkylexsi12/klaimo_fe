import { createBrowserRouter } from "react-router"
import Signin from "../pages/SignIn"
import Signup from "../pages/SignUp"
import Dashboard from "../pages/Dashboard"
import ForgotPassword from "../pages/Forgot-Password"

const router = createBrowserRouter([
    {
        path: '/sign-in',
        element: <Signin />
    },
    {
        path: '/sign-up',
        element: <Signup />
    },
    {
        path: '/forgot-password',
        element: <ForgotPassword />
    },
    {
        path: '/dashboard',
        element: <Dashboard />
    },
])

export default router;