
import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost/spas-api/api/teacher/assignments.php";

const initialFilters = {
  batch_id: "",
  program_id: "",
  academic_level_id: "",
  subject_id: "",
};

function TeacherAssignmentHistory() {
  const [allAssignments, setAllAssignments] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load assignment history.");
      }

      setAllAssignments(
        Array.isArray(data.assignments) ? data.assignments : []
      );
    } catch (err) {
      setError(err.message || "Could not load assignment history.");
      setAllAssignments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // 1. Batch options
  const batches = useMemo(() => {
    const map = new Map();

    allAssignments.forEach((item) => {
      if (item.batch_id != null && item.batch_name) {
        map.set(String(item.batch_id), {
          id: String(item.batch_id),
          name: item.batch_name,
          admission_year: item.admission_year,
        });
      }
    });

    return Array.from(map.values()).sort(
      (a, b) =>
        Number(b.admission_year || 0) - Number(a.admission_year || 0) ||
        a.name.localeCompare(b.name)
    );
  }, [allAssignments]);

  // 2. Programs available in the selected batch
  const programs = useMemo(() => {
    const map = new Map();

    allAssignments.forEach((item) => {
      const batchMatches =
        !filters.batch_id ||
        String(item.batch_id) === filters.batch_id;

      if (batchMatches && item.program_id != null) {
        map.set(String(item.program_id), item.program_name);
      }
    });

    return Array.from(map, ([id, name]) => ({ id, name })).sort(
      (a, b) => String(a.name).localeCompare(String(b.name))
    );
  }, [allAssignments, filters.batch_id]);

  // 3. Levels available for the selected batch and program
  const levels = useMemo(() => {
    const map = new Map();

    allAssignments.forEach((item) => {
      const batchMatches =
        !filters.batch_id ||
        String(item.batch_id) === filters.batch_id;

      const programMatches =
        !filters.program_id ||
        String(item.program_id) === filters.program_id;

      if (
        batchMatches &&
        programMatches &&
        item.academic_level_id != null
      ) {
        map.set(String(item.academic_level_id), item.level_name);
      }
    });

    return Array.from(map, ([id, name]) => ({ id, name })).sort(
      (a, b) => String(a.name).localeCompare(String(b.name))
    );
  }, [allAssignments, filters.batch_id, filters.program_id]);

  // 4. Subjects available for the selected batch, program and level
  const subjects = useMemo(() => {
    const map = new Map();

    allAssignments.forEach((item) => {
      const batchMatches =
        !filters.batch_id ||
        String(item.batch_id) === filters.batch_id;

      const programMatches =
        !filters.program_id ||
        String(item.program_id) === filters.program_id;

      const levelMatches =
        !filters.academic_level_id ||
        String(item.academic_level_id) === filters.academic_level_id;

      if (
        batchMatches &&
        programMatches &&
        levelMatches &&
        item.subject_id != null
      ) {
        map.set(String(item.subject_id), item.subject_name);
      }
    });

    return Array.from(map, ([id, name]) => ({ id, name })).sort(
      (a, b) => String(a.name).localeCompare(String(b.name))
    );
  }, [
    allAssignments,
    filters.batch_id,
    filters.program_id,
    filters.academic_level_id,
  ]);

  // Apply the selected filters to the assignment history.
  const assignments = useMemo(() => {
    return allAssignments.filter((item) => {
      const batchMatches =
        !filters.batch_id ||
        String(item.batch_id) === filters.batch_id;

      const programMatches =
        !filters.program_id ||
        String(item.program_id) === filters.program_id;

      const levelMatches =
        !filters.academic_level_id ||
        String(item.academic_level_id) === filters.academic_level_id;

      const subjectMatches =
        !filters.subject_id ||
        String(item.subject_id) === filters.subject_id;

      return (
        batchMatches &&
        programMatches &&
        levelMatches &&
        subjectMatches
      );
    });
  }, [allAssignments, filters]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => {
      const next = { ...previous, [name]: value };

      if (name === "batch_id") {
        next.program_id = "";
        next.academic_level_id = "";
        next.subject_id = "";
      }

      if (name === "program_id") {
        next.academic_level_id = "";
        next.subject_id = "";
      }

      if (name === "academic_level_id") {
        next.subject_id = "";
      }

      return next;
    });
  };

  const handleReset = () => {
    setFilters({ ...initialFilters });
  };

  const formatDate = (value, includeTime = false) => {
    if (!value) return "—";

    const date = new Date(String(value).replace(" ", "T"));

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString(
      undefined,
      includeTime
        ? {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }
        : {
            year: "numeric",
            month: "short",
            day: "numeric",
          }
    );
  };

  const isPastDeadline = (value) => {
    if (!value) return false;

    const date = new Date(String(value).replace(" ", "T"));

    return !Number.isNaN(date.getTime()) && date < new Date();
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Assignment History
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View your assignments by batch, program, semester/year, and subject.
          Past assignments remain available in the history.
        </p>
      </header>

      {/* Batch-first cascading filters */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="mb-4 font-semibold text-gray-800">
          Filter Assignments
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">
              1. Batch
            </span>

            <select
              name="batch_id"
              value={filters.batch_id}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All batches</option>

              {batches.map((batch) => (
                <option key={batch.id} value={batch.id}>
                  {batch.name}
                  {batch.admission_year
                    ? ` (${batch.admission_year})`
                    : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">
              2. Program
            </span>

            <select
              name="program_id"
              value={filters.program_id}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All programs</option>

              {programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">
              3. Semester / Year
            </span>

            <select
              name="academic_level_id"
              value={filters.academic_level_id}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All levels</option>

              {levels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">
              4. Subject
            </span>

            <select
              name="subject_id"
              value={filters.subject_id}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-gray-300 bg-white p-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
            >
              <option value="">All subjects</option>

              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Reset Filters
          </button>

          <button
            type="button"
            onClick={loadHistory}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Loading..." : "Refresh History"}
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {!error && (
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 p-4">
            <div>
              <h2 className="font-semibold text-gray-900">
                Assignment Records
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Includes upcoming and past-deadline assignments.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
              {assignments.length} record
              {assignments.length === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <p className="p-6 text-gray-500">
              Loading assignment history...
            </p>
          ) : assignments.length === 0 ? (
            <div className="p-8 text-center">
              <h3 className="font-semibold text-gray-800">
                No assignments found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Try another batch, program, semester/year, or subject.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-blue-700 text-white">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Assignment
                    </th>

                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Batch
                    </th>

                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Program / Level
                    </th>

                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Subject
                    </th>

                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Assigned Date
                    </th>

                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Deadline
                    </th>

                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Total Marks
                    </th>

                    <th className="whitespace-nowrap px-4 py-4 font-semibold">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200">
                  {assignments.map((item, index) => {
                    const pastDeadline = isPastDeadline(item.due_date);

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors hover:bg-blue-50 ${
                          index % 2 === 0 ? "bg-white" : "bg-gray-50"
                        }`}
                      >
                        <td className="max-w-xs px-4 py-4">
                          <p className="font-semibold text-gray-900">
                            {item.title}
                          </p>

                          {item.instructions && (
                            <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                              {item.instructions}
                            </p>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-gray-700">
                          <p className="font-medium">
                            {item.batch_name || "—"}
                          </p>

                          {item.admission_year && (
                            <p className="mt-1 text-xs text-gray-500">
                              Admission: {item.admission_year}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4 text-gray-700">
                          <p className="font-medium">
                            {item.program_name || "—"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {item.level_name || "—"}
                          </p>
                        </td>

                        <td className="px-4 py-4 text-gray-700">
                          <p>{item.subject_name || "—"}</p>

                          {item.subject_code && (
                            <p className="mt-1 text-xs text-gray-500">
                              {item.subject_code}
                            </p>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-gray-700">
                          {formatDate(item.assigned_date)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-gray-700">
                          {formatDate(item.due_date, true)}
                        </td>

                        <td className="px-4 py-4 font-semibold text-gray-800">
                          {item.total_marks ?? "—"}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                              Number(item.is_active) === 0
                                ? "bg-gray-200 text-gray-700"
                                : pastDeadline
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-green-100 text-green-800"
                            }`}
                          >
                            {Number(item.is_active) === 0
                              ? "Inactive"
                              : pastDeadline
                                ? "Deadline passed"
                                : "Upcoming"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default TeacherAssignmentHistory;
