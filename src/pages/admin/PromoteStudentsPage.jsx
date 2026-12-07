
import { useEffect, useMemo, useRef, useState } from "react";

const API = "http://localhost/spas-api/api/admin/promote-students.php";
const OPTIONS_API = "http://localhost/spas-api/api/admin/enrollments.php";

export default function PromoteStudentsPage() {
  const [programs, setPrograms] = useState([]);
  const [levels, setLevels] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);

  const [programId, setProgramId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  const [optionsLoading, setOptionsLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const requestId = useRef(0);

  const selectedProgramLevels = useMemo(
    () => levels.filter(
      (level) => String(level.program_id) === programId
    ),
    [levels, programId]
  );

  const selectedProgramBatches = useMemo(
    () => batches.filter(
      (batch) =>
        String(batch.program_id) === programId &&
        Number(batch.is_active) === 1
    ),
    [batches, programId]
  );

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      setOptionsLoading(true);
      setError("");

      try {
        const response = await fetch(OPTIONS_API, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load programs and batches."
          );
        }

        if (!cancelled) {
          setPrograms(data.programs || []);
          setLevels(data.levels || []);
          setBatches(data.batches || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load promotion options.");
        }
      } finally {
        if (!cancelled) {
          setOptionsLoading(false);
        }
      }
    }

    loadOptions();

    return () => {
      cancelled = true;
    };
  }, []);

  async function loadStudents(nextProgramId, nextBatchId, nextLevelId) {
    const currentRequest = ++requestId.current;

    setStudents([]);
    setSelectedIds([]);
    setMessage("");
    setError("");

    if (!nextProgramId || !nextBatchId || !nextLevelId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams({
        program_id: nextProgramId,
        batch_id: nextBatchId,
        academic_level_id: nextLevelId,
      });

      const response = await fetch(`${API}?${params.toString()}`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load students.");
      }

      if (currentRequest === requestId.current) {
        setStudents(data.students || []);
      }
    } catch (err) {
      if (currentRequest === requestId.current) {
        setError(err.message || "Could not load students.");
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }

  function handleProgramChange(value) {
    requestId.current += 1;
    setProgramId(value);
    setBatchId("");
    setLevelId("");
    setStudents([]);
    setSelectedIds([]);
    setLoading(false);
    setMessage("");
    setError("");
  }

  function handleBatchChange(value) {
    requestId.current += 1;
    setBatchId(value);
    setStudents([]);
    setSelectedIds([]);
    setLoading(false);
    setMessage("");
    setError("");

    if (programId && levelId && value) {
      loadStudents(programId, value, levelId);
    }
  }

  function handleLevelChange(value) {
    setLevelId(value);
    setStudents([]);
    setSelectedIds([]);
    setMessage("");
    setError("");

    if (programId && batchId && value) {
      loadStudents(programId, batchId, value);
    } else {
      requestId.current += 1;
      setLoading(false);
    }
  }

  function toggleStudent(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleAll() {
    const studentIds = students.map((student) =>
      Number(student.record_id)
    );

    const everySelected =
      studentIds.length > 0 &&
      studentIds.every((id) => selectedIds.includes(id));

    setSelectedIds(everySelected ? [] : studentIds);
  }

  async function handlePromote() {
    setError("");
    setMessage("");

    if (!programId || !batchId || !levelId || selectedIds.length === 0) {
      setError(
        "Select a program, batch, academic level, and at least one student."
      );
      return;
    }

    const selectedBatch = batches.find(
      (batch) => String(batch.id) === batchId
    );

    const confirmed = window.confirm(
      `Promote ${selectedIds.length} selected student(s) from ${
        selectedBatch?.batch_name || "this batch"
      } to the next academic level?`
    );

    if (!confirmed) return;

    setSaving(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          program_id: Number(programId),
          batch_id: Number(batchId),
          from_academic_level_id: Number(levelId),
          student_record_ids: selectedIds.map(Number),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Promotion failed.");
      }

      setMessage(data.message || "Students promoted successfully.");
      setSelectedIds([]);

      await loadStudents(programId, batchId, levelId);
    } catch (err) {
      setError(err.message || "Could not promote students.");
    } finally {
      setSaving(false);
    }
  }

  const allSelected =
    students.length > 0 &&
    students.every((student) =>
      selectedIds.includes(Number(student.record_id))
    );

  const selectClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400";

  return (
    <div className="min-h-full space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-cyan-700">
            <span className="h-2 w-2 rounded-full bg-cyan-500" />
            Student Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Promote Students
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Promote students to the next academic level while preserving
            their admission batch and maintaining enrollment history.
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-cyan-100 bg-cyan-50 px-4 py-3">
          <svg
            className="h-5 w-5 text-cyan-700"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 15V3m0 0L7 8m5-5 5 5M5 13v5a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-5"
            />
          </svg>
          <div>
            <p className="text-xs font-medium text-cyan-800">
              Selected students
            </p>
            <p className="text-lg font-bold leading-5 text-cyan-950">
              {selectedIds.length}
            </p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 shadow-sm"
        >
          <svg
            className="mt-0.5 h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path
              strokeLinecap="round"
              d="M12 8v5m0 3h.01"
            />
          </svg>
          <p>{error}</p>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 shadow-sm"
        >
          <svg
            className="mt-0.5 h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m5 12 4 4L19 6"
            />
          </svg>
          <p>{message}</p>
        </div>
      )}

      {/* Selection panel */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 5h16M7 12h10m-7 7h4"
                />
              </svg>
            </div>

            <div>
              <h2 className="font-semibold text-gray-900">
                Promotion Details
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Choose the program, admission batch, and current level.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {optionsLoading ? (
            <div className="flex items-center gap-3 py-5 text-sm text-gray-500">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-cyan-600" />
              Loading programs, batches, and academic levels...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div>
                <label
                  htmlFor="promotion-program"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Program
                </label>
                <select
                  id="promotion-program"
                  value={programId}
                  onChange={(e) => handleProgramChange(e.target.value)}
                  className={selectClass}
                  disabled={saving}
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
                  htmlFor="promotion-batch"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Admission Batch
                </label>
                <select
                  id="promotion-batch"
                  value={batchId}
                  onChange={(e) => handleBatchChange(e.target.value)}
                  disabled={!programId || saving}
                  className={selectClass}
                >
                  <option value="">Select a batch</option>
                  {selectedProgramBatches.map((batch) => (
                    <option key={batch.id} value={batch.id}>
                      {batch.batch_name}
                      {batch.admission_year
                        ? ` (${batch.admission_year})`
                        : ""}
                    </option>
                  ))}
                </select>

                {programId && selectedProgramBatches.length === 0 && (
                  <p className="mt-2 text-xs font-medium text-amber-700">
                    No active batches are available for this program.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="promotion-level"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Current Semester / Year
                </label>
                <select
                  id="promotion-level"
                  value={levelId}
                  onChange={(e) => handleLevelChange(e.target.value)}
                  disabled={!programId || saving}
                  className={selectClass}
                >
                  <option value="">Select an academic level</option>
                  {selectedProgramLevels.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.level_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Student table */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Student List
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Students enrolled in the selected batch and academic level.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm font-semibold text-gray-700">
              {students.length} student{students.length !== 1 ? "s" : ""}
            </span>

            <button
              type="button"
              onClick={toggleAll}
              disabled={loading || saving || students.length === 0}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {allSelected ? "Deselect All" : "Select All"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="w-20 px-5 py-4 font-semibold">
                  Select
                </th>
                <th className="px-5 py-4 font-semibold">
                  Student ID
                </th>
                <th className="px-5 py-4 font-semibold">
                  Student Name
                </th>
                <th className="px-5 py-4 font-semibold">
                  Current Level
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-gray-200 border-t-cyan-600" />
                      <span className="text-sm font-medium text-gray-500">
                        Loading students...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : !programId || !batchId || !levelId ? (
                <tr>
                  <td colSpan={4} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                        <svg
                          className="h-6 w-6"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M4 6h16M4 12h16M4 18h16"
                          />
                        </svg>
                      </div>
                      <p className="font-semibold text-gray-800">
                        No students to display yet
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        Select a program, admission batch, and academic
                        level above to load students.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-14 text-center">
                    <p className="font-semibold text-gray-800">
                      No students found
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      No enrolled students were found for this batch and level.
                    </p>
                  </td>
                </tr>
              ) : (
                students.map((student, index) => {
                  const studentId = Number(student.record_id);
                  const isSelected = selectedIds.includes(studentId);

                  return (
                    <tr
                      key={student.record_id}
                      className={`transition-colors ${
                        isSelected
                          ? "bg-cyan-50 hover:bg-cyan-100"
                          : index % 2 === 0
                            ? "bg-white hover:bg-gray-50"
                            : "bg-gray-50/70 hover:bg-gray-100"
                      }`}
                    >
                      <td className="px-5 py-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleStudent(studentId)}
                          disabled={saving}
                          aria-label={`Select ${student.full_name}`}
                          className="h-4 w-4 cursor-pointer rounded border-gray-300 accent-cyan-600 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 disabled:cursor-not-allowed"
                        />
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="inline-flex rounded-md border border-gray-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-gray-700">
                          {student.institutional_id}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-sm font-bold text-cyan-800">
                            {(student.full_name || "?")
                              .trim()
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                          <span className="font-semibold text-gray-800">
                            {student.full_name}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                          {student.level_name}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        <div className="flex flex-col gap-4 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-sm font-semibold text-gray-800">
              {selectedIds.length} student{selectedIds.length !== 1 ? "s" : ""} selected
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Selected students will move to the next configured academic level.
            </p>
          </div>

          <button
            type="button"
            onClick={handlePromote}
            disabled={
              saving ||
              loading ||
              optionsLoading ||
              selectedIds.length === 0 ||
              !programId ||
              !batchId ||
              !levelId
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-800 focus:outline-none focus:ring-4 focus:ring-cyan-200 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none"
          >
            {saving ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Promoting Students...
              </>
            ) : (
              <>
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 19V5m-7 7 7-7 7 7"
                  />
                </svg>
                Promote Selected Students
              </>
            )}
          </button>
        </div>
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <svg
          className="mt-0.5 h-5 w-5 shrink-0 text-blue-700"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 11v5m0-8h.01"
          />
        </svg>
        <div>
          <p className="text-sm font-semibold text-blue-900">
            Important
          </p>
          <p className="mt-1 text-sm leading-6 text-blue-800">
            Promotion changes the academic level, not the admission batch.
            Make sure the selected students have completed the current
            semester or year before confirming.
          </p>
        </div>
      </div>
    </div>
  );
}
