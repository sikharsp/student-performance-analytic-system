
import { useEffect, useMemo, useState } from "react";

const API = "http://localhost/spas-api/api/teacher/marks.php";

function Spinner({ small = false }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${
        small ? "h-4 w-4" : "h-5 w-5"
      }`}
      aria-hidden="true"
    />
  );
}

function Skeleton({ className = "" }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700 ${className}`}
    />
  );
}

function StatCard({ label, value, description, icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {value}
          </p>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            {description}
          </p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
      <div>
        {eyebrow && (
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-blue-600 dark:text-blue-400">
            {eyebrow}
          </p>
        )}
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export default function TeacherMarks() {
  const [subjects, setSubjects] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  const [assessmentName, setAssessmentName] = useState("");
  const [fullMarks, setFullMarks] = useState("");
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [assessments, setAssessments] = useState([]);

  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [loadingAssessments, setLoadingAssessments] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const cardClass =
    "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900 sm:p-6";

  const inputClass =
    "block min-h-11 w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-600 dark:bg-gray-800 dark:text-white disabled:cursor-not-allowed disabled:bg-gray-100 dark:disabled:bg-gray-800";

  const primaryButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50";

  const secondaryButton =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700";

  function clearMessages() {
    setError("");
    setMessage("");
  }

  function clearRegister() {
    setAssessmentName("");
    setFullMarks("");
    setStudents([]);
    setMarks({});
  }

  function clearAssessmentData() {
    setAssessments([]);
    clearRegister();
  }

  async function readResponse(response, defaultMessage) {
    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || !data.success) {
      throw new Error(data.message || defaultMessage);
    }

    return data;
  }

  // Load all assignments belonging to the logged-in teacher.
  useEffect(() => {
    let cancelled = false;

    async function loadSubjects() {
      try {
        const response = await fetch(API, {
          credentials: "include",
        });

        const data = await readResponse(
          response,
          "Unable to load assigned subjects."
        );

        if (!cancelled) {
          setSubjects(data.subjects || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load subjects.");
        }
      } finally {
        if (!cancelled) {
          setLoadingSubjects(false);
        }
      }
    }

    loadSubjects();

    return () => {
      cancelled = true;
    };
  }, []);

  // Build the batch list from the teacher's assigned subjects.
  const batches = useMemo(() => {
    const unique = new Map();

    subjects.forEach((subject) => {
      if (subject.batch_id == null || !subject.batch_name) {
        return;
      }

      const id = String(subject.batch_id);

      if (!unique.has(id)) {
        unique.set(id, {
          id,
          name: subject.batch_name,
          programName: subject.program_name || "",
          admissionYear: subject.admission_year || "",
        });
      }
    });

    return Array.from(unique.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [subjects]);

  // Only display subjects assigned to the selected batch.
  const filteredSubjects = useMemo(() => {
    return subjects.filter(
      (subject) =>
        subject.batch_id != null &&
        String(subject.batch_id) === selectedBatch
    );
  }, [subjects, selectedBatch]);

  const selectedSubject = filteredSubjects.find(
    (subject) => String(subject.subject_id) === selectedSubjectId
  );

  const selectedAssessment = assessments.find(
    (assessment) => assessment.assessment_name === assessmentName
  );

  const enteredCount = students.filter((student) => {
    const value = marks[student.student_record_id];
    return value !== undefined && String(value).trim() !== "";
  }).length;

  const completion = students.length
    ? Math.round((enteredCount / students.length) * 100)
    : 0;

  // Changing a batch resets the subject, assessments and marks register.
  function handleBatchChange(event) {
    const batchId = event.target.value;

    clearMessages();
    setSelectedBatch(batchId);
    setSelectedSubjectId("");
    clearAssessmentData();
  }

  // Changing a subject loads assessments only for that batch/subject pair.
  async function handleSubjectChange(event) {
    const subjectId = event.target.value;

    clearMessages();
    setSelectedSubjectId(subjectId);
    clearAssessmentData();

    if (!subjectId || !selectedBatch) {
      return;
    }

    await loadAssessments(subjectId, selectedBatch);
  }

  async function loadAssessments(
    subjectId = selectedSubjectId,
    batchId = selectedBatch
  ) {
    if (!subjectId || !batchId) {
      setAssessments([]);
      return;
    }

    setLoadingAssessments(true);

    try {
      const params = new URLSearchParams({
        action: "assessments",
        subject_id: String(subjectId),
        batch_id: String(batchId),
      });

      const response = await fetch(`${API}?${params.toString()}`, {
        credentials: "include",
      });

      const data = await readResponse(
        response,
        "Unable to load assessments."
      );

      setAssessments(data.assessments || []);
    } catch (err) {
      setAssessments([]);
      setError(err.message || "Unable to load assessments.");
    } finally {
      setLoadingAssessments(false);
    }
  }

  async function loadStudents(assessment) {
    clearMessages();

    if (!selectedSubjectId || !selectedBatch || !assessment?.assessment_name) {
      setError("Select a batch, subject and assessment first.");
      return;
    }

    const name = assessment.assessment_name;
    const maximum = Number(assessment.full_marks);

    if (!Number.isFinite(maximum) || maximum <= 0) {
      setError("The configured full marks are invalid.");
      return;
    }

    setLoadingStudents(true);
    clearRegister();
    setAssessmentName(name);
    setFullMarks(String(maximum));

    try {
      const params = new URLSearchParams({
        subject_id: selectedSubjectId,
        batch_id: selectedBatch,
        assessment_name: name,
      });

      const response = await fetch(`${API}?${params.toString()}`, {
        credentials: "include",
      });

      const data = await readResponse(
        response,
        "Unable to load students."
      );

      const serverFullMarks = Number(data.full_marks);

      if (!Number.isFinite(serverFullMarks) || serverFullMarks <= 0) {
        throw new Error("The server returned invalid full marks.");
      }

      const studentList = data.students || [];
      const initialMarks = {};

      studentList.forEach((student) => {
        if (
          student.obtained_marks !== null &&
          student.obtained_marks !== undefined
        ) {
          initialMarks[student.student_record_id] = String(
            student.obtained_marks
          );
        }
      });

      setAssessmentName(data.assessment_name || name);
      setFullMarks(String(serverFullMarks));
      setStudents(studentList);
      setMarks(initialMarks);

      setMessage(
        studentList.length
          ? `Loaded ${studentList.length} student(s) from ${selectedSubject?.batch_name || "the selected batch"}.`
          : `No students were returned for ${selectedSubject?.batch_name || "the selected batch"}.`
      );
    } catch (err) {
      setError(err.message || "Unable to load students.");
    } finally {
      setLoadingStudents(false);
    }
  }

  function updateMark(studentId, value) {
    setMarks((previous) => ({
      ...previous,
      [studentId]: value,
    }));
  }

  async function saveMarks(event) {
    event.preventDefault();
    clearMessages();

    if (!selectedSubjectId || !selectedBatch) {
      setError("Select a batch and subject first.");
      return;
    }

    if (!students.length) {
      setError("There are no students to save.");
      return;
    }

    const maximum = Number(fullMarks);
    const name = assessmentName.trim();

    if (!name || !Number.isFinite(maximum) || maximum <= 0) {
      setError("Please select a valid configured assessment.");
      return;
    }

    const entries = students
      .filter((student) => {
        const value = marks[student.student_record_id];
        return value !== undefined && String(value).trim() !== "";
      })
      .map((student) => ({
        student,
        obtained: Number(marks[student.student_record_id]),
      }));

    if (!entries.length) {
      setError("Enter marks for at least one student.");
      return;
    }

    const invalidEntry = entries.find(({ obtained }) =>
      !Number.isFinite(obtained) ||
      obtained < 0 ||
      obtained > maximum ||
      Math.round(obtained * 100) !== obtained * 100
    );

    if (invalidEntry) {
      setError(
        `Marks must be between 0 and ${maximum}, with at most two decimal places.`
      );
      return;
    }

    const batchName = selectedSubject?.batch_name || "selected batch";

    if (
      !window.confirm(
        `Save marks for ${entries.length} student(s) in "${name}" for ${batchName}?`
      )
    ) {
      return;
    }

    setSaving(true);
    let savedCount = 0;

    try {
      for (const entry of entries) {
        const response = await fetch(API, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subject_id: Number(selectedSubjectId),
            batch_id: Number(selectedBatch),
            student_record_id: Number(entry.student.student_record_id),
            assessment_name: name,
            obtained_marks: entry.obtained,
          }),
        });

        await readResponse(
          response,
          `Could not save marks for ${entry.student.full_name}.`
        );

        savedCount++;
      }

      setMessage(
        `Successfully saved marks for ${savedCount} student(s) in ${batchName}.`
      );

      // Reload saved marks for the same batch and subject.
      const params = new URLSearchParams({
        subject_id: selectedSubjectId,
        batch_id: selectedBatch,
        assessment_name: name,
      });

      const response = await fetch(`${API}?${params.toString()}`, {
        credentials: "include",
      });

      const data = await readResponse(
        response,
        "Marks were saved, but the refreshed list could not be loaded."
      );

      const refreshedMarks = {};

      (data.students || []).forEach((student) => {
        if (
          student.obtained_marks !== null &&
          student.obtained_marks !== undefined
        ) {
          refreshedMarks[student.student_record_id] = String(
            student.obtained_marks
          );
        }
      });

      setStudents(data.students || []);
      setMarks(refreshedMarks);
      setFullMarks(String(data.full_marks));

      await loadAssessments(selectedSubjectId, selectedBatch);
    } catch (err) {
      setError(
        savedCount > 0
          ? `${err.message} ${savedCount} student(s) were saved before the error.`
          : err.message || "Unable to save marks."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50/80 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <div className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">

        {/* Header */}
        <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border-[35px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/5" />

          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
                <span className="h-2 w-2 rounded-full bg-green-300" />
                Teacher Workspace
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Student Marks
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Select your batch first, then choose a subject and manage its assessment results.
              </p>
            </div>
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-3xl shadow-inner">
              📚
            </div>
          </div>
        </header>

        {/* Notifications */}
        {error && (
          <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
            <span className="text-lg">⚠️</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Something went wrong</p>
              <p className="mt-1 break-words">{error}</p>
            </div>
            <button type="button" onClick={() => setError("")} className="rounded-lg px-2 py-1 font-bold hover:bg-red-100 dark:hover:bg-red-900" aria-label="Dismiss error">
              ✕
            </button>
          </div>
        )}

        {message && (
          <div role="status" className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-900 dark:bg-green-950/40 dark:text-green-200">
            <span className="text-lg">✓</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Status update</p>
              <p className="mt-1">{message}</p>
            </div>
            <button type="button" onClick={() => setMessage("")} className="rounded-lg px-2 py-1 font-bold hover:bg-green-100 dark:hover:bg-green-900" aria-label="Dismiss message">
              ✕
            </button>
          </div>
        )}

        {/* Overview */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Assigned Subjects"
            value={loadingSubjects ? "—" : subjects.length}
            description="All subject-batch assignments"
            icon="📘"
            color="bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
          />
          <StatCard
            label="Available Batches"
            value={loadingSubjects ? "—" : batches.length}
            description="Batches assigned to you"
            icon="🏫"
            color="bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300"
          />
          <StatCard
            label="Assessments"
            value={loadingAssessments ? "—" : assessments.length}
            description="Configured for the selected subject"
            icon="📝"
            color="bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
          />
          <StatCard
            label="Marks Entered"
            value={students.length ? `${completion}%` : "—"}
            description={students.length ? `${enteredCount} of ${students.length} students` : "Select an assessment"}
            icon="✓"
            color="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
          />
        </div>

        {/* Step 1: Batch */}
        <section className={cardClass}>
          <SectionTitle
            eyebrow="Step 01"
            title="Select Batch"
            description="Choose a batch before selecting a subject. Only batches from your assignments appear here."
          />

          {loadingSubjects ? (
            <div className="max-w-xl space-y-3">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : batches.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center dark:border-gray-700 dark:bg-gray-800/50">
              <div className="text-3xl">🏫</div>
              <p className="mt-3 font-semibold">No assigned batches found</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Ask the administrator to assign your subjects to active batches.
              </p>
            </div>
          ) : (
            <div className="max-w-3xl">
              <label htmlFor="batchSelect" className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Batch
              </label>
              <select
                id="batchSelect"
                value={selectedBatch}
                onChange={handleBatchChange}
                className={inputClass}
              >
                <option value="">Choose a batch first...</option>
                {batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.name}
                    {batch.programName ? ` — ${batch.programName}` : ""}
                    {batch.admissionYear ? ` (${batch.admissionYear})` : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
        </section>

        {/* Step 2: Subject */}
        <section className={cardClass}>
          <SectionTitle
            eyebrow="Step 02"
            title="Select Subject"
            description="The subject list updates automatically when you choose a batch."
          />

          <div className="max-w-3xl">
            <label htmlFor="subjectSelect" className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
              Subject
            </label>
            <select
              id="subjectSelect"
              value={selectedSubjectId}
              onChange={handleSubjectChange}
              disabled={!selectedBatch || loadingSubjects}
              className={inputClass}
            >
              <option value="">
                {!selectedBatch
                  ? "Select a batch first"
                  : filteredSubjects.length
                    ? "Choose a subject..."
                    : "No subjects assigned to this batch"}
              </option>
              {filteredSubjects.map((subject) => (
                <option key={subject.subject_id} value={String(subject.subject_id)}>
                  {subject.subject_code} — {subject.subject_name}
                  {subject.level_name ? ` — ${subject.level_name}` : ""}
                </option>
              ))}
            </select>

            {selectedSubject && (
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {selectedSubject.program_name}
                </span>
                <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                  {selectedSubject.batch_name}
                </span>
                <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {selectedSubject.level_name}
                </span>
                <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {selectedSubject.subject_code}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Step 3: Assessments */}
        {selectedSubjectId && selectedBatch && (
          <section className={cardClass}>
            <SectionTitle
              eyebrow="Step 03"
              title="Choose an Assessment"
              description="Assessment types and maximum marks are configured by the administrator."
              action={
                <button
                  type="button"
                  onClick={() => {
                    clearMessages();
                    loadAssessments(selectedSubjectId, selectedBatch);
                  }}
                  disabled={loadingAssessments}
                  className={secondaryButton}
                >
                  {loadingAssessments ? <><Spinner small /> Loading</> : "↻ Refresh"}
                </button>
              }
            />

            {loadingAssessments ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="rounded-xl border border-gray-200 p-5 dark:border-gray-700">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="mt-4 h-8 w-20" />
                    <Skeleton className="mt-3 h-3 w-36" />
                    <Skeleton className="mt-5 h-10 w-full" />
                  </div>
                ))}
              </div>
            ) : assessments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-10 text-center dark:border-gray-700 dark:bg-gray-800/50">
                <div className="text-4xl">📝</div>
                <h3 className="mt-3 font-semibold">No assessments available</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                  Ask the administrator to configure assessments for this program and academic level.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {assessments.map((assessment, index) => {
                  const active = assessmentName === assessment.assessment_name;
                  const tones = [
                    "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
                    "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
                    "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
                  ];

                  return (
                    <article
                      key={assessment.id ?? assessment.assessment_name}
                      className={`rounded-xl border p-5 transition duration-200 ${
                        active
                          ? "border-blue-400 bg-blue-50/60 shadow-md ring-2 ring-blue-500/10 dark:border-blue-700 dark:bg-blue-950/30"
                          : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-900 dark:hover:border-blue-700"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg ${tones[index % tones.length]}`}>
                          📝
                        </div>
                        {active && (
                          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-900 dark:text-blue-200">
                            Selected
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 text-base font-bold text-gray-900 dark:text-white">
                        {assessment.assessment_name}
                      </h3>

                      <div className="mt-3 flex items-end justify-between gap-3">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Maximum marks</p>
                          <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                            {assessment.full_marks}
                            <span className="ml-1 text-sm font-medium text-gray-400">marks</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500 dark:text-gray-400">Students marked</p>
                          <p className="mt-1 font-bold text-gray-800 dark:text-gray-200">
                            {assessment.students_with_marks ?? 0}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={loadingStudents || saving}
                        onClick={() => loadStudents(assessment)}
                        className={`${active ? primaryButton : secondaryButton} mt-5 w-full`}
                      >
                        {loadingStudents && active ? (
                          <><Spinner small /> Loading students...</>
                        ) : (
                          <>{active ? "Reload Marks" : "Enter / View Marks"} <span aria-hidden="true">→</span></>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Loading students */}
        {loadingStudents && (
          <section className={cardClass} aria-live="polite">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                <Spinner />
              </div>
              <div>
                <h2 className="font-bold">Loading student records</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Fetching students and saved marks for the selected batch...
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {[1, 2, 3, 4].map((item) => <Skeleton key={item} className="h-12 w-full" />)}
            </div>
          </section>
        )}

        {/* Step 4: Marks register */}
        {!loadingStudents && students.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900">
            <div className="border-b border-gray-200 p-5 dark:border-gray-700 sm:p-6">
              <SectionTitle
                eyebrow="Step 04"
                title="Student Marks Register"
                description={`${selectedSubject?.batch_name || "Selected batch"} · ${assessmentName} · Maximum ${fullMarks} marks per student`}
                action={
                  <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 dark:bg-green-950 dark:text-green-300">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Ready to edit
                  </span>
                }
              />

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Total students</p>
                  <p className="mt-1 text-xl font-bold">{students.length}</p>
                </div>
                <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Marks entered</p>
                  <p className="mt-1 text-xl font-bold">{enteredCount}<span className="ml-1 text-sm font-medium text-gray-400">/ {students.length}</span></p>
                </div>
                <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Entry progress</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{completion}%</p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700" role="progressbar" aria-label="Marks entry progress" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100}>
                    <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${completion}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={saveMarks}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                      <th className="px-5 py-4 font-semibold">No.</th>
                      <th className="px-5 py-4 font-semibold">Student</th>
                      <th className="px-5 py-4 font-semibold">Student ID</th>
                      <th className="px-5 py-4 font-semibold">Obtained marks</th>
                      <th className="px-5 py-4 font-semibold">Out of</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {students.map((student, index) => {
                      const value = marks[student.student_record_id] ?? "";
                      const hasValue = String(value).trim() !== "";

                      return (
                        <tr key={student.student_record_id} className="transition hover:bg-blue-50/40 dark:hover:bg-blue-950/20">
                          <td className="px-5 py-4 text-gray-400">{String(index + 1).padStart(2, "0")}</td>
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                {(student.full_name || "?").trim().charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-gray-900 dark:text-white">{student.full_name}</p>
                                <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">Student</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 font-mono text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                              {student.institutional_id || "—"}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <input
                              aria-label={`Marks for ${student.full_name}`}
                              type="number"
                              min="0"
                              max={fullMarks}
                              step="0.01"
                              placeholder="0.00"
                              value={value}
                              onChange={(event) => updateMark(student.student_record_id, event.target.value)}
                              className="block w-28 rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm font-semibold text-gray-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                            />
                          </td>
                          <td className="px-5 py-4 font-medium text-gray-500 dark:text-gray-400">{fullMarks}</td>
                          <td className="px-5 py-4">
                            {hasValue ? (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1.5 text-xs font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">✓ Entered</span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-300">○ Pending</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-gray-200 bg-gray-50/80 p-5 dark:border-gray-700 dark:bg-gray-800/40 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Ready to save your changes?</p>
                    <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-gray-400">
                      Blank fields are skipped. Previously saved marks for skipped students remain unchanged.
                    </p>
                  </div>
                  <button type="submit" disabled={saving || loadingStudents || enteredCount === 0} className={`${primaryButton} min-w-44`}>
                    {saving ? <><Spinner small /> Saving marks...</> : <>✓ Save / Update Marks</>}
                  </button>
                </div>
                {saving && (
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-blue-100 dark:bg-blue-950">
                    <div className="h-full w-1/2 animate-pulse rounded-full bg-blue-600" />
                  </div>
                )}
              </div>
            </form>
          </section>
        )}

        {/* Empty student state */}
        {selectedSubjectId && assessmentName && !loadingStudents && students.length === 0 && selectedAssessment && (
          <section className={cardClass}>
            <div className="py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl dark:bg-blue-950">👥</div>
              <h2 className="mt-4 text-lg font-bold">No student records to display</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500 dark:text-gray-400">
                No students were returned for {selectedSubject?.batch_name || "this batch"}. Check enrollment and the server response.
              </p>
            </div>
          </section>
        )}

        <footer className="pb-3 pt-1 text-center text-xs text-gray-400 dark:text-gray-500">
          Student Performance Analytics System · Teacher Workspace
        </footer>
      </div>
    </div>
  );
}
