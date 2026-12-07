
import { useEffect, useState } from "react";

const API_URL = "http://localhost/spas-api/api/admin/programs.php";

export default function ProgramsManagement() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    program_name: "",
    duration_type: "semester",
    duration: "8",
  });

  async function loadPrograms() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load programs.");
      }

      setPrograms(result.programs || []);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPrograms();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setForm({
      program_name: "",
      duration_type: "semester",
      duration: "8",
    });
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: editingId ? "update" : "create",
          ...(editingId ? { id: editingId } : {}),
          program_name: form.program_name.trim(),
          duration_type: form.duration_type,
          duration: Number(form.duration),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save program.");
      }

      setMessage(result.message || "Program saved successfully.");
      resetForm();
      await loadPrograms();
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(program) {
    setEditingId(Number(program.id));
    setForm({
      program_name: program.program_name,
      duration_type: program.duration_type,
      duration: String(program.duration),
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleStatusChange(program) {
    const nextStatus = Number(program.is_active) === 1 ? 0 : 1;
    const actionText = nextStatus === 1 ? "activate" : "deactivate";

    if (!window.confirm(`Are you sure you want to ${actionText} ${program.program_name}?`)) {
      return;
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "status",
          id: Number(program.id),
          is_active: nextStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update program status.");
      }

      setMessage(result.message || "Program status updated.");
      await loadPrograms();
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">
          Programs Management
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Create and manage the academic programs offered by your college.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          {message}
        </div>
      )}

      <div className="rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6">
        <h3 className="mb-5 text-lg font-semibold text-white">
          {editingId ? "Edit Program" : "Add New Program"}
        </h3>

        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="program_name" className="mb-2 block text-sm text-slate-300">
              Program Name
            </label>
            <input
              id="program_name"
              name="program_name"
              type="text"
              maxLength={100}
              required
              value={form.program_name}
              onChange={handleChange}
              placeholder="e.g. Bachelor of Computer Applications (BCA)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label htmlFor="duration_type" className="mb-2 block text-sm text-slate-300">
              Academic Structure
            </label>
            <select
              id="duration_type"
              name="duration_type"
              value={form.duration_type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
            >
              <option value="semester">Semester</option>
              <option value="year">Year</option>
            </select>
          </div>

          <div>
            <label htmlFor="duration" className="mb-2 block text-sm text-slate-300">
              Total {form.duration_type === "semester" ? "Semesters" : "Years"}
            </label>
            <input
              id="duration"
              name="duration"
              type="number"
              min="1"
              max="20"
              required
              value={form.duration}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2 md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Update Program" : "Add Program"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-600 px-5 py-3 text-slate-200 hover:bg-slate-800"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 p-5">
          <h3 className="text-lg font-semibold text-white">
            All Programs
          </h3>
          <button
            type="button"
            onClick={loadPrograms}
            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="p-6 text-slate-400">Loading programs...</p>
        ) : programs.length === 0 ? (
          <p className="p-6 text-slate-400">
            No programs added yet. Use the form above to add your first program.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-5 py-4 font-medium">Program</th>
                  <th className="px-5 py-4 font-medium">Structure</th>
                  <th className="px-5 py-4 font-medium">Duration</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {programs.map((program) => {
                  const active = Number(program.is_active) === 1;

                  return (
                    <tr key={program.id} className="text-slate-300">
                      <td className="px-5 py-4 font-medium text-white">
                        {program.program_name}
                      </td>
                      <td className="px-5 py-4 capitalize">
                        {program.duration_type}
                      </td>
                      <td className="px-5 py-4">
                        {program.duration} {program.duration_type === "semester" ? "semesters" : "years"}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${active ? "bg-emerald-500/10 text-emerald-300" : "bg-slate-700 text-slate-300"}`}>
                          {active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-3">
                          <button
                            type="button"
                            onClick={() => handleEdit(program)}
                            className="font-medium text-cyan-300 hover:text-cyan-200"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(program)}
                            className="font-medium text-amber-300 hover:text-amber-200"
                          >
                            {active ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
