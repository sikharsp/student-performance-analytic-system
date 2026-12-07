
import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost/spas-api/api/teacher/subjects.php";

function TeacherSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [programFilter, setProgramFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");

  const loadSubjects = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load your subjects.");
      }

      setSubjects(data.subjects || []);
      setTeacher(data.teacher || null);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();

  }, [loadSubjects]);

  const programs = useMemo(
    () => [...new Set(subjects.map((s) => s.program_name).filter(Boolean))].sort(),
    [subjects]
  );

  const levels = useMemo(() => {
    const filtered = subjects.filter(
      (s) => !programFilter || s.program_name === programFilter
    );

    return [...new Set(filtered.map((s) => s.level_name).filter(Boolean))].sort();
  }, [subjects, programFilter]);

  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return subjects.filter((subject) => {
      const matchesSearch =
        !query ||
        [
          subject.subject_code,
          subject.subject_name,
          subject.program_name,
          subject.level_name,
          subject.batch_name,
          subject.admission_year,
        ].some((value) =>
          String(value ?? "").toLowerCase().includes(query)
        );

      const matchesProgram =
        !programFilter || subject.program_name === programFilter;

      const matchesLevel =
        !levelFilter || subject.level_name === levelFilter;

      return matchesSearch && matchesProgram && matchesLevel;
    });
  }, [subjects, search, programFilter, levelFilter]);

  function handleProgramFilter(value) {
    setProgramFilter(value);
    setLevelFilter("");
  }

  function clearFilters() {
    setSearch("");
    setProgramFilter("");
    setLevelFilter("");
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-wider text-cyan-400">
            TEACHER WORKSPACE
          </p>

          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
            My Subjects
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            View and manage the subjects assigned to your teacher account.
          </p>

          {teacher && (
            <p className="mt-3 text-sm text-slate-300">
              Teacher:{" "}
              <span className="font-semibold text-white">
                {teacher.full_name}
              </span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => loadSubjects(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-500 hover:bg-slate-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20 7v5h-5M4 17v-5h5"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2"
            />
          </svg>
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">
              Assigned Subjects
            </p>
            <div className="rounded-lg bg-cyan-500/10 p-2 text-cyan-400">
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
                  d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 5.5v16M8 7h8M8 11h8"
                />
              </svg>
            </div>
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {loading ? "—" : subjects.length}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Across your assigned batches and levels
          </p>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-400">
              Your Access
            </p>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 21v-2a8 8 0 0 1 16 0v2"
                />
              </svg>
            </div>
          </div>

          <p className="mt-3 text-2xl font-bold text-cyan-400">
            Teacher
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Subject access based on your assignments
          </p>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-4"
        >
          <p className="text-sm font-medium text-red-300">{error}</p>

          <button
            type="button"
            onClick={() => loadSubjects()}
            disabled={loading}
            className="mt-3 rounded-lg bg-red-500/15 px-3 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-500/25 disabled:opacity-50"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Subject list */}
      <section className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-sm">
        <div className="border-b border-slate-700 px-5 py-5">
          <h2 className="text-lg font-semibold text-white">
            Assigned Subject List
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Search and filter subjects assigned by the administrator.
          </p>
        </div>

        {/* Search and filters */}
        <div className="grid grid-cols-1 gap-4 border-b border-slate-700 bg-slate-900/70 p-5 md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <label
              htmlFor="subject-search"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Search subjects
            </label>

            <div className="relative">
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m16 16 4 4" />
              </svg>

              <input
                id="subject-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code, name, or batch..."
                className="w-full rounded-lg border border-slate-700 bg-slate-800 py-2.5 pl-10 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="program-filter"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Program
            </label>

            <select
              id="program-filter"
              value={programFilter}
              onChange={(e) => handleProgramFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="">All programs</option>
              {programs.map((program) => (
                <option key={program} value={program}>
                  {program}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="level-filter"
              className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400"
            >
              Academic Level
            </label>

            <select
              id="level-filter"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="">All levels</option>
              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          {(search || programFilter || levelFilter) && (
            <div className="md:col-span-2 xl:col-span-4">
              <button
                type="button"
                onClick={clearFilters}
                className="text-sm font-semibold text-cyan-400 transition hover:text-cyan-300"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Table status */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 px-5 py-3">
          <p className="text-xs text-slate-400">
            Showing{" "}
            <span className="font-semibold text-slate-200">
              {loading ? "—" : filteredSubjects.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-200">
              {loading ? "—" : subjects.length}
            </span>{" "}
            assigned subjects
          </p>

          <span className="inline-flex items-center gap-2 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Teacher assignments
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12">
            <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-cyan-400" />
            <p className="text-sm text-slate-400">
              Loading your subjects...
            </p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-slate-400">
            Subject data could not be displayed.
          </div>
        ) : subjects.length === 0 ? (
          <div className="p-10 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 text-slate-400">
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
                  d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 5.5v16"
                />
              </svg>
            </div>

            <h3 className="font-semibold text-white">
              No subjects assigned yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-400">
              Contact your administrator to get subjects assigned to your
              teacher account and admission batches.
            </p>
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="font-semibold text-white">
              No matching subjects
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-500"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-800 text-xs uppercase tracking-wide text-slate-300">
                <tr>
                  <th className="px-5 py-4 font-semibold">Subject Code</th>
                  <th className="px-5 py-4 font-semibold">Subject Name</th>
                  <th className="px-5 py-4 font-semibold">Program</th>
                  <th className="px-5 py-4 font-semibold">Academic Level</th>
                  <th className="px-5 py-4 font-semibold">Admission Batch</th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Credits
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800/90">
                {filteredSubjects.map((subject, index) => (
                  <tr
                    key={subject.assignment_id}
                    className={`transition-colors ${
                      index % 2 === 0
                        ? "bg-slate-900"
                        : "bg-slate-800/30"
                    } hover:bg-cyan-950/40`}
                  >
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex rounded-md border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-300">
                        {subject.subject_code || "—"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-medium text-slate-100">
                        {subject.subject_name || "Unnamed subject"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-slate-300">
                      {subject.program_name || "—"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1 text-xs font-medium text-indigo-300">
                        {subject.level_name || "—"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="font-medium text-slate-200">
                        {subject.batch_name || "—"}
                      </div>

                      {subject.admission_year && (
                        <p className="mt-1 text-xs text-slate-500">
                          Admission year: {subject.admission_year}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex min-w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 font-semibold text-slate-200">
                        {subject.credit_hours ?? "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-700 bg-slate-900/80 px-5 py-3">
          <p className="text-xs leading-5 text-slate-500">
            Your subject list reflects active assignments made by the
            administrator. Batch and academic-level information comes from
            your assigned subject records.
          </p>
        </div>
      </section>
    </div>
  );
}

export default TeacherSubjects;
