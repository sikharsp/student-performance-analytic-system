import { useEffect, useMemo, useState } from "react";

const API_URL =
  "http://localhost/spas-api/api/student/performance-analytics.php";

function StudentPerformanceAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAnalytics() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load performance analytics."
          );
        }

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        console.error("Failed to load performance analytics:", err);

        if (!cancelled) {
          setError(
            err.message || "Unable to load your performance analytics."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAnalytics();

    return () => {
      cancelled = true;
    };
  }, []);

  const overall = data?.academic_performance?.overall;
  const subjects = data?.academic_performance?.subjects || [];
  const strongSubjects = data?.academic_performance?.strong_subjects || [];
  const weakSubjects = data?.academic_performance?.weak_subjects || [];

  const attendance = data?.attendance;
  const assignments = data?.assignments;
  const trend = data?.performance_trend;
  const prediction = data?.prediction;
  const risk = data?.risk_analysis;

  const subjectStatus = (percentage) => {
    if (percentage >= 75) {
      return {
        label: "Strong",
        className:
          "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      };
    }

    if (percentage < 40) {
      return {
        label: "Needs Attention",
        className: "bg-red-500/10 text-red-400 border-red-500/20",
      };
    }

    return {
      label: "Good",
      className: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    };
  };

  const riskStyle = useMemo(() => {
    switch (risk?.level) {
      case "high":
        return {
          label: "High Risk",
          className: "border-red-500/30 bg-red-500/10 text-red-400",
        };

      case "medium":
        return {
          label: "Medium Risk",
          className:
            "border-amber-500/30 bg-amber-500/10 text-amber-400",
        };

      case "low":
        return {
          label: "Low Risk",
          className:
            "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
        };

      default:
        return {
          label: "Insufficient Data",
          className:
            "border-slate-700 bg-slate-800 text-slate-300",
        };
    }
  }, [risk?.level]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-cyan-400" />
          <p className="mt-4 text-sm text-slate-400">
            Analyzing your academic performance...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-red-500/20 bg-red-500/10 p-6">
        <h2 className="text-lg font-semibold text-red-400">
          Unable to load analytics
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-300">
          {error}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <p className="text-sm font-semibold tracking-wider text-violet-400">
          PERFORMANCE ANALYTICS
        </p>

        <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">
          Academic Performance
        </h1>

        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 md:text-base">
          Understand your academic progress through marks, attendance,
          assignments, performance trends, and risk analysis.
        </p>
      </section>

      {/* Student Information */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-slate-400">Student</p>

            <h2 className="mt-1 text-2xl font-bold text-white">
              {data.student?.full_name || "Student"}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Institutional ID:{" "}
              <span className="text-slate-200">
                {data.student?.institutional_id || "—"}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-800 px-5 py-4">
              <p className="text-xs text-slate-400">Program</p>
              <p className="mt-1 font-semibold text-white">
                {data.current_enrollment?.program_name || "—"}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800 px-5 py-4">
              <p className="text-xs text-slate-400">Current Level</p>
              <p className="mt-1 font-semibold text-white">
                {data.current_enrollment?.level_name || "—"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-cyan-500/20 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">Overall Percentage</p>
          <p className="mt-3 text-3xl font-bold text-cyan-400">
            {overall?.percentage != null
              ? `${Number(overall.percentage).toFixed(2)}%`
              : "—"}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Based on available marks
          </p>
        </div>

        <div className="rounded-2xl border border-violet-500/20 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">GPA</p>
          <p className="mt-3 text-3xl font-bold text-violet-400">
            {overall?.gpa != null
              ? Number(overall.gpa).toFixed(2)
              : "—"}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Weighted by credit hours
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-500/20 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">Current Grade</p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            {overall?.grade || "—"}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Overall academic grade
          </p>
        </div>

        <div className="rounded-2xl border border-amber-500/20 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">Subjects</p>
          <p className="mt-3 text-3xl font-bold text-amber-400">
            {data.academic_performance?.subject_count ?? 0}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            With available results
          </p>
        </div>
      </section>

      {/* Subject Performance */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Subject Performance
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Your performance across subjects with available marks.
          </p>
        </div>

        <div className="mt-6 space-y-4">
          {subjects.length === 0 ? (
            <div className="rounded-xl bg-slate-800 p-5 text-sm text-slate-400">
              No subject marks are available yet.
            </div>
          ) : (
            subjects.map((subject) => {
              const status = subjectStatus(
                Number(subject.percentage || 0)
              );

              return (
                <div
                  key={`${subject.subject_id}-${subject.academic_level_id}`}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-5"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-xs font-medium text-cyan-400">
                        {subject.subject_code}
                      </p>

                      <h3 className="mt-1 font-semibold text-white">
                        {subject.subject_name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {subject.level_name}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold text-white">
                          {Number(subject.total_obtained_marks).toFixed(2)} /{" "}
                          {Number(subject.total_full_marks).toFixed(2)}
                        </p>

                        <p className="text-sm text-slate-400">
                          {Number(subject.percentage).toFixed(2)}%
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-bold text-white">
                          {subject.grade}
                        </p>

                        <span
                          className={`mt-1 inline-block rounded-full border px-3 py-1 text-xs ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-cyan-500"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(subject.percentage || 0))
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Strengths */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/20 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            Strong Subjects
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Subjects where your performance is currently strong.
          </p>

          <div className="mt-5 space-y-3">
            {strongSubjects.length === 0 ? (
              <p className="rounded-xl bg-slate-800 p-4 text-sm text-slate-400">
                No strong subjects identified yet.
              </p>
            ) : (
              strongSubjects.map((subject) => (
                <div
                  key={subject.subject_id}
                  className="flex items-center justify-between rounded-xl bg-emerald-500/5 p-4"
                >
                  <div>
                    <p className="font-medium text-white">
                      {subject.subject_code}
                    </p>
                    <p className="text-sm text-slate-400">
                      {subject.subject_name}
                    </p>
                  </div>

                  <span className="font-semibold text-emerald-400">
                    {Number(subject.percentage).toFixed(2)}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-red-500/20 bg-slate-900 p-6">
          <h2 className="text-lg font-semibold text-white">
            Subjects Needing Attention
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Subjects where additional practice may be useful.
          </p>

          <div className="mt-5 space-y-3">
            {weakSubjects.length === 0 ? (
              <p className="rounded-xl bg-slate-800 p-4 text-sm text-slate-400">
                No weak subjects identified.
              </p>
            ) : (
              weakSubjects.map((subject) => (
                <div
                  key={subject.subject_id}
                  className="flex items-center justify-between rounded-xl bg-red-500/5 p-4"
                >
                  <div>
                    <p className="font-medium text-white">
                      {subject.subject_code}
                    </p>
                    <p className="text-sm text-slate-400">
                      {subject.subject_name}
                    </p>
                  </div>

                  <span className="font-semibold text-red-400">
                    {Number(subject.percentage).toFixed(2)}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Attendance */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              Attendance Analytics
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Attendance information from recorded class sessions.
            </p>
          </div>

          <div className="rounded-xl bg-slate-800 px-5 py-4">
            <p className="text-xs text-slate-400">Overall Attendance</p>
            <p className="mt-1 text-xl font-bold text-cyan-400">
              {attendance?.overall_percentage != null
                ? `${Number(attendance.overall_percentage).toFixed(2)}%`
                : "No data"}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Marked Sessions</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {attendance?.total_marked_sessions ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Present</p>
            <p className="mt-2 text-2xl font-bold text-emerald-400">
              {attendance?.total_present ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Absent</p>
            <p className="mt-2 text-2xl font-bold text-red-400">
              {attendance?.total_absent ?? 0}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {(attendance?.subjects || []).map((subject) => (
            <div
              key={subject.subject_id}
              className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium text-white">
                  {subject.subject_code} — {subject.subject_name}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {subject.level_name}
                </p>
              </div>

              <div className="text-left md:text-right">
                <p className="font-semibold text-white">
                  {subject.attendance_percentage != null
                    ? `${Number(subject.attendance_percentage).toFixed(2)}%`
                    : "No data"}
                </p>

                <p className="text-xs text-slate-500">
                  {subject.marked_sessions} marked sessions
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Assignments */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
        <div>
          <h2 className="text-xl font-semibold text-white">
            Assignment Analytics
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Overview of your assignment submission activity.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Total</p>
            <p className="mt-2 text-2xl font-bold text-white">
              {assignments?.total_assignments ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Submitted</p>
            <p className="mt-2 text-2xl font-bold text-cyan-400">
              {assignments?.submitted_assignments ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Pending</p>
            <p className="mt-2 text-2xl font-bold text-amber-400">
              {assignments?.pending_assignments ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Submission Rate</p>
            <p className="mt-2 text-2xl font-bold text-emerald-400">
              {assignments?.submission_rate != null
                ? `${Number(assignments.submission_rate).toFixed(2)}%`
                : "No data"}
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {(assignments?.assignments || []).map((assignment) => (
            <div
              key={assignment.assignment_id}
              className="rounded-xl border border-slate-800 bg-slate-950 p-5"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs text-cyan-400">
                    {assignment.subject_code}
                  </p>

                  <h3 className="mt-1 font-semibold text-white">
                    {assignment.title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Due: {assignment.due_date || "Not specified"}
                  </p>
                </div>

                <div className="text-left md:text-right">
                  <p className="font-medium text-amber-400">
                    {assignment.submission_status || "Pending"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Total marks:{" "}
                    {Number(assignment.total_marks || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trend and Prediction */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
          <h2 className="text-xl font-semibold text-white">
            Performance Trend
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Academic performance across available academic levels.
          </p>

          <div className="mt-6 space-y-3">
            {(trend?.levels || []).map((level) => (
              <div
                key={level.academic_level_id}
                className="flex items-center justify-between rounded-xl bg-slate-950 p-4"
              >
                <div>
                  <p className="font-medium text-white">
                    {level.level_name}
                  </p>
                </div>

                <p className="font-semibold text-cyan-400">
                  {Number(level.percentage).toFixed(2)}%
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl bg-slate-800 p-5">
            <p className="text-sm text-slate-400">Current Trend</p>
            <p className="mt-2 text-lg font-semibold capitalize text-white">
              {trend?.trend?.replace("_", " ") || "Insufficient data"}
            </p>

            {trend?.slope != null && (
              <p className="mt-1 text-xs text-slate-500">
                Trend slope: {Number(trend.slope).toFixed(2)}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-violet-500/20 bg-slate-900 p-6 md:p-8">
          <h2 className="text-xl font-semibold text-white">
            Score Prediction
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Estimated future performance based on historical academic data.
          </p>

          <div className="mt-8 rounded-2xl bg-violet-500/10 p-6 text-center">
            {prediction?.available &&
            prediction?.predicted_next_level_percentage != null ? (
              <>
                <p className="text-sm text-slate-400">
                  Predicted Next Level
                </p>

                <p className="mt-3 text-5xl font-bold text-violet-400">
                  {Number(
                    prediction.predicted_next_level_percentage
                  ).toFixed(2)}
                  %
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-semibold text-slate-200">
                  Prediction unavailable
                </p>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  More historical academic performance data is required
                  before a reliable prediction can be generated.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Risk Analysis */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 md:p-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">
              At-Risk Analysis
            </h2>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">
              This analysis considers available academic factors such as
              marks, attendance, assignments, and performance trends.
            </p>
          </div>

          <div
            className={`rounded-xl border px-5 py-3 text-center ${riskStyle.className}`}
          >
            <p className="text-xs uppercase tracking-wider opacity-80">
              Current Status
            </p>

            <p className="mt-1 text-lg font-bold">
              {riskStyle.label}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Risk Score</p>

            <p className="mt-2 text-3xl font-bold text-white">
              {risk?.score ?? 0}
              <span className="text-base font-normal text-slate-500">
                {" "}
                / {risk?.maximum_score ?? 0}
              </span>
            </p>
          </div>

          <div className="rounded-xl bg-slate-950 p-5">
            <p className="text-sm text-slate-400">Risk Percentage</p>

            <p className="mt-2 text-3xl font-bold text-white">
              {risk?.risk_percentage != null
                ? `${Number(risk.risk_percentage).toFixed(2)}%`
                : "—"}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-slate-950 p-5">
          <p className="font-medium text-white">
            {risk?.message || "No risk analysis available."}
          </p>

          <div className="mt-5 space-y-3">
            {(risk?.factors || []).map((factor, index) => (
              <div
                key={`${factor.factor}-${index}`}
                className="flex flex-col gap-2 rounded-xl border border-slate-800 bg-slate-900 p-4 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="font-medium text-white">
                    {factor.factor}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {factor.message}
                  </p>
                </div>

                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs capitalize text-slate-300">
                  {factor.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer note */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <p className="text-xs leading-5 text-slate-500">
          Analytics are calculated from the academic records currently
          available in SPAS. Missing attendance, assignment, or historical
          performance data is not treated as poor performance.
        </p>
      </section>
    </div>
  );
}

export default StudentPerformanceAnalytics;