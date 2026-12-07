
import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost/spas-api/api/admin/batches.php";

const currentYear = new Date().getFullYear();

function getSuggestedGraduationYear(program, admissionYear) {
  if (!program || !admissionYear) return "";

  const duration = Number(program.duration);

  if (!Number.isFinite(duration) || duration <= 0) return "";

  // Semester programs: 2 semesters per year.
  // Year-based programs: duration is already in years.
  const years =
    program.duration_type === "semester"
      ? Math.ceil(duration / 2)
      : duration;

  return Number(admissionYear) + years;
}

export default function BatchesPage() {
  const [programs, setPrograms] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingBatchId, setUpdatingBatchId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    program_id: "",
    admission_year: String(currentYear),
    expected_graduation_year: "",
    batch_name: "",
  });

  const loadBatches = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load batches.");
      }

      setPrograms(data.programs || []);
      setBatches(data.batches || []);
    } catch (err) {
      setError(err.message || "Unable to load batches.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const selectedProgram = programs.find(
    (program) => String(program.id) === String(form.program_id)
  );

  // Generate helpful defaults without overwriting user edits.
  useEffect(() => {
    if (!selectedProgram || !form.admission_year) return;

    const suggestedName =
      `${selectedProgram.program_name} Batch ${form.admission_year}`;

    const suggestedGraduation = getSuggestedGraduationYear(
      selectedProgram,
      form.admission_year
    );

    setForm((previous) => ({
      ...previous,
      batch_name: suggestedName,
      expected_graduation_year: suggestedGraduation
        ? String(suggestedGraduation)
        : "",
    }));
  }, [form.program_id, form.admission_year, selectedProgram]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.program_id) {
      setError("Please select an academic program.");
      return;
    }

    const admissionYear = Number(form.admission_year);
    const graduationYear =
      form.expected_graduation_year === ""
        ? null
        : Number(form.expected_graduation_year);

    if (
      !Number.isInteger(admissionYear) ||
      admissionYear < 2000 ||
      admissionYear > 2100
    ) {
      setError("Enter a valid admission year between 2000 and 2100.");
      return;
    }

    if (
      graduationYear !== null &&
      (!Number.isInteger(graduationYear) ||
        graduationYear < admissionYear ||
        graduationYear > admissionYear + 20)
    ) {
      setError(
        "Expected graduation year must be between the admission year and 20 years after it."
      );
      return;
    }

    if (!form.batch_name.trim()) {
      setError("Please enter a batch name.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          program_id: Number(form.program_id),
          admission_year: admissionYear,
          expected_graduation_year: graduationYear,
          batch_name: form.batch_name.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to create batch.");
      }

      setSuccess(data.message || "Batch created successfully.");

      setForm({
        program_id: "",
        admission_year: String(currentYear),
        expected_graduation_year: "",
        batch_name: "",
      });

      await loadBatches();
    } catch (err) {
      setError(err.message || "Unable to create batch.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleBatch(batch) {
    if (saving || updatingBatchId !== null) return;

    const nextStatus = Number(batch.is_active) === 1 ? 0 : 1;

    const confirmed = window.confirm(
      `${nextStatus === 1 ? "Activate" : "Deactivate"} ${batch.batch_name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setUpdatingBatchId(Number(batch.id));

    try {
      const response = await fetch(API_URL, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: Number(batch.id),
          is_active: nextStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update batch status.");
      }

      setSuccess(data.message || "Batch status updated.");
      await loadBatches();
    } catch (err) {
      setError(err.message || "Unable to update batch status.");
    } finally {
      setUpdatingBatchId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">
          Batch Management
        </h1>
        <p className="mt-2 text-slate-400">
          Create admission batches and manage them separately for each
          academic program.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300"
        >
          {success}
        </div>
      )}

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-semibold text-cyan-300">
          Create New Batch
        </h2>

        <form onSubmit={handleCreate} className="grid gap-5 md:grid-cols-2">
          <div>
            <label
              htmlFor="program_id"
              className="mb-2 block text-sm text-slate-300"
            >
              Academic Program *
            </label>
            <select
              id="program_id"
              name="program_id"
              value={form.program_id}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-white"
            >
              <option value="">Select program</option>
              {programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.program_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="admission_year"
              className="mb-2 block text-sm text-slate-300"
            >
              Admission Year *
            </label>
            <input
              id="admission_year"
              type="number"
              name="admission_year"
              min="2000"
              max="2100"
              value={form.admission_year}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-white"
            />
          </div>

          <div>
            <label
              htmlFor="expected_graduation_year"
              className="mb-2 block text-sm text-slate-300"
            >
              Expected Graduation Year
            </label>
            <input
              id="expected_graduation_year"
              type="number"
              name="expected_graduation_year"
              min="2000"
              max="2120"
              value={form.expected_graduation_year}
              onChange={handleChange}
              placeholder="Optional"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-white"
            />
            <p className="mt-1 text-xs text-slate-500">
              Suggested from program duration. Verify against your
              college's actual academic schedule.
            </p>
          </div>

          <div>
            <label
              htmlFor="batch_name"
              className="mb-2 block text-sm text-slate-300"
            >
              Batch Name *
            </label>
            <input
              id="batch_name"
              type="text"
              name="batch_name"
              value={form.batch_name}
              onChange={handleChange}
              maxLength={100}
              required
              placeholder="e.g. BCA Batch 2027"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-3 text-white"
            />
          </div>

          {selectedProgram && (
            <div className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 p-4 md:col-span-2">
              <p className="text-sm text-slate-300">
                <span className="font-medium text-cyan-300">
                  Batch preview:
                </span>{" "}
                {form.batch_name || "Enter a batch name"}
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Program: {selectedProgram.program_name} · Admission:{" "}
                {form.admission_year || "Not set"} · Expected graduation:{" "}
                {form.expected_graduation_year || "Not set"}
              </p>
            </div>
          )}

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving || loading || programs.length === 0}
              className="rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Batch"}
            </button>

            {programs.length === 0 && !loading && (
              <p className="mt-2 text-sm text-amber-300">
                No active programs found. Create or activate a program first.
              </p>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Existing Batches
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              {batches.length} batch{batches.length === 1 ? "" : "es"} found
            </p>
          </div>

          <button
            type="button"
            onClick={loadBatches}
            disabled={loading || saving || updatingBatchId !== null}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <p className="py-8 text-center text-slate-400">
            Loading batches...
          </p>
        ) : batches.length === 0 ? (
          <p className="py-8 text-center text-slate-400">
            No batches found. Create your first batch above.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="px-3 py-4">Batch</th>
                  <th className="px-3 py-4">Program</th>
                  <th className="px-3 py-4">Admission</th>
                  <th className="px-3 py-4">Expected Graduation</th>
                  <th className="px-3 py-4">Students</th>
                  <th className="px-3 py-4">Status</th>
                  <th className="px-3 py-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {batches.map((batch) => {
                  const active = Number(batch.is_active) === 1;
                  const updating =
                    updatingBatchId === Number(batch.id);

                  return (
                    <tr
                      key={batch.id}
                      className="border-b border-slate-800/70 last:border-0"
                    >
                      <td className="px-3 py-4 font-medium text-white">
                        {batch.batch_name}
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {batch.program_name}
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {batch.admission_year}
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {batch.expected_graduation_year || "Not set"}
                      </td>
                      <td className="px-3 py-4 text-slate-300">
                        {batch.student_count ?? 0}
                      </td>
                      <td className="px-3 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            active
                              ? "bg-emerald-400/10 text-emerald-300"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <button
                          type="button"
                          onClick={() => toggleBatch(batch)}
                          disabled={
                            saving || updatingBatchId !== null
                          }
                          className={`rounded-lg border px-3 py-2 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                            active
                              ? "border-red-400/30 text-red-300 hover:bg-red-400/10"
                              : "border-emerald-400/30 text-emerald-300 hover:bg-emerald-400/10"
                          }`}
                        >
                          {updating
                            ? "Updating..."
                            : active
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
