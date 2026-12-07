
import { useEffect, useState } from "react";

const API = "http://localhost/spas-api/api/admin";

export default function AssessmentManagement() {
  const [programs, setPrograms] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [programId, setProgramId] = useState("");
  const [assessmentName, setAssessmentName] = useState("");
  const [fullMarks, setFullMarks] = useState("");
  const [displayOrder, setDisplayOrder] = useState("1");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function loadData() {
    setLoading(true);
    setError(false);
    setMessage("");

    try {
      const [programResponse, templateResponse] = await Promise.all([
        fetch(`${API}/programs.php`, { credentials: "include" }),
        fetch(`${API}/assessment-templates.php`, {
          credentials: "include",
        }),
      ]);

      const programResult = await programResponse.json();
      const templateResult = await templateResponse.json();

      if (!programResponse.ok || !programResult.success) {
        throw new Error(
          programResult.message || "Unable to load programs."
        );
      }

      if (!templateResponse.ok || !templateResult.success) {
        throw new Error(
          templateResult.message || "Unable to load assessments."
        );
      }

      const programData = Array.isArray(programResult.programs)
        ? programResult.programs
        : Array.isArray(programResult.data)
          ? programResult.data
          : [];

      const templateData = Array.isArray(templateResult.data)
        ? templateResult.data
        : [];

      setPrograms(programData);
      setTemplates(templateData);

      setProgramId((current) => {
        if (programData.some((p) => String(p.id) === String(current))) {
          return current;
        }
        return programData.length ? String(programData[0].id) : "";
      });
    } catch (err) {
      setError(true);
      setMessage(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError(false);

    if (
      !programId ||
      !assessmentName.trim() ||
      !Number.isFinite(Number(fullMarks)) ||
      Number(fullMarks) <= 0 ||
      !Number.isInteger(Number(displayOrder)) ||
      Number(displayOrder) < 1
    ) {
      setError(true);
      setMessage("Please enter valid assessment details.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API}/assessment-templates.php`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          program_id: Number(programId),
          assessment_name: assessmentName.trim(),
          full_marks: Number(fullMarks),
          display_order: Number(displayOrder),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save assessment.");
      }

      setMessage(result.message || "Assessment added successfully.");
      setAssessmentName("");
      setFullMarks("");
      setDisplayOrder(String(templates.length + 2));

      await loadData();
    } catch (err) {
      setError(true);
      setMessage(err.message || "Unable to save assessment.");
    } finally {
      setSaving(false);
    }
  }

  const selectedTemplates = templates
    .filter((item) => String(item.program_id) === String(programId))
    .sort(
      (a, b) =>
        Number(a.display_order) - Number(b.display_order) ||
        Number(a.id) - Number(b.id)
    );

  const activeCount = selectedTemplates.filter(
    (item) => Number(item.is_active) === 1
  ).length;

  const totalMarks = selectedTemplates.reduce(
    (sum, item) => sum + Number(item.full_marks || 0),
    0
  );

  const selectedProgram = programs.find(
    (item) => String(item.id) === String(programId)
  );

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

  return (
    <div className="min-h-screen bg-slate-50/80 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <span>Admin</span>
              <span>/</span>
              <span className="text-indigo-600">Assessment Management</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Assessment Management
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Configure assessment types and full marks for each academic
              program. Teachers will use these assessments to record student
              marks.
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
          >
            <span className={loading ? "animate-spin" : ""}>↻</span>
            Refresh data
          </button>
        </div>

        {/* Notifications */}
        {message && (
          <div
            role="status"
            className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
              error
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-emerald-200 bg-emerald-50 text-emerald-700"
            }`}
          >
            <span className="text-lg">{error ? "!" : "✓"}</span>
            <p>{message}</p>
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Academic programs"
            value={programs.length}
            description="Available programs"
            icon="▦"
            color="indigo"
          />

          <SummaryCard
            label="Assessment types"
            value={selectedTemplates.length}
            description={selectedProgram?.program_name || "Selected program"}
            icon="▤"
            color="blue"
          />

          <SummaryCard
            label="Active assessments"
            value={activeCount}
            description="Available for use"
            icon="✓"
            color="emerald"
          />

          <SummaryCard
            label="Combined full marks"
            value={Number(totalMarks.toFixed(2))}
            description="Sum of assessment maximums"
            icon="%"
            color="amber"
          />
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
          {/* Create assessment form */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-1">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600">
                  +
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Add Assessment
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Define a new assessment type
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              <div>
                <label
                  htmlFor="program"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Academic program <span className="text-red-500">*</span>
                </label>

                <select
                  id="program"
                  value={programId}
                  onChange={(event) => setProgramId(event.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Select a program</option>
                  {programs.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.program_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="assessmentName"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Assessment name <span className="text-red-500">*</span>
                </label>

                <input
                  id="assessmentName"
                  type="text"
                  value={assessmentName}
                  onChange={(event) => setAssessmentName(event.target.value)}
                  placeholder="e.g. Internal, Mid-Term"
                  maxLength={100}
                  className={inputClass}
                  required
                />

                <p className="mt-2 text-xs text-slate-400">
                  Choose any assessment name your college uses.
                </p>
              </div>

              <div>
                <label
                  htmlFor="fullMarks"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full marks <span className="text-red-500">*</span>
                </label>

                <input
                  id="fullMarks"
                  type="number"
                  min="0.01"
                  max="9999.99"
                  step="0.01"
                  value={fullMarks}
                  onChange={(event) => setFullMarks(event.target.value)}
                  placeholder="Enter maximum marks"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="displayOrder"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Display order
                </label>

                <input
                  id="displayOrder"
                  type="number"
                  min="1"
                  step="1"
                  value={displayOrder}
                  onChange={(event) => setDisplayOrder(event.target.value)}
                  className={inputClass}
                  required
                />

                <p className="mt-2 text-xs text-slate-400">
                  Determines the order in which assessments appear.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving || loading || !programId}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <span className="animate-spin">↻</span>
                    Saving assessment...
                  </>
                ) : (
                  <>
                    <span className="text-lg leading-none">+</span>
                    Add assessment
                  </>
                )}
              </button>
            </form>

            <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-6">
              <p className="text-xs leading-5 text-slate-500">
                <strong className="text-slate-700">Note:</strong> Assessment
                templates are configured by program and intended to be reused
                across its academic levels.
              </p>
            </div>
          </section>

          {/* Assessment table */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Assessment Templates
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  View the configured assessments for a program.
                </p>
              </div>

              <span className="inline-flex w-fit items-center rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                {selectedTemplates.length}{" "}
                {selectedTemplates.length === 1 ? "assessment" : "assessments"}
              </span>
            </div>

            <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
              <label
                htmlFor="filterProgram"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Filter by program
              </label>

              <select
                id="filterProgram"
                value={programId}
                onChange={(event) => setProgramId(event.target.value)}
                className={`${inputClass} sm:max-w-sm`}
              >
                <option value="">Select a program</option>
                {programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.program_name}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="space-y-4 p-6">
                <div className="h-5 w-1/3 animate-pulse rounded bg-slate-100" />
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : !programId ? (
              <EmptyState
                title="Select an academic program"
                description="Choose a program to view its assessment templates."
              />
            ) : selectedTemplates.length === 0 ? (
              <EmptyState
                title="No assessments yet"
                description="Add the first assessment using the form. It will appear here after saving."
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 bg-white text-xs uppercase tracking-wider text-slate-500">
                        <th className="px-5 py-4 font-semibold sm:px-6">
                          Order
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Assessment
                        </th>
                        <th className="px-5 py-4 font-semibold">
                          Full marks
                        </th>
                        <th className="px-5 py-4 font-semibold">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {selectedTemplates.map((item, index) => (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4 sm:px-6">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                              {item.display_order || index + 1}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-800">
                              {item.assessment_name}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Assessment #{item.id}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <span className="font-bold tabular-nums text-slate-800">
                              {Number(item.full_marks).toLocaleString(
                                undefined,
                                { maximumFractionDigits: 2 }
                              )}
                            </span>
                            <span className="ml-1 text-xs text-slate-400">
                              marks
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                                Number(item.is_active) === 1
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-500"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  Number(item.is_active) === 1
                                    ? "bg-emerald-500"
                                    : "bg-slate-400"
                                }`}
                              />
                              {Number(item.is_active) === 1
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                    <tfoot>
                      <tr className="border-t border-slate-200 bg-slate-50">
                        <td
                          colSpan={2}
                          className="px-5 py-4 text-sm font-semibold text-slate-600 sm:px-6"
                        >
                          Total full marks
                        </td>
                        <td
                          colSpan={2}
                          className="px-5 py-4 text-base font-bold text-slate-900"
                        >
                          {Number(totalMarks.toFixed(2))} marks
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="border-t border-slate-100 px-5 py-4 sm:px-6">
                  <p className="text-xs leading-5 text-slate-500">
                    Total full marks are the sum of all configured assessment
                    maximums. Check your college's grading scheme before
                    finalizing the structure.
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, description, icon, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${colors[color]}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-3 truncate text-xs text-slate-400">{description}</p>
    </div>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
        ▤
      </div>
      <h3 className="font-semibold text-slate-800">{title}</h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}
