
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [registeredDetails, setRegisteredDetails] = useState(null);

  const [form, setForm] = useState({
    name: "",
    institutionalId: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading || success) return;

    setError("");
    setSuccess("");

    if (!form.terms) {
      setError("Please accept the terms and conditions.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8 || form.password.length > 72) {
      setError("Password must contain 8 to 72 characters.");
      return;
    }

    setLoading(true);

    try {
      const result = await registerUser({
        institutional_id: form.institutionalId.trim(),
        full_name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      setRegisteredDetails({
        name: form.name.trim(),
        institutionalId: form.institutionalId.trim(),
        email: form.email.trim().toLowerCase(),
      });

      setSuccess(
        result.message ||
          "Registration successful. You can now log in."
      );
    } catch (err) {
      setError(err.message || "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Left branding panel */}
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 p-12 lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -right-24 top-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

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
              Academic insights, simplified
            </span>

            <h2 className="mt-8 text-4xl font-bold leading-tight xl:text-5xl">
              Your academic journey starts here.
            </h2>

            <p className="mt-6 text-lg leading-8 text-slate-300">
              Track academic progress, understand your performance,
              and make better decisions with data-driven insights.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-2xl font-bold text-cyan-300">Track</p>
                <p className="mt-2 text-sm text-slate-400">
                  Academic progress
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <p className="text-2xl font-bold text-cyan-300">Improve</p>
                <p className="mt-2 text-sm text-slate-400">
                  Learning outcomes
                </p>
              </div>
            </div>
          </div>

          <p className="relative text-sm text-slate-500">
            © {new Date().getFullYear()} SPAS. All rights reserved.
          </p>
        </aside>

        {/* Registration section */}
        <main className="flex items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-xl">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-300"
            >
              ← Back to home
            </Link>

            <div className="mb-8 mt-8">
              <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
                Create an account
              </p>

              <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                {success ? "Registration Complete!" : "Join SPAS"}
              </h2>

              <p className="mt-3 leading-6 text-slate-400">
                {success
                  ? "Your account has been created successfully."
                  : "Register using the ID and name issued by your college."}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
              >
                {error}
              </div>
            )}

            {/* Success summary */}
            {success && registeredDetails && (
              <div
                role="status"
                aria-live="polite"
                className="mb-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-400/10 text-2xl text-emerald-300">
                    ✓
                  </div>

                  <div>
                    <h3 className="font-semibold text-emerald-300">
                      Registration successful
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Your submitted details are shown below.
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 rounded-xl bg-slate-900 p-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-sm text-slate-400">
                      Full name
                    </span>
                    <span className="text-sm font-medium">
                      {registeredDetails.name}
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-sm text-slate-400">
                      College ID
                    </span>
                    <span className="text-sm font-medium">
                      {registeredDetails.institutionalId}
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-sm text-slate-400">
                      Email address
                    </span>
                    <span className="break-all text-sm font-medium">
                      {registeredDetails.email}
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-sm text-slate-400">
                  {success}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/login", {
                      replace: true,
                      state: {
                        email: registeredDetails.email,
                        registered: true,
                      },
                    })
                  }
                  className="mt-5 w-full rounded-xl bg-cyan-400 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-300"
                >
                  Continue to Login →
                </button>
              </div>
            )}

            {/* Hide the form after successful registration */}
            {!success && (
              <>
                <div className="mb-6 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-4">
                  <p className="text-sm font-medium text-cyan-300">
                    Authorized college registration
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-400">
                    Your college ID determines your role. Your name
                    must match the authorized college record.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-300">
                      Full name
                    </label>

                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your registered full name"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="institutionalId" className="mb-2 block text-sm font-medium text-slate-300">
                      College-issued ID
                    </label>

                    <input
                      id="institutionalId"
                      name="institutionalId"
                      type="text"
                      autoComplete="off"
                      required
                      maxLength={50}
                      value={form.institutionalId}
                      onChange={handleChange}
                      placeholder="Enter your college-issued ID"
                      className={inputClass}
                    />

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Your ID must already exist in the records maintained
                      by the SPAS administrator.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-300">
                      Email address
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={150}
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-300">
                      Password
                    </label>

                    <div className="relative">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        maxLength={72}
                        value={form.password}
                        onChange={handleChange}
                        placeholder="Create a strong password"
                        className={`${inputClass} pr-20`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword((previous) => !previous)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-cyan-300"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium text-slate-300">
                      Confirm password
                    </label>

                    <div className="relative">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        maxLength={72}
                        value={form.confirmPassword}
                        onChange={handleChange}
                        placeholder="Enter your password again"
                        className={`${inputClass} pr-20`}
                      />

                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((previous) => !previous)}
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-cyan-300"
                      >
                        {showConfirmPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 text-sm text-slate-400">
                    <input
                      name="terms"
                      type="checkbox"
                      checked={form.terms}
                      onChange={handleChange}
                      className="mt-1 accent-cyan-400"
                    />

                    <span>
                      I confirm that my details are accurate and agree
                      to the terms of using SPAS.
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full rounded-xl bg-cyan-400 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? "Creating account..." : "Create account"}
                  </button>
                </form>

                <p className="mt-7 text-center text-sm text-slate-400">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    Sign in
                  </Link>
                </p>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
