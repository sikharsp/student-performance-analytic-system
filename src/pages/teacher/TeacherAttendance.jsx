
import { useEffect, useMemo, useState } from "react";
import {
  adToBs,
  bsToAd,
  formatBsDate,
  getBsMonthName,
  daysInBsMonth,
} from "bikram-sambat-ts";

const API_URL = "http://localhost/spas-api/api/teacher/attendance.php";

const WEEKDAYS = ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"];

const MONTHS = Array.from({ length: 12 }, (_, index) => ({
  value: index + 1,
  label: getBsMonthName(index + 1),
}));

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

function dateToISO(date) {
  const value = date instanceof Date ? date : new Date(date);

  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

function getTodayAD() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.filter((part) => part.type !== "literal").map((part) => [
      part.type,
      part.value,
    ])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function getTodayBS() {
  const [year, month, day] = getTodayAD().split("-").map(Number);
  return adToBs(new Date(year, month - 1, day, 12));
}

function convertBSToADISO(year, month, day) {
  return dateToISO(bsToAd({ year, month, day }));
}

function formatNepaliDate(adDate) {
  if (!adDate) return "";

  const [year, month, day] = adDate.split("-").map(Number);
  return formatBsDate(adToBs(new Date(year, month - 1, day, 12)), "D MMMM YYYY");
}

function NepaliDateCalendar({ value, onChange, todayBS }) {
  const [year, setYear] = useState(todayBS.year);
  const [month, setMonth] = useState(todayBS.month);
  const todayAD = getTodayAD();

  const calendarDays = useMemo(() => {
    const totalDays = daysInBsMonth(year, month);
    const firstDate = convertBSToADISO(year, month, 1);
    const [adYear, adMonth, adDay] = firstDate.split("-").map(Number);

    const startingWeekday = new Date(
      adYear,
      adMonth - 1,
      adDay,
      12
    ).getDay();

    const cells = Array(startingWeekday).fill(null);

    for (let day = 1; day <= totalDays; day++) {
      cells.push({
        year,
        month,
        day,
        adDate: convertBSToADISO(year, month, day),
      });
    }

    while (cells.length % 7 !== 0) cells.push(null);

    return cells;
  }, [year, month]);

  function changeMonth(direction) {
    if (direction < 0) {
      if (month === 1) {
        setMonth(12);
        setYear((current) => current - 1);
      } else {
        setMonth((current) => current - 1);
      }
    } else if (month === 12) {
      setMonth(1);
      setYear((current) => current + 1);
    } else {
      setMonth((current) => current + 1);
    }
  }

  return (
    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => changeMonth(-1)}
          disabled={year <= 1979 && month === 1}
          aria-label="Previous Nepali month"
          className="rounded-lg border border-slate-300 px-3 py-2 text-lg text-slate-800 hover:bg-slate-100 disabled:opacity-30"
        >
          ‹
        </button>

        <div className="flex flex-1 justify-center gap-2">
          <select
            aria-label="Nepali month"
            value={month}
            onChange={(event) => setMonth(Number(event.target.value))}
            className="max-w-36 rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-semibold text-slate-900"
          >
            {MONTHS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Nepali year"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-semibold text-slate-900"
          >
            {Array.from({ length: 122 }, (_, index) => 1979 + index).map(
              (item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              )
            )}
          </select>
        </div>

        <button
          type="button"
          onClick={() => changeMonth(1)}
          disabled={year >= 2100 && month === 12}
          aria-label="Next Nepali month"
          className="rounded-lg border border-slate-300 px-3 py-2 text-lg text-slate-800 hover:bg-slate-100 disabled:opacity-30"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            className="py-2 text-center text-xs font-semibold text-slate-600"
          >
            {weekday}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} className="h-10" />;

          const isToday = day.adDate === todayAD;
          const isSelected = day.adDate === value;
          const isFuture = day.adDate > todayAD;

          return (
            <button
              key={`${day.year}-${day.month}-${day.day}`}
              type="button"
              disabled={isFuture}
              onClick={() => onChange(day.adDate)}
              aria-pressed={isSelected}
              title={isFuture ? "Future dates cannot be selected" : undefined}
              className={`h-10 rounded-lg text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-25 ${
                isSelected
                  ? "bg-indigo-600 text-white"
                  : isToday
                    ? "border-2 border-indigo-500 bg-indigo-50 text-indigo-800 hover:bg-indigo-100"
                    : "text-slate-800 hover:bg-slate-100"
              }`}
            >
              {day.day}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-indigo-600" />
          Selected date
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border-2 border-indigo-500" />
          Today
        </span>
      </div>
    </div>
  );
}

function TeacherAttendance() {
  const todayBS = useMemo(() => getTodayBS(), []);

  const [subjects, setSubjects] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");

  const [attendanceDate, setAttendanceDate] = useState(getTodayAD());
  const [students, setStudents] = useState([]);

  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);

  const [showReport, setShowReport] = useState(false);
  const [reportMonth, setReportMonth] = useState(todayBS.month);
  const [reportYear, setReportYear] = useState(todayBS.year);
  const [report, setReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [threshold, setThreshold] = useState(75);

  const todayAD = getTodayAD();
  const isToday = attendanceDate === todayAD;
  const isPastDate = attendanceDate < todayAD;

  /*
   * Batches come from the teacher's assigned subject records.
   * Each subject record must include batch_id and batch_name.
   */
  const batches = useMemo(() => {
    const uniqueBatches = new Map();

    subjects.forEach((subject) => {
      if (subject.batch_id && subject.batch_name) {
        const id = String(subject.batch_id);

        if (!uniqueBatches.has(id)) {
          uniqueBatches.set(id, {
            batch_id: id,
            batch_name: subject.batch_name,
            program_name: subject.program_name || "",
            admission_year: subject.admission_year || "",
          });
        }
      }
    });

    return Array.from(uniqueBatches.values()).sort((a, b) =>
      a.batch_name.localeCompare(b.batch_name)
    );
  }, [subjects]);

  const filteredSubjects = useMemo(
    () =>
      subjects.filter(
        (subject) => String(subject.batch_id) === String(selectedBatch)
      ),
    [subjects, selectedBatch]
  );

  /*
   * Load the subjects and batches assigned to this teacher.
   */
  useEffect(() => {
    let cancelled = false;

    async function loadSubjects() {
      try {
        const response = await fetch(`${API_URL}?action=subjects`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load assigned subjects.");
        }

        if (!cancelled) {
          const loadedSubjects = data.subjects || [];

          setSubjects(loadedSubjects);

          const firstBatch = loadedSubjects.find(
            (subject) => subject.batch_id && subject.batch_name
          );

          if (firstBatch) {
            setSelectedBatch(String(firstBatch.batch_id));
          } else {
            setSelectedBatch("");
            setSelectedSubject("");
          }
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoadingSubjects(false);
      }
    }

    loadSubjects();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * When the batch changes, automatically select its first subject.
   */
  useEffect(() => {
    if (!selectedBatch) {
      setSelectedSubject("");
      setStudents([]);
      return;
    }

    const firstSubject = subjects.find(
      (subject) => String(subject.batch_id) === String(selectedBatch)
    );

    setSelectedSubject(
      firstSubject ? String(firstSubject.subject_id) : ""
    );

    setReport(null);
    setShowReport(false);
  }, [selectedBatch, subjects]);

  /*
   * Load the enrolled students for the selected batch and subject.
   */
  useEffect(() => {
    if (!selectedBatch || !selectedSubject) {
      setStudents([]);
      setLoadingStudents(false);
      return;
    }

    let cancelled = false;

    async function loadStudents() {
      setLoadingStudents(true);
      setError("");
      setSuccess("");
      setStudents([]);

      try {
        const params = new URLSearchParams({
          action: "students",
          batch_id: selectedBatch,
          subject_id: selectedSubject,
          date: attendanceDate,
          session_number: "1",
        });

        const response = await fetch(`${API_URL}?${params}`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load students.");
        }

        if (!cancelled) {
          setStudents(
            (data.students || []).map((student) => ({
              ...student,
              originalStatus: student.attendance_status ?? null,
              status:
                student.attendance_status ??
                (attendanceDate === getTodayAD() ? "present" : null),
            }))
          );
        }
      } catch (err) {
        if (!cancelled) {
          setStudents([]);
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoadingStudents(false);
      }
    }

    loadStudents();

    return () => {
      cancelled = true;
    };
  }, [selectedBatch, selectedSubject, attendanceDate]);

  function updateStatus(studentId, status) {
    if (!isToday) return;

    setStudents((current) =>
      current.map((student) =>
        Number(student.student_record_id) === Number(studentId)
          ? { ...student, status }
          : student
      )
    );

    setSuccess("");
  }

  async function saveAttendance() {
    setError("");
    setSuccess("");

    if (!isToday) {
      setError("Past attendance is view-only. You cannot change it.");
      return;
    }

    if (!selectedBatch || !selectedSubject || !students.length) {
      setError("Select a batch and subject and ensure students are available.");
      return;
    }

    const hasChanges = students.some(
      (student) =>
        student.originalStatus !== null &&
        student.originalStatus !== student.status
    );

    let reason = "";

    if (hasChanges) {
      const answer = window.prompt(
        "Enter the reason for correcting saved attendance:"
      );

      if (answer === null || !answer.trim()) {
        setError("Correction cancelled. A reason is required.");
        return;
      }

      reason = answer.trim();
    }

    setSaving(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          batch_id: Number(selectedBatch),
          subject_id: Number(selectedSubject),
          attendance_date: attendanceDate,
          session_number: 1,
          reason,
          records: students.map((student) => ({
            student_record_id: Number(student.student_record_id),
            status: student.status,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save attendance.");
      }

      setSuccess(data.message || "Attendance saved successfully.");

      /*
       * Reload saved attendance so the original statuses are refreshed.
       */
      const params = new URLSearchParams({
        action: "students",
        batch_id: selectedBatch,
        subject_id: selectedSubject,
        date: attendanceDate,
        session_number: "1",
      });

      const reloadResponse = await fetch(`${API_URL}?${params}`, {
        credentials: "include",
      });

      const reloadData = await reloadResponse.json();

      if (!reloadResponse.ok || !reloadData.success) {
        throw new Error(
          reloadData.message || "Attendance saved, but reloading failed."
        );
      }

      setStudents(
        (reloadData.students || []).map((student) => ({
          ...student,
          originalStatus: student.attendance_status ?? null,
          status: student.attendance_status ?? "present",
        }))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function loadMonthlyReport() {
    if (!selectedBatch || !selectedSubject) {
      setError("Select a batch and subject first.");
      return;
    }

    setLoadingReport(true);
    setError("");
    setReport(null);

    try {
      const startDate = convertBSToADISO(
        Number(reportYear),
        Number(reportMonth),
        1
      );

      const lastDay = daysInBsMonth(
        Number(reportYear),
        Number(reportMonth)
      );

      const endDate = convertBSToADISO(
        Number(reportYear),
        Number(reportMonth),
        lastDay
      );

      const params = new URLSearchParams({
        action: "monthly_report",
        batch_id: selectedBatch,
        subject_id: selectedSubject,
        start_date: startDate,
        end_date: endDate,
      });

      const response = await fetch(`${API_URL}?${params}`, {
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load monthly report.");
      }

      setReport(data);
      setShowReport(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingReport(false);
    }
  }

  const presentCount = students.filter(
    (student) => student.status === "present"
  ).length;

  const absentCount = students.filter(
    (student) => student.status === "absent"
  ).length;

  if (loadingSubjects) {
    return <div className="p-6 text-slate-600">Loading assigned batches...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <p className="text-sm font-semibold tracking-wider text-indigo-700">
            TEACHER PORTAL
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Student Attendance
          </h1>
          <p className="mt-2 text-slate-700">
            Today's Nepali date:{" "}
            <strong>{formatBsDate(todayBS, "D MMMM YYYY")}</strong>
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-800"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm font-medium text-emerald-800"
          >
            {success}
          </div>
        )}

        {!batches.length ? (
          <section className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900">
            <h2 className="font-bold">No assigned batches found</h2>
            <p className="mt-2 text-sm leading-6">
              Ask the administrator to assign you a subject and student batch.
              The attendance API must return both batch_id and batch_name for
              each assigned subject.
            </p>
          </section>
        ) : (
          <>
            <section className="mb-6 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2">
              <div>
                <label
                  htmlFor="attendanceBatch"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  1. Select Batch
                </label>

                <select
                  id="attendanceBatch"
                  value={selectedBatch}
                  onChange={(event) => {
                    setSelectedBatch(event.target.value);
                    setSelectedSubject("");
                    setStudents([]);
                    setError("");
                    setSuccess("");
                    setReport(null);
                    setShowReport(false);
                  }}
                  className={fieldClass}
                >
                  <option value="">-- Select Batch --</option>

                  {batches.map((batch) => (
                    <option key={batch.batch_id} value={batch.batch_id}>
                      {batch.batch_name}
                      {batch.program_name ? ` - ${batch.program_name}` : ""}
                      {batch.admission_year
                        ? ` (${batch.admission_year})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="attendanceSubject"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  2. Select Subject
                </label>

                <select
                  id="attendanceSubject"
                  value={selectedSubject}
                  disabled={!selectedBatch || !filteredSubjects.length}
                  onChange={(event) => {
                    setSelectedSubject(event.target.value);
                    setReport(null);
                    setShowReport(false);
                    setError("");
                    setSuccess("");
                  }}
                  className={fieldClass}
                >
                  <option value="">-- Select Subject --</option>

                  {filteredSubjects.map((subject) => (
                    <option
                      key={`${subject.subject_id}-${subject.batch_id}`}
                      value={subject.subject_id}
                    >
                      {subject.subject_code
                        ? `${subject.subject_code} - `
                        : ""}
                      {subject.subject_name}
                    </option>
                  ))}
                </select>

                {selectedBatch && !filteredSubjects.length && (
                  <p className="mt-2 text-sm text-amber-800">
                    No subjects are assigned for this batch.
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-800">
                  3. Attendance Date — Nepali Calendar
                </label>

                <button
                  type="button"
                  onClick={() => setShowCalendar((current) => !current)}
                  aria-expanded={showCalendar}
                  className={`${fieldClass} flex items-center justify-between gap-3 text-left`}
                >
                  <span>{formatNepaliDate(attendanceDate)}</span>
                  <span aria-hidden="true">📅</span>
                </button>

                <p className="mt-2 text-xs text-slate-600">
                  Database date (AD): {attendanceDate}
                </p>

                {showCalendar && (
                  <NepaliDateCalendar
                    value={attendanceDate}
                    onChange={(date) => {
                      setAttendanceDate(date);
                      setShowCalendar(false);
                      setError("");
                      setSuccess("");
                    }}
                    todayBS={todayBS}
                  />
                )}
              </div>
            </section>

            {isPastDate && (
              <div className="mb-5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <strong>View-only mode:</strong> Past attendance can be viewed
                but cannot be changed or saved.
              </div>
            )}

            <section className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                ["Total Students", students.length, "text-slate-900"],
                ["Present", presentCount, "text-blue-700"],
                ["Absent", absentCount, "text-rose-700"],
              ].map(([label, value, color]) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <p className="text-sm font-medium text-slate-600">{label}</p>
                  <p className={`mt-2 text-3xl font-bold ${color}`}>{value}</p>
                </div>
              ))}
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 p-5">
                <h2 className="font-semibold text-slate-900">
                  Enrolled Students
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {batches.find(
                    (batch) => batch.batch_id === String(selectedBatch)
                  )?.batch_name || "Selected batch"}
                  {" · "}
                  {filteredSubjects.find(
                    (subject) =>
                      String(subject.subject_id) === String(selectedSubject)
                  )?.subject_name || "Selected subject"}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {isToday
                    ? "Select Present or Absent for each student."
                    : "Saved attendance is displayed in read-only mode."}
                </p>
              </div>

              {loadingStudents ? (
                <p className="p-8 text-center text-slate-600">
                  Loading students...
                </p>
              ) : !selectedSubject ? (
                <p className="p-8 text-center text-slate-600">
                  Select a batch and subject to view students.
                </p>
              ) : students.length === 0 ? (
                <p className="p-8 text-center text-slate-600">
                  No enrolled students found for this batch and subject.
                </p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {students.map((student) => (
                    <div
                      key={student.student_record_id}
                      className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">
                          {student.full_name}
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                          Student ID: {student.institutional_id}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!isToday && student.originalStatus === null ? (
                          <span className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                            Attendance not recorded
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={!isToday}
                              onClick={() =>
                                updateStatus(
                                  student.student_record_id,
                                  "present"
                                )
                              }
                              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
                                student.status === "present"
                                  ? "border-blue-700 bg-blue-700 text-white"
                                  : "border-blue-300 bg-white text-blue-800 hover:bg-blue-50"
                              }`}
                            >
                              Present
                            </button>

                            <button
                              type="button"
                              disabled={!isToday}
                              onClick={() =>
                                updateStatus(
                                  student.student_record_id,
                                  "absent"
                                )
                              }
                              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${
                                student.status === "absent"
                                  ? "border-rose-700 bg-rose-700 text-white"
                                  : "border-rose-300 bg-white text-rose-800 hover:bg-rose-50"
                              }`}
                            >
                              Absent
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <footer className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-slate-700">
                  {students.length} students listed
                </p>

                <button
                  type="button"
                  onClick={saveAttendance}
                  disabled={
                    saving ||
                    loadingStudents ||
                    !selectedBatch ||
                    !selectedSubject ||
                    !students.length ||
                    !isToday
                  }
                  className="rounded-lg bg-indigo-700 px-5 py-2.5 font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Attendance"}
                </button>
              </footer>
            </section>

            <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-900">
                  Monthly Attendance Report
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Generate a report for the selected batch and subject.
                </p>
              </div>

              <div className="mb-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                <strong>Batch:</strong>{" "}
                {batches.find(
                  (batch) => batch.batch_id === String(selectedBatch)
                )?.batch_name || "Not selected"}
                <br />
                <strong>Subject:</strong>{" "}
                {filteredSubjects.find(
                  (subject) =>
                    String(subject.subject_id) === String(selectedSubject)
                )?.subject_name || "Not selected"}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="reportMonth"
                    className="mb-2 block text-sm font-semibold text-slate-800"
                  >
                    Nepali Month
                  </label>
                  <select
                    id="reportMonth"
                    value={reportMonth}
                    onChange={(event) =>
                      setReportMonth(Number(event.target.value))
                    }
                    className={fieldClass}
                  >
                    {MONTHS.map((month) => (
                      <option key={month.value} value={month.value}>
                        {month.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="reportYear"
                    className="mb-2 block text-sm font-semibold text-slate-800"
                  >
                    BS Year
                  </label>
                  <select
                    id="reportYear"
                    value={reportYear}
                    onChange={(event) =>
                      setReportYear(Number(event.target.value))
                    }
                    className={fieldClass}
                  >
                    {Array.from(
                      { length: 10 },
                      (_, index) => todayBS.year - 5 + index
                    ).map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={loadMonthlyReport}
                    disabled={
                      loadingReport || !selectedBatch || !selectedSubject
                    }
                    className="w-full rounded-lg bg-indigo-700 px-5 py-2.5 font-semibold text-white hover:bg-indigo-800 disabled:opacity-50"
                  >
                    {loadingReport ? "Loading report..." : "Generate Report"}
                  </button>
                </div>
              </div>

              {showReport && report && (
                <div className="mt-6">
                  <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-700">
                        Calendar Days
                      </p>
                      <p className="mt-2 text-2xl font-bold text-slate-900">
                        {daysInBsMonth(
                          Number(reportYear),
                          Number(reportMonth)
                        )}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        Days in month
                      </p>
                    </div>

                    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                      <p className="text-xs font-semibold text-blue-900">
                        Classes Held
                      </p>
                      <p className="mt-2 text-2xl font-bold text-blue-900">
                        {report.total_sessions ?? 0}
                      </p>
                      <p className="mt-1 text-xs text-blue-800">
                        Recorded sessions
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-xs font-semibold text-emerald-900">
                        Low Attendance Limit
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={threshold}
                          onChange={(event) => {
                            const value = event.target.value;
                            setThreshold(
                              value === ""
                                ? 0
                                : Math.min(
                                    100,
                                    Math.max(0, Number(value))
                                  )
                            );
                          }}
                          className="w-20 rounded-lg border border-emerald-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900"
                        />
                        <span className="text-sm font-semibold text-emerald-900">
                          %
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-violet-200 bg-violet-50 p-4">
                      <p className="text-xs font-semibold text-violet-900">
                        Attendance Period
                      </p>
                      <p className="mt-2 text-lg font-bold text-violet-900">
                        {getBsMonthName(Number(reportMonth))}
                      </p>
                      <p className="mt-1 text-xs text-violet-800">
                        {reportYear} BS
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                      <thead className="bg-slate-800 text-white">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Student</th>
                          <th className="px-4 py-3 font-semibold">
                            Student ID
                          </th>
                          <th className="px-4 py-3 text-center font-semibold">
                            Present Days
                          </th>
                          <th className="px-4 py-3 text-center font-semibold">
                            Absent Days
                          </th>
                          <th className="px-4 py-3 text-center font-semibold">
                            Days Recorded
                          </th>
                          <th className="px-4 py-3 text-center font-semibold">
                            Attendance
                          </th>
                          <th className="px-4 py-3 text-center font-semibold">
                            Status
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200">
                        {(report.students || []).map((student, index) => {
                          const present = Number(student.present_days ?? 0);
                          const absent = Number(student.absent_days ?? 0);
                          const recorded = present + absent;
                          const percentage =
                            recorded > 0 ? (present / recorded) * 100 : 0;
                          const low =
                            recorded > 0 && percentage < threshold;

                          return (
                            <tr
                              key={student.student_record_id}
                              className={
                                index % 2 === 0
                                  ? "bg-white hover:bg-slate-50"
                                  : "bg-slate-50 hover:bg-slate-100"
                              }
                            >
                              <td className="px-4 py-3 font-semibold text-slate-900">
                                {student.full_name}
                              </td>
                              <td className="px-4 py-3 text-slate-700">
                                {student.institutional_id}
                              </td>
                              <td className="px-4 py-3 text-center font-semibold text-emerald-800">
                                {present}
                              </td>
                              <td className="px-4 py-3 text-center font-semibold text-rose-800">
                                {absent}
                              </td>
                              <td className="px-4 py-3 text-center font-medium text-slate-800">
                                {recorded}
                              </td>
                              <td className="px-4 py-3 text-center">
                                {recorded === 0 ? (
                                  <span className="text-slate-600">—</span>
                                ) : (
                                  <span
                                    className={`font-bold ${
                                      low
                                        ? "text-rose-800"
                                        : "text-emerald-800"
                                    }`}
                                  >
                                    {percentage.toFixed(2)}%
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-center">
                                {recorded === 0 ? (
                                  <span className="inline-flex rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-800">
                                    Not recorded
                                  </span>
                                ) : low ? (
                                  <span className="inline-flex rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-900">
                                    Low attendance
                                  </span>
                                ) : (
                                  <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                                    Good
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}

                        {(report.students || []).length === 0 && (
                          <tr>
                            <td
                              colSpan={7}
                              className="px-4 py-8 text-center text-slate-600"
                            >
                              No student attendance data found for this month.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <p className="mt-3 text-xs leading-5 text-slate-600">
                    Calendar days are the days in the Nepali month. Days
                    recorded are the total present plus absent records for
                    each student. Unrecorded dates are not automatically
                    counted as absences.
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}

export default TeacherAttendance;
