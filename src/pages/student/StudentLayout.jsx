
import { NavLink, Outlet, useNavigate } from "react-router-dom";

const API_URL = "http://localhost/spas-api/api/auth/logout.php";

function StudentLayout() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await fetch(API_URL, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      navigate("/login", { replace: true });
    }
  };

  const linkClass = ({ isActive }) =>
    `block rounded-lg px-4 py-3 transition-colors ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-800 bg-slate-900 md:block">
        <div className="border-b border-slate-800 p-6">
          <h1 className="text-2xl font-bold text-blue-400">SPAS</h1>
          <p className="mt-1 text-sm text-slate-400">
            Student Portal
          </p>
        </div>

        <nav className="space-y-2 p-4">
          <NavLink to="/student" end className={linkClass}>
            Dashboard
          </NavLink>

          <NavLink to="/student/results" className={linkClass}>
            My Results
          </NavLink>

          <NavLink to="/student/results-history" className={linkClass}>
            Results History
          </NavLink>

          <NavLink to="/student/attendance" className={linkClass}>
            My Attendance
          </NavLink>
         <NavLink to="/student/assignments" className={linkClass}>
            Student Assignments
          </NavLink>
        </nav>

        <div className="absolute bottom-0 w-full border-t border-slate-800 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-lg bg-red-600 px-4 py-3 font-medium text-white transition hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen md:ml-64">
        <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900 px-5 py-5 md:px-8">
          <h2 className="text-xl font-semibold">Student Dashboard</h2>
          <p className="mt-1 text-sm text-slate-400">
            View your academic performance, results, and attendance.
          </p>
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default StudentLayout;
