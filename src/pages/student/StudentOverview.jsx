
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost/spas-api/api/auth/me.php";

function StudentOverview() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!cancelled && response.ok && data.success && data.user) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Failed to load student information:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-slate-400">Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section>
        <p className="text-sm font-semibold tracking-wider text-cyan-400">
          STUDENT PORTAL
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">
          Welcome, {user?.full_name || user?.name || "Student"}!
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 md:text-base">
          Monitor your academic progress, review your assessment marks, and
          understand your performance through SPAS.
        </p>
      </section>

      {/* Dashboard Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {/* Results */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-cyan-500/40">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-2xl text-cyan-400">
            ▤
          </div>

          <h2 className="mt-5 text-lg font-semibold text-white">
            My Results
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            View your subject-wise marks, assessment details, and percentages.
          </p>

          <Link
            to="/student/results"
            className="mt-5 inline-flex items-center gap-2 font-medium text-cyan-400 transition hover:text-cyan-300"
          >
            View Results <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Performance Analysis */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-violet-500/40">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-2xl text-violet-400">
            ◷
          </div>

          <h2 className="mt-5 text-lg font-semibold text-white">
            Performance Analysis
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Identify your strengths and find subjects where you may need more
            practice.
          </p>

          <span className="mt-5 inline-block text-sm text-slate-500">
            Coming soon
          </span>
        </div>

        {/* Score Prediction */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 transition hover:border-emerald-500/40">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-2xl text-emerald-400">
            ↗
          </div>

          <h2 className="mt-5 text-lg font-semibold text-white">
            Score Prediction
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Explore predicted scores based on your available assessment
            results.
          </p>

          <span className="mt-5 inline-block text-sm text-slate-500">
            Coming soon
          </span>
        </div>
      </section>

      {/* Academic Information */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-xl">
            📚
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Your Academic Journey
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Your results will appear here as your teachers enter and save
              assessment marks. GPA calculation and performance analysis can
              be added once the required academic results are available.
            </p>

            <Link
              to="/student/results"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300"
            >
              Check your results <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default StudentOverview;
