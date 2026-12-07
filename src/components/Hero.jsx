import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-slate-950 pt-32 pb-20"
    >
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute left-1/4 top-20 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="absolute right-1/4 top-40 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2">
        {/* Text */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-400">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            Smart Academic Analytics
          </div>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            Understand Performance.
            <span className="block text-blue-500">Improve Potential.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-400">
            Student Performance Analytics System helps institutions track,
            analyze and understand academic performance using meaningful data
            and intelligent analytics.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/login"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              Get Started
            </Link>

            <a
              href="#features"
              className="rounded-lg border border-slate-700 px-6 py-3 font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
            >
              Explore Features
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-8 text-sm text-slate-400">
            <div>
              <p className="text-2xl font-bold text-white">Analytics</p>
              <p>Performance Insights</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">Trends</p>
              <p>Academic Progress</p>
            </div>

            <div>
              <p className="text-2xl font-bold text-white">Reports</p>
              <p>Data Driven Results</p>
            </div>
          </div>
        </div>

        {/* Dashboard Preview */}
        <div className="relative">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl shadow-blue-950/30">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">Performance Overview</p>
                <h3 className="mt-1 text-xl font-semibold text-white">
                  Student Analytics
                </h3>
              </div>

              <div className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm text-blue-400">
                2026
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-slate-800 p-4">
                <p className="text-xs text-slate-400">GPA</p>
                <p className="mt-2 text-2xl font-bold text-white">3.72</p>
              </div>

              <div className="rounded-xl bg-slate-800 p-4">
                <p className="text-xs text-slate-400">Attendance</p>
                <p className="mt-2 text-2xl font-bold text-white">91%</p>
              </div>

              <div className="rounded-xl bg-slate-800 p-4">
                <p className="text-xs text-slate-400">Progress</p>
                <p className="mt-2 text-2xl font-bold text-green-400">+12%</p>
              </div>
            </div>

            {/* Chart */}
            <div className="mt-5 rounded-xl bg-slate-800 p-5">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-sm font-medium text-white">
                  Performance Trend
                </p>

                <span className="text-xs text-green-400">Improving</span>
              </div>

              <div className="flex h-40 items-end gap-3">
                {[42, 55, 48, 65, 61, 76, 84].map((height, index) => (
                  <div key={index} className="flex flex-1 items-end">
                    <div
                      className="w-full rounded-t-md bg-blue-500/70 transition hover:bg-blue-400"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-between text-xs text-slate-500">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
                <span>Jul</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
