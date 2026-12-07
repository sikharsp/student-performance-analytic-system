
import { useCallback, useEffect, useMemo, useState } from "react";

const API = "http://localhost/spas-api/api/admin";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API}/${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

function Icon({ name, size = 20 }) {
  const paths = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    book: (
      <>
        <path d="M12 7v14M3 18V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13" />
        <path d="M3 18a3 3 0 0 1 3-3h15M6 15a3 3 0 0 0 0 6h15" />
      </>
    ),
    assignment: (
      <>
        <rect x="4" y="4" width="16" height="17" rx="2" />
        <path d="M9 4.5V3h6v1.5M8 10h8M8 14h8M8 17h5" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
        <path d="M10 11v5M14 11v5" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.6 9a7 7 0 0 1 11.5-2L20 12M4 12l2.9 5a7 7 0 0 0 11.5-2" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    alert: (
      <>
        <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.assignment}
    </svg>
  );
}

function StatCard({ title, value, subtitle, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon name={icon} size={23} />
        </div>
      </div>
    </div>
  );
}

function EmptyState({ searchActive }) {
  return (
    <div className="px-5 py-14 text-center">
      <div className="mb-4 inline-flex rounded-2xl bg-slate-100 p-4 text-slate-400">
        <Icon name="assignment" size={30} />
      </div>
      <h3 className="font-semibold text-slate-800">
        {searchActive ? "No matching assignments" : "No assignments yet"}
      </h3>
      <p className="mt-2 text-sm text-slate-500">
        {searchActive
          ? "Try a different search term."
          : "Use the form above to assign a teacher to a subject and batch."}
      </p>
    </div>
  );
}

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [levels, setLevels] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [batches, setBatches] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [teacherId, setTeacherId] = useState("");
  const [programId, setProgramId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        recordsData,
        programsData,
        levelsData,
        subjectsData,
        batchesData,
        assignmentsData,
      ] = await Promise.all([
        request("records.php"),
        request("programs.php"),
        request("semesters.php"),
        request("subjects.php"),
        request("batches.php"),
        request("teachers.php"),
      ]);

      setTeachers(
        (recordsData.records || []).filter(
          (item) =>
            item.role === "teacher" &&
            Number(item.is_active) === 1
        )
      );

      setPrograms(
        (programsData.programs || []).filter(
          (item) => Number(item.is_active) === 1
        )
      );

      setLevels(
        (levelsData.semesters || []).filter(
          (item) => Number(item.is_active) === 1
        )
      );

      setSubjects(
        (subjectsData.subjects || []).filter(
          (item) =>
            Number(item.is_active) === 1 &&
            Number(item.level_is_active ?? 1) === 1
        )
      );

      setBatches(
        (batchesData.batches || []).filter(
          (item) => Number(item.is_active) === 1
        )
      );

      setAssignments(assignmentsData.assignments || []);
    } catch (err) {
      setError(err.message || "Failed to load assignment data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedTeacher = teachers.find(
    (item) => String(item.id) === teacherId
  );

  const selectedProgram = programs.find(
    (item) => String(item.id) === programId
  );

  const availableLevels = useMemo(
    () =>
      levels
        .filter((item) => String(item.program_id) === programId)
        .sort(
          (a, b) =>
            Number(a.semester_number ?? a.level_number ?? 0) -
            Number(b.semester_number ?? b.level_number ?? 0)
        ),
    [levels, programId]
  );

  const availableSubjects = useMemo(
    () =>
      subjects.filter(
        (item) =>
          String(item.program_id) === programId &&
          String(item.academic_level_id) === levelId
      ),
    [subjects, programId, levelId]
  );

  const availableBatches = useMemo(
    () =>
      batches
        .filter((item) => String(item.program_id) === programId)
        .sort(
          (a, b) =>
            Number(a.admission_year || 0) -
            Number(b.admission_year || 0)
        ),
    [batches, programId]
  );

  const selectedLevel = availableLevels.find(
    (item) => String(item.id) === levelId
  );

  const selectedSubject = availableSubjects.find(
    (item) => String(item.id) === subjectId
  );

  const selectedBatch = availableBatches.find(
    (item) => String(item.id) === batchId
  );

  function handleTeacherChange(event) {
    const selectedId = event.target.value;
    const teacher = teachers.find(
      (item) => String(item.id) === selectedId
    );

    const course = String(teacher?.course ?? "").trim().toLowerCase();

    const matchingProgram = programs.find(
      (program) =>
        String(program.program_name).trim().toLowerCase() === course
    );

    setTeacherId(selectedId);
    setProgramId(matchingProgram ? String(matchingProgram.id) : "");
    setLevelId("");
    setSubjectId("");
    setBatchId("");
    setError("");
    setMessage("");

    if (selectedId && !course) {
      setError(
        "This teacher has no program recorded. Update their Institutional Record first."
      );
    } else if (selectedId && !matchingProgram) {
      setError(
        `No active program matches "${teacher?.course}". Check the teacher's course and the Programs table.`
      );
    }
  }

  function resetForm() {
    setTeacherId("");
    setProgramId("");
    setLevelId("");
    setSubjectId("");
    setBatchId("");
    setError("");
  }

  async function handleAssign(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (
      !teacherId ||
      !programId ||
      !levelId ||
      !subjectId ||
      !batchId
    ) {
      setError(
        "Please select a teacher, academic level, subject, and batch."
      );
      return;
    }

    if (
      !selectedTeacher ||
      !selectedProgram ||
      !selectedLevel ||
      !selectedSubject ||
      !selectedBatch
    ) {
      setError("Your selection is invalid. Please select the options again.");
      return;
    }

    setSaving(true);

    try {
      const result = await request("teachers.php", {
        method: "POST",
        body: JSON.stringify({
          action: "create",
          teacher_record_id: Number(teacherId),
          subject_id: Number(subjectId),
          batch_id: Number(batchId),
        }),
      });

      setMessage(result.message || "Teacher assigned successfully.");
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Could not assign teacher.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(id) {
    if (
      !window.confirm(
        "Are you sure you want to remove this teacher assignment?"
      )
    ) {
      return;
    }

    setError("");
    setMessage("");
    setRemovingId(id);

    try {
      const result = await request("teachers.php", {
        method: "POST",
        body: JSON.stringify({ action: "delete", id }),
      });

      setMessage(result.message || "Assignment removed successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not remove assignment.");
    } finally {
      setRemovingId(null);
    }
  }

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(String(value).replace(" ", "T"));

    return Number.isNaN(date.getTime())
      ? String(value)
      : date.toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
  }

  const filteredAssignments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return assignments.filter((item) =>
      [
        item.teacher_name,
        item.teacher_institutional_id,
        item.subject_code,
        item.subject_name,
        item.program_name,
        item.level_name,
        item.batch_name,
        item.admission_year,
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(term)
      )
    );
  }, [assignments, search]);

  const uniqueAssignedTeachers = new Set(
    assignments.map((item) => String(item.teacher_record_id))
  ).size;

  return (
    <div className="min-h-full space-y-7 bg-slate-50/50 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Academic Management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Teacher Assignments
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Assign teachers to subjects and specific admission batches within
            their registered program and academic level.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMessage("");
            loadData();
          }}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-50 sm:self-center"
        >
          <Icon name="refresh" size={17} />
          Refresh
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <Icon name="alert" size={19} />
          <div className="flex-1">{error}</div>
          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <Icon name="check" size={19} />
          <div className="flex-1">{message}</div>
          <button
            type="button"
            onClick={() => setMessage("")}
            className="font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Assignments"
          value={loading ? "—" : assignments.length}
          subtitle="Teacher, subject, and batch pairings"
          icon="assignment"
          color="blue"
        />

        <StatCard
          title="Assigned Teachers"
          value={loading ? "—" : uniqueAssignedTeachers}
          subtitle="Teachers with assignments"
          icon="users"
          color="violet"
        />

        <StatCard
          title="Active Subjects"
          value={loading ? "—" : subjects.length}
          subtitle="Across active academic levels"
          icon="book"
          color="emerald"
        />
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Icon name="plus" size={21} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Create an Assignment
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                The teacher's program is selected automatically.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleAssign} className="p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            <div>
              <label htmlFor="teacher" className={labelClass}>
                Teacher <span className="text-red-500">*</span>
              </label>

              <select
                id="teacher"
                value={teacherId}
                onChange={handleTeacherChange}
                className={inputClass}
                disabled={loading}
                required
              >
                <option value="">Select teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.full_name} ({teacher.institutional_id})
                  </option>
                ))}
              </select>

              {teachers.length === 0 && !loading && (
                <p className="mt-2 text-xs text-amber-700">
                  Add an active teacher in Institutional Records first.
                </p>
              )}

              {selectedTeacher?.course && (
                <p className="mt-2 text-xs text-slate-500">
                  Registered program: {selectedTeacher.course}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="program" className={labelClass}>
                Program
              </label>

              <select
                id="program"
                value={programId}
                className={inputClass}
                disabled
              >
                <option value="">Select a teacher first</option>
                {programs.map((program) => (
                  <option key={program.id} value={program.id}>
                    {program.program_name}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-slate-500">
                Determined by the teacher's institutional record.
              </p>
            </div>

            <div>
              <label htmlFor="level" className={labelClass}>
                Academic Level <span className="text-red-500">*</span>
              </label>

              <select
                id="level"
                value={levelId}
                onChange={(event) => {
                  setLevelId(event.target.value);
                  setSubjectId("");
                }}
                className={inputClass}
                disabled={!programId || loading}
                required
              >
                <option value="">
                  {programId ? "Select semester or year" : "Select teacher first"}
                </option>

                {availableLevels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.semester_name ?? level.level_name}
                  </option>
                ))}
              </select>

              {programId && availableLevels.length === 0 && (
                <p className="mt-2 text-xs text-amber-700">
                  No active academic levels found for this program.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="subject" className={labelClass}>
                Subject <span className="text-red-500">*</span>
              </label>

              <select
                id="subject"
                value={subjectId}
                onChange={(event) => setSubjectId(event.target.value)}
                className={inputClass}
                disabled={!levelId || loading}
                required
              >
                <option value="">
                  {levelId ? "Select subject" : "Select level first"}
                </option>

                {availableSubjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.subject_code} — {subject.subject_name}
                  </option>
                ))}
              </select>

              {levelId && availableSubjects.length === 0 && (
                <p className="mt-2 text-xs text-amber-700">
                  No active subjects available for this level.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="batch" className={labelClass}>
                Admission Batch <span className="text-red-500">*</span>
              </label>

              <select
                id="batch"
                value={batchId}
                onChange={(event) => setBatchId(event.target.value)}
                className={inputClass}
                disabled={!programId || loading}
                required
              >
                <option value="">
                  {programId ? "Select batch" : "Select teacher first"}
                </option>

                {availableBatches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.batch_name} ({batch.admission_year})
                  </option>
                ))}
              </select>

              {programId && availableBatches.length === 0 && (
                <p className="mt-2 text-xs text-amber-700">
                  No active batches found for this program. Create one in the
                  Batches page first.
                </p>
              )}
            </div>
          </div>

          {selectedProgram && selectedLevel && selectedSubject && selectedBatch && (
            <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl bg-blue-50/70 px-4 py-3 text-sm text-blue-800">
              <Icon name="book" size={17} />
              <span className="font-medium">Assignment scope:</span>
              <span>{selectedProgram.program_name}</span>
              <span className="text-blue-400">/</span>
              <span>
                {selectedLevel.semester_name ?? selectedLevel.level_name}
              </span>
              <span className="text-blue-400">/</span>
              <span>{selectedSubject.subject_name}</span>
              <span className="text-blue-400">/</span>
              <span>{selectedBatch.batch_name}</span>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-slate-500">
              A teacher can teach the same subject to different batches through
              separate assignments.
            </p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={
                  saving ||
                  loading ||
                  !teacherId ||
                  !programId ||
                  !levelId ||
                  !subjectId ||
                  !batchId
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icon name="plus" size={17} />
                {saving ? "Assigning..." : "Assign Teacher"}
              </button>
            </div>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Existing Assignments</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review and manage teaching responsibilities by batch.
            </p>
          </div>

          <div className="relative w-full lg:max-w-sm">
            <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
              <Icon name="search" size={18} />
            </div>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search teacher, subject, batch..."
              aria-label="Search assignments"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6">
          <p className="text-sm text-slate-600">
            Showing{" "}
            <span className="font-semibold text-slate-900">
              {loading ? "—" : filteredAssignments.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-900">
              {loading ? "—" : assignments.length}
            </span>{" "}
            assignments
          </p>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Clear search
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-4 p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-12 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : filteredAssignments.length === 0 ? (
          <EmptyState searchActive={Boolean(search.trim())} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-white text-xs uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4 font-semibold">Teacher</th>
                  <th className="px-6 py-4 font-semibold">Subject</th>
                  <th className="px-6 py-4 font-semibold">Program</th>
                  <th className="px-6 py-4 font-semibold">Academic Level</th>
                  <th className="px-6 py-4 font-semibold">Batch</th>
                  <th className="px-6 py-4 font-semibold">Assigned On</th>
                  <th className="px-6 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAssignments.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50/80">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.teacher_name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        ID: {item.teacher_institutional_id}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-800">
                        {item.subject_name}
                      </p>
                      <span className="mt-1 inline-flex rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                        {item.subject_code}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700">
                        {item.program_name}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {item.level_name}
                    </td>

                    <td className="px-6 py-4">
                      {item.batch_name ? (
                        <>
                          <p className="font-medium text-slate-800">
                            {item.batch_name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Admission: {item.admission_year ?? "—"}
                          </p>
                        </>
                      ) : (
                        <span className="text-xs text-amber-700">
                          Existing assignment — no batch selected
                        </span>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                      {formatDate(item.assigned_at)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemove(Number(item.id))}
                        disabled={removingId === Number(item.id)}
                        title="Remove assignment"
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Icon name="trash" size={15} />
                        {removingId === Number(item.id)
                          ? "Removing..."
                          : "Remove"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-3 sm:px-6">
          <p className="text-xs leading-5 text-slate-500">
            Existing assignments without a batch are preserved. New assignments
            require an explicit batch selection.
          </p>
        </div>
      </section>
    </div>
  );
}
