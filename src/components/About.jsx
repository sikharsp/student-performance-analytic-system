export default function About() {
  return (
    <section id="about" className="bg-slate-900 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
            About SPAS
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            A Smarter Approach to Academic Performance
          </h2>

          <p className="mt-6 leading-8 text-slate-400">
            Student Performance Analytics System is a web-based academic
            analytics platform designed to organize student academic records
            and provide meaningful performance insights.
          </p>

          <p className="mt-4 leading-8 text-slate-400">
            Instead of relying only on individual marks or manually prepared
            reports, SPAS combines academic information such as attendance,
            assignments, internal marks and examination results to analyze
            student performance.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-3xl font-bold text-blue-400">GPA</p>
            <p className="mt-2 text-sm text-slate-400">
              Weighted academic calculation
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-3xl font-bold text-cyan-400">Trend</p>
            <p className="mt-2 text-sm text-slate-400">
              Performance over time
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-3xl font-bold text-green-400">Data</p>
            <p className="mt-2 text-sm text-slate-400">
              Centralized academic records
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6">
            <p className="text-3xl font-bold text-purple-400">Reports</p>
            <p className="mt-2 text-sm text-slate-400">
              Meaningful academic reports
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}