
import { useEffect, useMemo, useState } from "react";

const API = "http://localhost/spas-api/api/admin/enrollments.php";

const inputClass =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-600";

const tableClass = "w-full border-collapse text-left text-sm text-gray-900";

const thClass =
  "border border-gray-300 bg-gray-100 px-3 py-3 font-semibold text-gray-900";

const tdClass =
  "border border-gray-300 bg-white px-3 py-3 align-middle text-gray-900";

function EnrollmentsPage() {
  const [students, setStudents] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [levels, setLevels] = useState([]);
  const [batches, setBatches] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [programId, setProgramId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [mode, setMode] = useState("bulk");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const selectedStudent = useMemo(
    () =>
      students.find(
        (student) => String(student.record_id) === String(studentId)
      ),
    [students, studentId]
  );

  const selectedProgram = programs.find(
    (program) => String(program.id) === String(programId)
  );

  // PHP returns only active academic levels and active programs.
  const selectedLevels = levels.filter(
    (level) => String(level.program_id) === String(programId)
  );

  const selectedBatches = batches.filter(
    (batch) =>
      String(batch.program_id) === String(programId) &&
      Number(batch.is_active) === 1
  );

  // Preserve an existing batch in the single-student form.
  const currentBatch =
    selectedStudent?.batch_id != null
      ? {
          id: selectedStudent.batch_id,
          program_id: selectedStudent.program_id,
          batch_name:
            selectedStudent.batch_name ||
            `Batch ${selectedStudent.batch_id}`,
          admission_year: selectedStudent.admission_year,
          is_active: Number(
            batches.find(
              (batch) =>
                String(batch.id) === String(selectedStudent.batch_id)
            )?.is_active ?? 0
          ),
        }
      : null;

  const singleBatches = [...selectedBatches];

  if (
    currentBatch &&
    String(currentBatch.program_id) === String(programId) &&
    !singleBatches.some(
      (batch) => String(batch.id) === String(currentBatch.id)
    )
  ) {
    singleBatches.push(currentBatch);
  }

  // Bulk enrollment is only for active students without an enrollment.
  const eligibleStudents = students.filter((student) => {
    const matchingProgram = programs.find(
      (program) =>
        String(program.program_name).trim().toLowerCase() ===
        String(student.course || "").trim().toLowerCase()
    );

    return (
      student.role === "student" &&
      Number(student.is_active) === 1 &&
      !student.program_id &&
      matchingProgram &&
      String(matchingProgram.id) === String(programId)
    );
  });

  const visibleEligibleStudents = eligibleStudents.filter((student) => {
    const term = search.trim().toLowerCase();

    return (
      !term ||
      [student.institutional_id, student.full_name, student.email]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  });

  // Show students with enrollment records, including those without a batch.
  const enrollmentRecords = students.filter(
    (student) => student.program_id != null
  );

  async function loadData(showLoading = true) {
    if (showLoading) setLoading(true);

    setError("");

    try {
      const response = await fetch(API, {
        method: "GET",
        credentials: "include",
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Failed to load enrollment data.");
      }

      setStudents(Array.isArray(data.students) ? data.students : []);
      setPrograms(Array.isArray(data.programs) ? data.programs : []);
      setLevels(Array.isArray(data.levels) ? data.levels : []);
      setBatches(Array.isArray(data.batches) ? data.batches : []);
    } catch (err) {
      setError(err.message || "Unable to load enrollment data.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetMessages() {
    setError("");
    setMessage("");
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setStudentId("");
    setProgramId("");
    setLevelId("");
    setBatchId("");
    setSelectedStudentIds([]);
    setSearch("");
    resetMessages();
  }

  function changeStudent(value) {
    setStudentId(value);
    setLevelId("");
    resetMessages();

    const student = students.find(
      (item) => String(item.record_id) === String(value)
    );

    if (!student) {
      setProgramId("");
      setBatchId("");
      return;
    }

    const matchedProgram = programs.find(
      (program) =>
        String(program.program_name).trim().toLowerCase() ===
        String(student.course || "").trim().toLowerCase()
    );

    const nextProgramId = student.program_id
      ? String(student.program_id)
      : matchedProgram
        ? String(matchedProgram.id)
        : "";

    setProgramId(nextProgramId);
    setBatchId(
      student.batch_id != null ? String(student.batch_id) : ""
    );

    // Retain the student's current academic level when available.
    if (student.academic_level_id != null) {
      setLevelId(String(student.academic_level_id));
    }
  }

  function changeProgram(value) {
    setProgramId(value);
    setLevelId("");
    setBatchId("");
    setSelectedStudentIds([]);
    resetMessages();
  }

  function toggleStudent(recordId) {
    const id = String(recordId);

    setSelectedStudentIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function toggleAllVisible() {
    const visibleIds = visibleEligibleStudents.map((student) =>
      String(student.record_id)
    );

    const allSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedStudentIds.includes(id));

    setSelectedStudentIds((previous) =>
      allSelected
        ? previous.filter((id) => !visibleIds.includes(id))
        : [...new Set([...previous, ...visibleIds])]
    );
  }

  async function saveEnrollment(event) {
    event.preventDefault();
    resetMessages();

    if (!programId || !levelId || !batchId) {
      setError(
        "Please select a program, admission batch, and academic level."
      );
      return;
    }

    if (mode === "single" && !studentId) {
      setError("Please select a student.");
      return;
    }

    if (mode === "bulk" && selectedStudentIds.length === 0) {
      setError("Please select at least one student.");
      return;
    }

    // Ensure the selected level belongs to the selected program.
    const validLevel = selectedLevels.some(
      (level) => String(level.id) === String(levelId)
    );

    if (!validLevel) {
      setError("Please select a valid academic level for this program.");
      return;
    }

    const validBatch = (mode === "single" ? singleBatches : selectedBatches)
      .some((batch) => String(batch.id) === String(batchId));

    if (!validBatch) {
      setError("Please select a valid admission batch for this program.");
      return;
    }

    const payload = {
      program_id: Number(programId),
      academic_level_id: Number(levelId),
      batch_id: Number(batchId),
    };

    if (mode === "single") {
      payload.student_record_id = Number(studentId);
    } else {
      payload.student_record_ids = selectedStudentIds.map(Number);
    }

    const selectedBatch = (mode === "single"
      ? singleBatches
      : selectedBatches
    ).find((batch) => String(batch.id) === String(batchId));

    const batchName = selectedBatch?.batch_name || "selected batch";

    const prompt =
      mode === "single"
        ? `Save enrollment for ${
            selectedStudent?.full_name || "this student"
          } in ${batchName}?`
        : `Enroll ${selectedStudentIds.length} student(s) in ${batchName}?`;

    if (!window.confirm(prompt)) return;

    setSaving(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Failed to save enrollment.");
      }

      setMessage(data.message || "Enrollment saved successfully.");
      setSelectedStudentIds([]);

      await loadData(false);

      if (mode === "bulk") {
        setBatchId("");
        setLevelId("");
      } else {
        // Reloaded records reflect the saved batch and academic level.
        setStudentId((previous) => previous);
      }
    } catch (err) {
      setError(err.message || "An error occurred while saving.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-white p-6 text-gray-900">
        Loading enrollment data...
      </div>
    );
  }

  return (
    <main className="min-h-screen space-y-6 bg-gray-50 p-4 text-gray-900 md:p-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Student Enrollments
        </h1>
        <p className="mt-1 text-sm text-gray-700">
          Assign students to the correct program, admission batch, and
          academic level.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-red-800"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-md border border-green-300 bg-green-50 p-3 text-green-800"
        >
          {message}
        </div>
      )}

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:p-6">
        <div className="mb-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => changeMode("bulk")}
            className={`rounded-md border px-4 py-2 font-medium ${
              mode === "bulk"
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
            }`}
          >
            Bulk Enrollment
          </button>

          <button
            type="button"
            onClick={() => changeMode("single")}
            className={`rounded-md border px-4 py-2 font-medium ${
              mode === "single"
                ? "border-blue-700 bg-blue-700 text-white"
                : "border-gray-300 bg-white text-gray-800 hover:bg-gray-100"
            }`}
          >
            Single Student / Update Level
          </button>
        </div>

        <form onSubmit={saveEnrollment} className="space-y-5">
          {mode === "single" && (
            <div>
              <label
                htmlFor="enrollment-student"
                className="mb-1 block font-medium text-gray-800"
              >
                Student
              </label>

              <select
                id="enrollment-student"
                className={inputClass}
                value={studentId}
                onChange={(event) => changeStudent(event.target.value)}
                required
              >
                <option value="">Choose a student</option>

                {students
                  .filter((student) => student.role === "student")
                  .map((student) => (
                    <option
                      key={student.record_id}
                      value={student.record_id}
                    >
                      {student.institutional_id} — {student.full_name}
                      {student.batch_name
                        ? ` (${student.batch_name})`
                        : " (Batch not assigned)"}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="enrollment-program"
              className="mb-1 block font-medium text-gray-800"
            >
              Program
            </label>

            <select
              id="enrollment-program"
              className={inputClass}
              value={programId}
              onChange={(event) => changeProgram(event.target.value)}
              required
              disabled={mode === "single" && !!selectedStudent}
            >
              <option value="">Choose a program</option>

              {programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.program_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="enrollment-batch"
              className="mb-1 block font-medium text-gray-800"
            >
              Admission Batch
            </label>

            <select
              id="enrollment-batch"
              className={inputClass}
              value={batchId}
              onChange={(event) => setBatchId(event.target.value)}
              required
              disabled={
                mode === "single" && selectedStudent?.batch_id != null
              }
            >
              <option value="">Choose a batch</option>

              {(mode === "single" ? singleBatches : selectedBatches).map(
                (batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.batch_name}
                    {batch.admission_year
                      ? ` — ${batch.admission_year}`
                      : ""}
                    {Number(batch.is_active) !== 1
                      ? " (Inactive — existing assignment)"
                      : ""}
                  </option>
                )
              )}
            </select>

            {mode === "single" &&
              selectedStudent?.batch_id != null && (
                <p className="mt-1 text-sm text-gray-600">
                  The existing admission batch is locked to prevent
                  accidental changes.
                </p>
              )}

            {mode === "single" &&
              selectedStudent &&
              selectedStudent.batch_id == null && (
                <p className="mt-1 text-sm text-amber-700">
                  Select the student's actual admission batch. The current
                  academic level will be retained unless you change it.
                </p>
              )}
          </div>

          <div>
            <label
              htmlFor="enrollment-level"
              className="mb-1 block font-medium text-gray-800"
            >
              Academic Level
            </label>

            <select
              id="enrollment-level"
              className={inputClass}
              value={levelId}
              onChange={(event) => setLevelId(event.target.value)}
              required
              disabled={!programId || selectedLevels.length === 0}
            >
              <option value="">Choose an academic level</option>

              {selectedLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.level_name}
                </option>
              ))}
            </select>

            {programId && selectedLevels.length === 0 && (
              <p className="mt-1 text-sm text-amber-700">
                No active academic levels were returned for this program.
                Check the academic_levels table and API response.
              </p>
            )}
          </div>

          {mode === "bulk" && programId && (
            <div className="space-y-3">
              <label
                htmlFor="student-search"
                className="block font-medium text-gray-800"
              >
                Search Eligible Students
              </label>

              <input
                id="student-search"
                className={inputClass}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by institutional ID or name"
              />

              <div className="overflow-x-auto rounded-md border border-gray-300">
                <table className={tableClass}>
                  <thead>
                    <tr>
                      <th className={thClass}>
                        <input
                          type="checkbox"
                          checked={
                            visibleEligibleStudents.length > 0 &&
                            visibleEligibleStudents.every((student) =>
                              selectedStudentIds.includes(
                                String(student.record_id)
                              )
                            )
                          }
                          onChange={toggleAllVisible}
                          aria-label="Select all visible students"
                        />
                      </th>
                      <th className={thClass}>Institutional ID</th>
                      <th className={thClass}>Student Name</th>
                      <th className={thClass}>Program</th>
                    </tr>
                  </thead>

                  <tbody>
                    {visibleEligibleStudents.map((student) => (
                      <tr
                        key={student.record_id}
                        className="hover:bg-blue-50"
                      >
                        <td className={tdClass}>
                          <input
                            type="checkbox"
                            checked={selectedStudentIds.includes(
                              String(student.record_id)
                            )}
                            onChange={() => toggleStudent(student.record_id)}
                            aria-label={`Select ${student.full_name}`}
                          />
                        </td>
                        <td className={tdClass}>
                          {student.institutional_id}
                        </td>
                        <td className={tdClass}>{student.full_name}</td>
                        <td className={tdClass}>{student.course}</td>
                      </tr>
                    ))}

                    {visibleEligibleStudents.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className={`${tdClass} py-6 text-center text-gray-600`}
                        >
                          No eligible unenrolled students found for this
                          program.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <p className="text-sm text-gray-700">
                Selected students: {selectedStudentIds.length}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-blue-700 px-5 py-2.5 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : mode === "bulk"
                ? "Enroll Selected Students"
                : "Save Enrollment"}
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-gray-900">
            Enrollment Records
          </h2>

          <button
            type="button"
            onClick={() => loadData()}
            disabled={loading}
            className="rounded-md border border-gray-300 bg-white px-4 py-2 text-gray-800 hover:bg-gray-100 disabled:opacity-60"
          >
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto rounded-md border border-gray-300">
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={thClass}>Institutional ID</th>
                <th className={thClass}>Student</th>
                <th className={thClass}>Program</th>
                <th className={thClass}>Admission Batch</th>
                <th className={thClass}>Academic Level</th>
                <th className={thClass}>Status</th>
              </tr>
            </thead>

            <tbody>
              {enrollmentRecords.map((student) => (
                <tr
                  key={student.record_id}
                  className="hover:bg-blue-50"
                >
                  <td className={tdClass}>
                    {student.institutional_id || "—"}
                  </td>

                  <td className={tdClass}>
                    {student.full_name || "—"}
                  </td>

                  <td className={tdClass}>
                    {student.program_name || student.course || "—"}
                  </td>

                  <td className={tdClass}>
                    {student.batch_name || "Not assigned"}
                  </td>

                  <td className={tdClass}>
                    {student.academic_level_name || "—"}
                  </td>

                  <td className={tdClass}>
                    <span
                      className={
                        Number(student.is_active) === 1
                          ? "font-medium text-green-700"
                          : "font-medium text-red-700"
                      }
                    >
                      {Number(student.is_active) === 1
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </td>
                </tr>
              ))}

              {enrollmentRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className={`${tdClass} py-8 text-center text-gray-600`}
                  >
                    No enrollment records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default EnrollmentsPage;
