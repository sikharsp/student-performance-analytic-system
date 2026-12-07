import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

const API_URL = "http://localhost/spas-api/api/auth/me.php";

function ProtectedRoute({ children, requiredRole }) {
  const [status, setStatus] = useState("checking");
  const [user, setUser] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (cancelled) return;

        if (!response.ok || !data.success || !data.user) {
          setStatus("unauthenticated");
          return;
        }

        setUser(data.user);

        if (data.user.role !== requiredRole) {
          setStatus("wrong-role");
          return;
        }

        setStatus("authenticated");
      } catch (error) {
        if (!cancelled) {
          setStatus("error");
        }
      }
    }

    checkSession();

    return () => {
      cancelled = true;
    };
  }, [requiredRole]);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">
        Checking your session...
      </div>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (status === "wrong-role") {
    return (
      <Navigate
        to={
          user?.role === "admin"
            ? "/admin"
            : user?.role === "teacher"
            ? "/teacher"
            : user?.role === "student"
            ? "/student"
            : "/login"
        }
        replace
      />
    );
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-950 text-slate-200">
        <p>Unable to verify your session.</p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-cyan-600 px-4 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
