
import { useEffect, useMemo, useState } from "react";
import {
  adToBs,
  bsToAd,
  formatBsDate,
  getBsMonthName,
  daysInBsMonth,
} from "bikram-sambat-ts";

const API_URL =
  "http://localhost/spas-api/api/student/attendance.php";

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const WARNING_THRESHOLD = 75;

function dateToISO(date) {
  const value = date instanceof Date ? date : new Date(date);

  return [
    value.getFullYear(),
    String(value.getMonth() + 1).padStart(2, "0"),
    String(value.getDate()).padStart(2, "0"),
  ].join("-");
}

function getTodayBS() {
  const todayInNepal = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const [year, month, day] = todayInNepal.split("-").map(Number);

  return adToBs(new Date(year, month - 1, day, 12));
}

function convertBSToADISO(year, month, day) {
  return dateToISO(bsToAd({ year, month, day }));
}

function formatAttendanceDate(date) {
  if (!date) return "—";

  const [year, month, day] = date.split("-").map(Number);

  return formatBsDate(
    adToBs(new Date(year, month - 1, day, 12)),
    "D MMMM YYYY"
  );
}

function StatCard({ label, value, description, color = "slate" }) {
  const colors = {
    slate: "border-slate-200 bg-white text-slate-900",
    blue: "border-blue-200 bg-blue-50 text-blue-900",
    green: "border-emerald-200 bg-emerald-50 text-emerald-900",
    red: "border-rose-200 bg-rose-50 text-rose-900",
    amber: "border-amber-200 bg-amber-50 text-amber-900",
  };

  return (
    <div className={`rounded-xl border p-4 shadow-sm ${colors[color]}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs opacity-80">{description}</p>
    </div>
  );
}

function StudentAttendance() {
  const todayBS = useMemo(() => getTodayBS(), []);

  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");

  const [reportMonth, setReportMonth] = useState(todayBS.month);
  const [reportYear, setReportYear] = useState(todayBS.year);

  const [history, setHistory] = useState([]);
  const [loadingLevels, setLoadingLevels] = useState(true);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState("");

  const selectedLevelData = levels.find(
    (level) =>
      String(level.academic_level_id) === String(selectedLevel)
  );

  const selectedSubjectData = subjects.find(
    (subject) => String(subject.subject_id) === String(selectedSubject)
  );

  // Load every academic level preserved in the student's enrollment history.
  useEffect(() => {
    let cancelled = false;

    async function loadLevels() {
      setLoadingLevels(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}?action=levels`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load semesters.");
        }

        if (cancelled) return;

        const items = data.levels || [];
        setLevels(items);

        if (items.length > 0) {
          const currentLevel =
            items.find((level) => level.is_current) || items[0];

          setSelectedLevel(String(currentLevel.academic_level_id));
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoadingLevels(false);
      }
    }

    loadLevels();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load subjects and their overall attendance for the selected semester.
  useEffect(() => {
    if (!selectedLevel) {
      setSubjects([]);
      setSelectedSubject("");
      return;
    }

    let cancelled = false;

    async function loadSubjects() {
      setLoadingSubjects(true);
      setError("");
      setSubjects([]);
      setSelectedSubject("");
      setHistory([]);

      try {
        const params = new URLSearchParams({
          action: "summary",
          academic_level_id: selectedLevel,
        });

        const response = await fetch(`${API_URL}?${params}`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load subjects.");
        }

        if (!cancelled) {
          const items = data.subjects || [];
          setSubjects(items);

          if (items.length > 0) {
            setSelectedSubject(String(items[0].subject_id));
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
  }, [selectedLevel]);

  // Load attendance history for the selected subject and BS month.
  useEffect(() => {
    if (!selectedLevel || !selectedSubject) {
      setHistory([]);
      return;
    }

    let cancelled = false;

    async function loadHistory() {
      setLoadingHistory(true);
      setError("");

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
          action: "history",
          academic_level_id: selectedLevel,
          subject_id: selectedSubject,
          start_date: startDate,
          end_date: endDate,
        });

        const response = await fetch(`${API_URL}?${params}`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Could not load attendance history."
          );
        }

        if (!cancelled) setHistory(data.history || []);
      } catch (err) {
        if (!cancelled) {
          setHistory([]);
          setError(err.message);
        }
      } finally {
        if (!cancelled) setLoadingHistory(false);
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [selectedLevel, selectedSubject, reportMonth, reportYear]);

  const presentCount = Number(selectedSubjectData?.present_days ?? 0);
  const absentCount = Number(selectedSubjectData?.absent_days ?? 0);
  const markedCount = Number(selectedSubjectData?.marked_sessions ?? 0);
  const totalSessions = Number(selectedSubjectData?.total_sessions ?? 0);

  const attendancePercentage =
    selectedSubjectData?.attendance_percentage == null
      ? null
      : Number(selectedSubjectData.attendance_percentage);

  const recordedHistory = history.filter(
    (item) =>
      item.attendance_status === "present" ||
      item.attendance_status === "absent"
  );

  const monthPresent = recordedHistory.filter(
    (item) => item.attendance_status === "present"
  ).length;

  const monthAbsent = recordedHistory.filter(
    (item) => item.attendance_status === "absent"
  ).length;

  if (loadingLevels) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-slate-600">
        Loading your academic history...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          Student Portal
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          My Attendance
        </h1>
        <p className="mt-2 text-slate-600">
          View attendance for your current and previous semesters.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 bg-rose-50 p-4 text-sm font-medium text-rose-800"
        >
          {error}
        </div>
      )}

      {levels.length === 0 ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-semibold text-amber-900">
            No academic history found
          </h2>
          <p className="mt-2 text-sm text-amber-800">
            Your administrator needs to enroll you in a program and academic
            level before attendance can be displayed.
          </p>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">
            <div>
              <label
                htmlFor="attendanceLevel"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Select Semester / Academic Level
              </label>

              <select
                id="attendanceLevel"
                value={selectedLevel}
                onChange={(event) => setSelectedLevel(event.target.value)}
                className={fieldClass}
              >
                {levels.map((level) => (
                  <option
                    key={level.academic_level_id}
                    value={level.academic_level_id}
                  >
                    {level.program_name} — {level.level_name}
                    {level.is_current ? " (Current)" : " (Previous)"}
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-slate-500">
                Previous semesters are available when their enrollment
                records have been preserved.
              </p>
            </div>

            <div>
              <label
                htmlFor="attendanceSubject"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Select Subject
              </label>

              <select
                id="attendanceSubject"
                value={selectedSubject}
                onChange={(event) => setSelectedSubject(event.target.value)}
                className={fieldClass}
                disabled={loadingSubjects || subjects.length === 0}
              >
                {subjects.length === 0 && (
                  <option value="">No subjects available</option>
                )}

                {subjects.map((subject) => (
                  <option
                    key={subject.subject_id}
                    value={subject.subject_id}
                  >
                    {subject.subject_code} — {subject.subject_name}
                  </option>
                ))}
              </select>

              {selectedLevelData && (
                <p className="mt-2 text-sm text-slate-600">
                  Viewing: {selectedLevelData.program_name} ·{" "}
                  {selectedLevelData.level_name}
                </p>
              )}
            </div>
          </section>

          {loadingSubjects ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-slate-600">
              Loading semester attendance...
            </div>
          ) : subjects.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
              No subjects were found for this academic level.
            </div>
          ) : (
            <>
              <section>
                <h2 className="mb-3 text-lg font-bold text-slate-900">
                  Overall Subject Attendance
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="Present"
                    value={presentCount}
                    description="Recorded present sessions"
                    color="green"
                  />
                  <StatCard
                    label="Absent"
                    value={absentCount}
                    description="Recorded absent sessions"
                    color="red"
                  />
                  <StatCard
                    label="Classes Recorded"
                    value={markedCount}
                    description={`Out of ${totalSessions} class sessions`}
                    color="blue"
                  />
                  <StatCard
                    label="Attendance"
                    value={
                      attendancePercentage === null
                        ? "—"
                        : `${attendancePercentage.toFixed(2)}%`
                    }
                    description={
                      attendancePercentage === null
                        ? "No attendance data yet"
                        : attendancePercentage < WARNING_THRESHOLD
                          ? "Below the example 75% threshold"
                          : "At or above the example 75% threshold"
                    }
                    color={
                      attendancePercentage === null
                        ? "slate"
                        : attendancePercentage < WARNING_THRESHOLD
                          ? "amber"
                          : "green"
                    }
                  />
                </div>
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">
                  Attendance Progress
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Calculated using recorded attendance for this subject and
                  semester.
                </p>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all ${
                      attendancePercentage !== null &&
                      attendancePercentage < WARNING_THRESHOLD
                        ? "bg-amber-500"
                        : "bg-emerald-600"
                    }`}
                    style={{
                      width: `${Math.min(
                        100,
                        Math.max(0, attendancePercentage ?? 0)
                      )}%`,
                    }}
                  />
                </div>

                <div className="mt-2 flex justify-between text-xs text-slate-600">
                  <span>0%</span>
                  <span>Example threshold: {WARNING_THRESHOLD}%</span>
                  <span>100%</span>
                </div>

                {attendancePercentage !== null &&
                  attendancePercentage < WARNING_THRESHOLD && (
                    <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                      Your attendance is below the example threshold.
                      Contact your teacher if any record appears incorrect.
                    </p>
                  )}
              </section>

              <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">
                  Monthly Attendance History
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Choose a Nepali month to view recorded class sessions.
                </p>

                <div className="mb-5 mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="attendanceMonth"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Nepali Month
                    </label>
                    <select
                      id="attendanceMonth"
                      value={reportMonth}
                      onChange={(event) =>
                        setReportMonth(Number(event.target.value))
                      }
                      className={fieldClass}
                    >
                      {Array.from({ length: 12 }, (_, index) => index + 1).map(
                        (month) => (
                          <option key={month} value={month}>
                            {getBsMonthName(month)}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="attendanceYear"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      BS Year
                    </label>
                    <select
                      id="attendanceYear"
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
                </div>

                <div className="mb-5 grid grid-cols-2 gap-3">
                  <StatCard
                    label="Present This Month"
                    value={monthPresent}
                    description="Recorded present sessions"
                    color="green"
                  />
                  <StatCard
                    label="Absent This Month"
                    value={monthAbsent}
                    description="Recorded absent sessions"
                    color="red"
                  />
                </div>

                {loadingHistory ? (
                  <p className="py-8 text-center text-slate-600">
                    Loading attendance history...
                  </p>
                ) : history.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center">
                    <p className="font-semibold text-slate-800">
                      No class sessions found
                    </p>
                    <p className="mt-2 text-sm text-slate-600">
                      No sessions are recorded for this subject during the
                      selected month.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-slate-800 text-white">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Date (BS)</th>
                          <th className="px-4 py-3 font-semibold">Session</th>
                          <th className="px-4 py-3 font-semibold">
                            Attendance
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {history.map((item, index) => (
                          <tr
                            key={item.session_id}
                            className={
                              index % 2 === 0 ? "bg-white" : "bg-slate-50"
                            }
                          >
                            <td className="px-4 py-3 font-medium text-slate-900">
                              {formatAttendanceDate(item.attendance_date)}
                            </td>
                            <td className="px-4 py-3 text-slate-700">
                              {item.session_number}
                            </td>
                            <td className="px-4 py-3">
                              {item.attendance_status === "present" ? (
                                <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-900">
                                  Present
                                </span>
                              ) : item.attendance_status === "absent" ? (
                                <span className="inline-flex rounded-full bg-rose-100 px-3 py-1 font-semibold text-rose-900">
                                  Absent
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 font-semibold text-amber-900">
                                  Not recorded
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <p className="mt-3 text-xs leading-5 text-slate-600">
                  “Not recorded” means a class session exists but no
                  attendance entry was found. It is not automatically
                  counted as absent. Attendance percentages use recorded
                  present and absent sessions.
                </p>
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default StudentAttendance;
