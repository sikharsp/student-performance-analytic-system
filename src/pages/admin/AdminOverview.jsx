
export default function AdminOverview() {
  return (
    <div>
      <p className="text-sm font-medium text-cyan-400">
        ADMINISTRATION
      </p>

      <h1 className="mt-2 text-3xl font-bold">
        Dashboard Overview
      </h1>

      <p className="mt-3 text-slate-400">
        Welcome to the Student Performance Analytics System.
        Manage academic records, programs, and student performance
        from this dashboard.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="font-semibold">Institutional Records</h2>
          <p className="mt-2 text-sm text-slate-400">
            Manage student and teacher records.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="font-semibold">Academic Programs</h2>
          <p className="mt-2 text-sm text-slate-400">
            Manage programs offered by your institution.
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="font-semibold">Performance Analytics</h2>
          <p className="mt-2 text-sm text-slate-400">
            Analyze student performance and academic trends.
          </p>
        </div>
      </div>
    </div>
  );
}
