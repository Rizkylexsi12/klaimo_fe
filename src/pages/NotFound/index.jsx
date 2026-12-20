import { Link } from "react-router";
import Button from "../../components/Button";

function NotFound() {
  return (
    <div className="min-h-screen w-full bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center space-y-5">
        <p className="text-7xl font-extrabold text-indigo-600">404</p>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-900">Page Not Found</h1>
          <p className="text-sm text-slate-500">
            Sorry, the page you are looking for does not exist or has been moved.
          </p>
        </div>
        <div className="pt-2">
          <Link to="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
