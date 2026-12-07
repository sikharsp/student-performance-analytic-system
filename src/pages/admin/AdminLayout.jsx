
import { NavLink, Outlet, useNavigate } from "react-router-dom";

const navigation = [
  { name: "Overview", path: "/admin", end: true },
  { name: "Institutional Records", path: "/admin/records" },
  { name: "Programs", path: "/admin/programs" },
  { name: "Batches", path: "/admin/batches" },
  { name: "Semesters", path: "/admin/semesters" },
  { name: "Subjects", path: "/admin/subjects" },
  { name: "Students", path: "/admin/students" },
  { name: "Teacher Assignments", path: "/admin/teachers" },
  { name: "Assessment Management", path: "/admin/assessment" },
  // { name: "Enrollments", path: "/admin/enrollments" },
  { name: "Promote Students", path: "/admin/promote-students" },
];

export default function AdminLayout() {
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      const response = await fetch(
        "http://localhost/spas-api/api/auth/logout.php",
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!response.ok) {
        throw new Error("Logout failed.");
      }

      navigate("/login", { replace: true });
    } catch (error) {
      alert(error.message || "Unable to log out.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white md:flex">
      <aside className="w-full border-b border-slate-800 bg-slate-900 p-5 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-cyan-400">
            SPAS
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Admin Panel
          </p>
        </div>

        <nav className="flex flex-wrap gap-2 md:flex-col">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2.5 text-sm transition ${
                  isActive
                    ? "bg-cyan-400/10 font-semibold text-cyan-300"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-6 w-full rounded-lg border border-red-400/30 px-4 py-2.5 text-sm text-red-300 transition hover:bg-red-400/10"
        >
          Logout
        </button>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
