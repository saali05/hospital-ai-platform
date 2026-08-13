import React from "react";
import { useNavigate } from "react-router-dom";
import { FileQuestion, Home, ArrowLeft } from "lucide-react";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";

const NotFound = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleBack = () => {
    if (user?.role) {
      navigate(`/${user.role.toLowerCase()}/dashboard`);
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-card p-8 md:p-10 flex flex-col items-center">
        {/* Animated illustration container */}
        <div className="w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center text-primary-500 mb-6 animate-pulse">
          <FileQuestion className="h-12 w-12" />
        </div>

        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">404</h1>
        <h2 className="text-lg font-bold text-slate-700 mt-2">Page Not Found</h2>
        
        <p className="text-sm text-slate-550 mt-3 leading-relaxed">
          We couldn't find the page you're looking for. It might have been moved, deleted, or you might have typed the URL incorrectly.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 w-full mt-8">
          <Button
            variant="secondary"
            onClick={() => navigate(-1)}
            icon={ArrowLeft}
            className="flex-1"
          >
            Go Back
          </Button>
          <Button
            variant="primary"
            onClick={handleBack}
            icon={Home}
            className="flex-1"
          >
            Dashboard
          </Button>
        </div>
      </div>
      
      <p className="text-xs text-slate-400 mt-8">
        &copy; 2026 CarePulse Medical Portal. All rights reserved.
      </p>
    </div>
  );
};

export default NotFound;
