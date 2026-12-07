
import { useCallback, useEffect, useMemo, useState } from "react";

const API_BASE_URL = "http://localhost/spas-api/api";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Request failed.");
  }

  return result;
}

function getUnit(program) {
  return program?.duration_type === "year" ? "Year" : "Semester";
}

export default function SubjectsPage() {
  const [programs, setPrograms] = useState([]);
  const [levels, setLevels] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [selectedLevelId, setSelectedLevelId] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    academic_level_id: "",
    subject_code: "",
    subject_name: "",
    credit_hours: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [programResult, levelResult, subjectResult] =
        await Promise.all([
          apiRequest("admin/programs.php"),
          apiRequest("admin/semesters.php"),
          apiRequest("admin/subjects.php"),
        ]);

      const programList = programResult.programs || [];
      const levelList = levelResult.semesters || [];
      const subjectList = subjectResult.subjects || [];

      setPrograms(programList);
      setLevels(levelList);
      setSubjects(subjectList);

      setSelectedProgramId((current) => {
        if (
          current &&
          programList.some(
            (program) => String(program.id) === String(current)
          )
        ) {
          return current;
        }

        const firstActive = programList.find(
          (program) => Number(program.is_active) === 1
        );

        return String(firstActive?.id ?? programList[0]?.id ?? "");
      });
    } catch (err) {
      setError(err.message || "Unable to load subjects.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedProgram = useMemo(
    () =>
      programs.find(
        (program) => String(program.id) === String(selectedProgramId)
      ),
    [programs, selectedProgramId]
  );

  const unit = getUnit(selectedProgram);

  const programLevels = useMemo(
    () =>
      levels
        .filter(
          (level) =>
            String(level.program_id) === String(selectedProgramId)
        )
        .sort(
          (a, b) =>
            Number(a.level_number) - Number(b.level_number)
        ),
    [levels, selectedProgramId]
  );

  const activeLevels = programLevels.filter(
    (level) => Number(level.is_active) === 1
  );

  const selectedSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return subjects
      .filter(
        (subject) =>
          String(subject.program_id) === String(selectedProgramId)
      )
      .filter(
        (subject) =>
          selectedLevelId === "all" ||
          String(subject.academic_level_id) === String(selectedLevelId)
      )
      .filter((subject) => {
        if (!query) return true;

        return (
          String(subject.subject_code).toLowerCase().includes(query) ||
          String(subject.subject_name).toLowerCase().includes(query) ||
          String(subject.level_name).toLowerCase().includes(query)
        );
      })
      .sort(
        (a, b) =>
          Number(a.level_number) - Number(b.level_number) ||
          String(a.subject_name).localeCompare(String(b.subject_name))
      );
  }, [subjects, selectedProgramId, selectedLevelId, search]);

  function resetForm() {
    setEditingId(null);

    setForm({
      academic_level_id: "",
      subject_code: "",
      subject_name: "",
      credit_hours: "",
    });
  }

  function handleProgramChange(programId) {
    setSelectedProgramId(programId);
    setSelectedLevelId("all");
    setSearch("");
    setError("");
    setSuccess("");
    resetForm();
  }

  function handleEdit(subject) {
    setEditingId(Number(subject.id));

    setForm({
      academic_level_id: String(subject.academic_level_id),
      subject_code: subject.subject_code || "",
      subject_name: subject.subject_name || "",
      credit_hours:
        subject.credit_hours === null ||
        subject.credit_hours === ""
          ? ""
          : String(subject.credit_hours),
    });

    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedProgram || Number(selectedProgram.is_active) !== 1) {
      setError("Please select an active program.");
      return;
    }

    if (!form.academic_level_id) {
      setError(`Please select a ${unit.toLowerCase()}.`);
      return;
    }

    const selectedLevel = programLevels.find(
      (level) =>
        String(level.id) === String(form.academic_level_id)
    );

    if (!selectedLevel || Number(selectedLevel.is_active) !== 1) {
      setError(`Please select an active ${unit.toLowerCase()}.`);
      return;
    }

    if (!form.subject_code.trim() || !form.subject_name.trim()) {
      setError("Subject code and subject name are required.");
      return;
    }

    setSaving(true);

    try {
      const result = await apiRequest("admin/subjects.php", {
        method: "POST",
        body: JSON.stringify({
          action: editingId ? "update" : "create",
          id: editingId,
          program_id: Number(selectedProgramId),
          academic_level_id: Number(form.academic_level_id),
          subject_code: form.subject_code.trim(),
          subject_name: form.subject_name.trim(),
          credit_hours:
            form.credit_hours === ""
              ? null
              : Number(form.credit_hours),
        }),
      });

      setSuccess(result.message || "Subject saved successfully.");
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save subject.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(subject) {
    const currentlyActive = Number(subject.is_active) === 1;
    const nextStatus = currentlyActive ? 0 : 1;

    const confirmed = window.confirm(
      `${nextStatus ? "Activate" : "Deactivate"} ${subject.subject_name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const result = await apiRequest("admin/subjects.php", {
        method: "POST",
        body: JSON.stringify({
          action: "status",
          id: Number(subject.id),
          is_active: nextStatus,
        }),
      });

      setSuccess(result.message || "Subject status updated.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update subject status.");
    }
  }

  const programIsActive =
    selectedProgram && Number(selectedProgram.is_active) === 1;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-400">
          ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          Subjects Management
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Organize subjects by program and academic level.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
        >
          {success}
        </div>
      )}

      {/* Program tabs */}
      <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-3">
        <div className="flex flex-wrap gap-2">
          {programs.map((program) => {
            const isSelected =
              String(program.id) === String(selectedProgramId);

            const programUnit = getUnit(program);

            return (
              <button
                key={program.id}
                type="button"
                onClick={() => handleProgramChange(String(program.id))}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  isSelected
                    ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                <span className="block font-semibold">
                  {program.program_name}
                </span>

                <span className="mt-1 block text-xs text-slate-400">
                  {program.duration} {programUnit.toLowerCase()}
                  {Number(program.duration) === 1 ? "" : "s"}
                </span>
              </button>
            );
          })}

          {programs.length === 0 && !loading && (
            <p className="p-3 text-sm text-slate-400">
              No programs found. Add a program first.
            </p>
          )}
        </div>
      </div>

      {selectedProgram && (
        <>
          {/* Add / edit form */}
          <section className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5">
            <h2 className="text-xl font-semibold text-white">
              {editingId ? "Edit Subject" : "Add New Subject"}
            </h2>

            <p className="mb-5 mt-1 text-sm text-slate-400">
              Program: {selectedProgram.program_name}
            </p>

            {!programIsActive && (
              <p className="mb-4 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-300">
                This program is inactive. Activate it in Programs
                Management before adding or editing subjects.
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="academic-level"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    {unit}
                  </label>

                  <select
                    id="academic-level"
                    required
                    value={form.academic_level_id}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        academic_level_id: event.target.value,
                      }))
                    }
                    disabled={!programIsActive || saving}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-50"
                  >
                    <option value="">Select {unit}</option>

                    {activeLevels.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.level_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="subject-code"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Subject Code
                  </label>

                  <input
                    id="subject-code"
                    type="text"
                    maxLength="30"
                    required
                    value={form.subject_code}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        subject_code: event.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="e.g. CSC109"
                    disabled={!programIsActive || saving}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="subject-name"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Subject Name
                  </label>

                  <input
                    id="subject-name"
                    type="text"
                    maxLength="150"
                    required
                    value={form.subject_name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        subject_name: event.target.value,
                      }))
                    }
                    placeholder="e.g. Introduction to Programming"
                    disabled={!programIsActive || saving}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="credit-hours"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    Credit Hours (optional)
                  </label>

                  <input
                    id="credit-hours"
                    type="number"
                    min="0.1"
                    max="99.9"
                    step="0.1"
                    value={form.credit_hours}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        credit_hours: event.target.value,
                      }))
                    }
                    placeholder="e.g. 3"
                    disabled={!programIsActive || saving}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving || !programIsActive}
                  className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Subject"
                      : "Add Subject"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-lg border border-slate-700 px-5 py-3 font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Subject records */}
          <section className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/60">
            <div className="flex flex-col gap-4 border-b border-slate-700 p-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {selectedProgram.program_name} Subjects
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  {selectedSubjects.length} subject(s) shown
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <select
                  value={selectedLevelId}
                  onChange={(event) =>
                    setSelectedLevelId(event.target.value)
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                >
                  <option value="all">All {unit}s</option>

                  {programLevels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.level_name}
                    </option>
                  ))}
                </select>

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search subjects..."
                  className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">
                Loading subjects...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left text-sm">
                  <thead className="bg-slate-950/70 text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-medium">Code</th>
                      <th className="px-5 py-4 font-medium">Subject Name</th>
                      <th className="px-5 py-4 font-medium">{unit}</th>
                      <th className="px-5 py-4 font-medium">Credits</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800">
                    {selectedSubjects.map((subject) => {
                      const isActive = Number(subject.is_active) === 1;

                      return (
                        <tr
                          key={subject.id}
                          className="text-slate-200 hover:bg-slate-800/40"
                        >
                          <td className="px-5 py-4 font-medium">
                            {subject.subject_code}
                          </td>

                          <td className="px-5 py-4">
                            {subject.subject_name}
                          </td>

                          <td className="px-5 py-4">
                            {subject.level_name}
                          </td>

                          <td className="px-5 py-4">
                            {subject.credit_hours ?? "—"}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                                isActive
                                  ? "bg-emerald-500/10 text-emerald-300"
                                  : "bg-slate-700 text-slate-300"
                              }`}
                            >
                              {isActive ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(subject)}
                                className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-cyan-400 hover:text-cyan-300"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleStatusChange(subject)}
                                className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                                  isActive
                                    ? "border-amber-500/30 text-amber-300 hover:bg-amber-500/10"
                                    : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                                }`}
                              >
                                {isActive ? "Deactivate" : "Activate"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}

                    {selectedSubjects.length === 0 && (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-5 py-12 text-center text-slate-400"
                        >
                          No subjects found for this selection.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
