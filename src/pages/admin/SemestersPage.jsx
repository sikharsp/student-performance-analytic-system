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

function getLevelUnit(program) {
  return program?.duration_type === "year" ? "Year" : "Semester";
}

function getDefaultLevelName(program, number) {
  const unit = getLevelUnit(program);

  if (unit === "Year") {
    const names = [
      "First Year",
      "Second Year",
      "Third Year",
      "Fourth Year",
      "Fifth Year",
      "Sixth Year",
      "Seventh Year",
      "Eighth Year",
    ];

    return names[number - 1] || `Year ${number}`;
  }

  const names = [
    "First Semester",
    "Second Semester",
    "Third Semester",
    "Fourth Semester",
    "Fifth Semester",
    "Sixth Semester",
    "Seventh Semester",
    "Eighth Semester",
  ];

  return names[number - 1] || `Semester ${number}`;
}

export default function SemestersPage() {
  const [programs, setPrograms] = useState([]);
  const [levels, setLevels] = useState([]);
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    program_id: "",
    level_number: "1",
    level_name: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [programResult, levelResult] = await Promise.all([
        apiRequest("admin/programs.php"),
        apiRequest("admin/semesters.php"),
      ]);

      const programList = programResult.programs || [];
      const levelList = levelResult.semesters || [];

      setPrograms(programList);
      setLevels(levelList);

      setSelectedProgramId((current) => {
        if (
          current &&
          programList.some((p) => String(p.id) === String(current))
        ) {
          return current;
        }

        const firstActive = programList.find(
          (p) => Number(p.is_active) === 1
        );

        return String(firstActive?.id ?? programList[0]?.id ?? "");
      });
    } catch (err) {
      setError(err.message || "Unable to load academic records.");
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

  const unit = getLevelUnit(selectedProgram);

  const selectedLevels = useMemo(() => {
    return levels
      .filter(
        (level) =>
          String(level.program_id) === String(selectedProgramId)
      )
      .filter((level) => {
        const query = search.trim().toLowerCase();

        if (!query) return true;

        return (
          String(level.level_number ?? level.semester_number)
            .toLowerCase()
            .includes(query) ||
          String(level.level_name ?? level.semester_name)
            .toLowerCase()
            .includes(query) ||
          String(level.program_name || "")
            .toLowerCase()
            .includes(query)
        );
      })
      .sort(
        (a, b) =>
          Number(a.level_number ?? a.semester_number) -
          Number(b.level_number ?? b.semester_number)
      );
  }, [levels, selectedProgramId, search]);

  function resetForm() {
    setEditingId(null);

    const nextNumber = String(
      Math.min(
        (Number(selectedProgram?.duration) || 1),
        Math.max(
          1,
          ...levels
            .filter(
              (level) =>
                String(level.program_id) === String(selectedProgramId)
            )
            .map((level) =>
              Number(level.level_number ?? level.semester_number) + 1
            )
        )
      )
    );

    setForm({
      program_id: selectedProgramId,
      level_number: nextNumber,
      level_name: getDefaultLevelName(
        selectedProgram,
        Number(nextNumber)
      ),
    });
  }

  function handleProgramChange(programId) {
    setSelectedProgramId(programId);
    setSearch("");
    setError("");
    setSuccess("");
    setEditingId(null);

    const program = programs.find(
      (item) => String(item.id) === String(programId)
    );

    setForm({
      program_id: programId,
      level_number: "1",
      level_name: getDefaultLevelName(program, 1),
    });
  }

  function handleNumberChange(value) {
    const number = Number(value);

    setForm((current) => ({
      ...current,
      level_number: value,
      level_name:
        value !== "" && number >= 1
          ? getDefaultLevelName(selectedProgram, number)
          : "",
    }));
  }

  function handleEdit(level) {
    setEditingId(Number(level.id));
    setForm({
      program_id: String(level.program_id),
      level_number: String(
        level.level_number ?? level.semester_number
      ),
      level_name: level.level_name ?? level.semester_name ?? "",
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
      setError("Please select an active academic program.");
      return;
    }

    const number = Number(form.level_number);

    if (
      !Number.isInteger(number) ||
      number < 1 ||
      number > Number(selectedProgram.duration)
    ) {
      setError(
        `Enter a valid ${unit.toLowerCase()} number between 1 and ${selectedProgram.duration}.`
      );
      return;
    }

    if (!form.level_name.trim()) {
      setError(`Please enter the ${unit.toLowerCase()} name.`);
      return;
    }

    setSaving(true);

    try {
      const result = await apiRequest("admin/semesters.php", {
        method: "POST",
        body: JSON.stringify({
          action: editingId ? "update" : "create",
          id: editingId,
          program_id: Number(form.program_id),
          level_number: number,
          level_name: form.level_name.trim(),
        }),
      });

      setSuccess(result.message || "Academic level saved successfully.");
      setEditingId(null);

      await loadData();

      setForm({
        program_id: selectedProgramId,
        level_number: String(Math.min(number + 1, Number(selectedProgram.duration))),
        level_name: getDefaultLevelName(
          selectedProgram,
          Math.min(number + 1, Number(selectedProgram.duration))
        ),
      });
    } catch (err) {
      setError(err.message || "Unable to save the academic level.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(level) {
    const currentStatus = Number(level.is_active);
    const nextStatus = currentStatus === 1 ? 0 : 1;

    const levelName = level.level_name ?? level.semester_name;

    const confirmed = window.confirm(
      `${nextStatus === 1 ? "Activate" : "Deactivate"} ${levelName}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const result = await apiRequest("admin/semesters.php", {
        method: "POST",
        body: JSON.stringify({
          action: "status",
          id: Number(level.id),
          is_active: nextStatus,
        }),
      });

      setSuccess(result.message || "Status updated successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update the status.");
    }
  }

  const activeProgram = selectedProgram
    ? Number(selectedProgram.is_active) === 1
    : false;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-cyan-400">
          ADMINISTRATION
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white">
          Academic Structure
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Manage semesters and academic years separately for each program.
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

      {/* Separate program tabs */}
      <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-3">
        <div className="flex flex-wrap gap-2">
          {programs.map((program) => {
            const active =
              String(program.id) === String(selectedProgramId);

            const programUnit = getLevelUnit(program);

            return (
              <button
                key={program.id}
                type="button"
                onClick={() => handleProgramChange(String(program.id))}
                className={`rounded-xl border px-4 py-3 text-left transition ${
                  active
                    ? "border-cyan-400 bg-cyan-400/10 text-cyan-300"
                    : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                }`}
              >
                <span className="block font-semibold">
                  {program.program_name}
                </span>

                <span className="mt-1 block text-xs text-slate-400">
                  {program.duration}{" "}
                  {programUnit.toLowerCase()}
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
          {/* Create / Edit form */}
          <section className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5">
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-white">
                {editingId ? "Edit" : "Add"} {unit}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {selectedProgram.program_name} supports{" "}
                {selectedProgram.duration}{" "}
                {unit.toLowerCase()}
                {Number(selectedProgram.duration) === 1 ? "" : "s"}.
              </p>
            </div>

            {!activeProgram && (
              <p className="mb-4 rounded-lg bg-amber-500/10 p-3 text-sm text-amber-300">
                This program is inactive. Activate it in Programs Management
                before adding or editing academic levels.
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="level-number"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    {unit} Number
                  </label>

                  <input
                    id="level-number"
                    type="number"
                    min="1"
                    max={selectedProgram.duration}
                    required
                    value={form.level_number}
                    onChange={(event) =>
                      handleNumberChange(event.target.value)
                    }
                    disabled={saving || !activeProgram}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="level-name"
                    className="mb-2 block text-sm font-medium text-slate-300"
                  >
                    {unit} Name
                  </label>

                  <input
                    id="level-name"
                    type="text"
                    maxLength="100"
                    required
                    value={form.level_name}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        level_name: event.target.value,
                      }))
                    }
                    disabled={saving || !activeProgram}
                    placeholder={`e.g. First ${unit}`}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-400 disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving || !activeProgram}
                  className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Level"
                      : `Add ${unit}`}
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

          {/* Selected program's records only */}
          <section className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/60">
            <div className="flex flex-col gap-4 border-b border-slate-700 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {selectedProgram.program_name} — {unit} Records
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  {selectedLevels.length} record(s) shown
                </p>
              </div>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={`Search ${unit.toLowerCase()} records...`}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white outline-none focus:border-cyan-400 sm:max-w-xs"
              />
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">
                Loading academic records...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-slate-950/70 text-slate-400">
                    <tr>
                      <th className="px-5 py-4 font-medium">Number</th>
                      <th className="px-5 py-4 font-medium">
                        {unit} Name
                      </th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800">
                    {selectedLevels.map((level) => {
                      const levelNumber =
                        level.level_number ?? level.semester_number;

                      const levelName =
                        level.level_name ?? level.semester_name;

                      const isActive = Number(level.is_active) === 1;

                      return (
                        <tr
                          key={level.id}
                          className="text-slate-200 hover:bg-slate-800/40"
                        >
                          <td className="px-5 py-4">{levelNumber}</td>

                          <td className="px-5 py-4 font-medium">
                            {levelName}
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
                                onClick={() => handleEdit(level)}
                                className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-cyan-400 hover:text-cyan-300"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => handleStatusChange(level)}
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

                    {selectedLevels.length === 0 && (
                      <tr>
                        <td
                          colSpan="4"
                          className="px-5 py-12 text-center text-slate-400"
                        >
                          No {unit.toLowerCase()} records found for{" "}
                          {selectedProgram.program_name}.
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
