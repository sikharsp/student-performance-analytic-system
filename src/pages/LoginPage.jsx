
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";

export default function LoginPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const result = await loginUser({
        email: form.email.trim(),
        password: form.password,
      });

      const user = result?.user;

      if (!user || !user.role) {
        throw new Error(
          "Invalid response from the server. Please try again."
        );
      }

      // The backend determines the user's role.
      switch (user.role) {
        case "admin":
          navigate("/admin", { replace: true });
          break;

        case "teacher":
          navigate("/teacher-dashboard", { replace: true });
          break;

        case "student":
          navigate("/student-dashboard", { replace: true });
          break;

        default:
          setError("This account does not have a supported role.");
      }
    } catch (err) {
      setError(
        err.message || "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left branding panel */}
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 p-12 lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -left-20 top-32 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl" />

          <Link to="/" className="relative flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400 font-bold text-slate-950">
              SP
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-wide">SPAS</h1>
              <p className="text-sm text-slate-400">
                Student Performance Analytics
              </p>
            </div>
          </Link>

          <div className="relative max-w-lg">
            <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
              Welcome back
            </span>

            <h2 className="mt-8 text-4xl font-bold leading-tight xl:text-5xl">
              Understand your performance. Shape your future.
            </h2>

            <p className="mt-6 text-lg leading-8 text-slate-300">
              Access your academic information, monitor progress, and
              discover opportunities to improve with SPAS.
            </p>

            <div className="mt-10 space-y-4">
              {[
                "View academic performance",
                "Track attendance and results",
                "Discover areas for improvement",
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cyan-400/15 text-cyan-300">
                    ✓
                  </span>
                  <span className="text-slate-300">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative text-sm text-slate-500">
            © {new Date().getFullYear()} SPAS. All rights reserved.
          </p>
        </aside>

        {/* Login form */}
        <main className="flex items-center justify-center px-5 py-12 sm:px-10">
          <div className="w-full max-w-md">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-300"
            >
              ← Back to home
            </Link>

            <div className="mb-8 mt-10">
              <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
                Account access
              </p>

              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                Sign in to SPAS
              </h2>

              <p className="mt-3 leading-6 text-slate-400">
                Enter your registered email and password to continue.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  maxLength={150}
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3.5 outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3.5 pr-20 outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((previous) => !previous)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-cyan-300 hover:text-cyan-200"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-cyan-400 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-800" />
              <span className="text-xs text-slate-500">NEW TO SPAS?</span>
              <div className="h-px flex-1 bg-slate-800" />
            </div>

            <Link
              to="/register"
              className="block w-full rounded-xl border border-slate-700 px-5 py-3.5 text-center font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
            >
              Create an account
            </Link>

            <p className="mt-8 text-center text-xs leading-5 text-slate-500">
              Access is available to users with authorized college records.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
