import React from "react";
import { AlertOctagon, RefreshCw, Home } from "lucide-react";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const ErrorPage = ({ error, resetError }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleHome = () => {
    if (resetError) resetError();
    if (user?.role) {
      navigate(`/${user.role.toLowerCase()}/dashboard`);
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-card p-8 md:p-10 flex flex-col items-center gap-5">
        {/* Icon */}
        <div className="p-5 bg-danger-50 rounded-full">
          <AlertOctagon className="h-14 w-14 text-danger-500" strokeWidth={1.5} />
        </div>

        {/* Text */}
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-extrabold text-slate-800">Something went wrong</h1>
          <p className="text-sm text-slate-500 leading-relaxed">
            An unexpected error occurred while rendering this page. Our team has been notified.
          </p>
          {error?.message && (
            <details className="mt-2 text-left">
              <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-600">
                Show error details
              </summary>
              <pre className="mt-2 text-[11px] text-danger-700 bg-danger-50 rounded-xl p-3 overflow-auto max-h-32 leading-relaxed">
                {error.message}
              </pre>
            </details>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Button
            variant="secondary"
            icon={RefreshCw}
            onClick={() => { if (resetError) resetError(); else window.location.reload(); }}
            className="flex-1"
          >
            Try Again
          </Button>
          <Button
            variant="primary"
            icon={Home}
            onClick={handleHome}
            className="flex-1"
          >
            Dashboard
          </Button>
        </div>
      </div>

      <p className="text-xs text-slate-400 mt-8">
        &copy; {new Date().getFullYear()} CarePulse Medical Portal
      </p>
    </div>
  );
};

/* ─── Class-based Error Boundary wrapper ── */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("[ErrorBoundary]", error, info);
  }

  reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (this.state.hasError) {
      return <ErrorPage error={this.state.error} resetError={this.reset} />;
    }
    return this.props.children;
  }
}

export default ErrorPage;
