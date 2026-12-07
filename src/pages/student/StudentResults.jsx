
import { useEffect, useState } from "react";

const API_URL = "http://localhost/spas-api/api/student/results.php";

function StudentResults() {
  const [results, setResults] = useState([]);
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedAssessment, setSelectedAssessment] = useState("All");

  useEffect(() => {
    async function loadResults() {
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load results.");
        }

        setStudent(data.student || null);
        setResults(data.results || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadResults();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-slate-400">
        Loading your results...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
        {error}
        <button
          onClick={() => window.location.reload()}
          className="ml-3 underline"
        >
          Try again
        </button>
      </div>
    );
  }

  const isRecorded = (result) => Number(result.is_recorded) === 1;

  const recordedResults = results.filter(isRecorded);

  const assessmentNames = [
    ...new Set(
      results
        .map((result) => result.assessment_name)
        .filter(Boolean)
    ),
  ];

  const assessmentGroups = results.reduce((groups, result) => {
    const name = result.assessment_name || "Other Assessment";

    if (!groups[name]) {
      groups[name] = [];
    }

    groups[name].push(result);
    return groups;
  }, {});

  const displayedAssessments =
    selectedAssessment === "All"
      ? assessmentNames
      : assessmentNames.filter((name) => name === selectedAssessment);

  const totalObtained = recordedResults.reduce(
    (sum, result) => sum + Number(result.obtained_marks || 0),
    0
  );

  const totalFullMarks = recordedResults.reduce(
    (sum, result) => sum + Number(result.full_marks || 0),
    0
  );

  const overallPercentage =
    totalFullMarks > 0
      ? ((totalObtained / totalFullMarks) * 100).toFixed(2)
      : "—";

  function getTotals(items) {
    const recorded = items.filter(isRecorded);

    const obtained = recorded.reduce(
      (sum, item) => sum + Number(item.obtained_marks || 0),
      0
    );

    const full = recorded.reduce(
      (sum, item) => sum + Number(item.full_marks || 0),
      0
    );

    return {
      obtained,
      full,
      count: recorded.length,
      percentage:
        full > 0 ? ((obtained / full) * 100).toFixed(2) : "—",
    };
  }

  function formatYear(year) {
    return year == null || year === "" ? "Not specified" : year;
  }

  return (
    <div className="space-y-8 text-slate-100">
      {/* Page heading */}
      <section>
        <p className="text-sm font-semibold tracking-widest text-cyan-400">
          ACADEMIC RECORD
        </p>

        <h1 className="mt-2 text-3xl font-bold">My Results</h1>

        <p className="mt-2 text-slate-400">
          Welcome, {student?.full_name || "Student"}. View your
          subject-wise marks and academic performance.
        </p>
      </section>

      {/* Student academic information */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold">My Academic Information</h2>
          <p className="mt-1 text-sm text-slate-400">
            Your current program and enrollment details.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Program</p>
            <p className="mt-2 text-lg font-semibold">
              {student?.program_name || "Not assigned"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Batch</p>
            <p className="mt-2 text-lg font-semibold">
              {student?.batch_name || "Not assigned"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Admission year: {formatYear(student?.admission_year)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Current Semester / Year</p>
            <p className="mt-2 text-lg font-semibold">
              {student?.level_name || "Not assigned"}
            </p>
            {student?.level_number != null && (
              <p className="mt-1 text-xs text-slate-500">
                Level {student.level_number}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <p className="text-sm text-slate-400">Expected Graduation</p>
            <p className="mt-2 text-lg font-semibold">
              {formatYear(student?.expected_graduation_year)}
            </p>
          </div>
        </div>
      </section>

      {/* Result summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Recorded Assessments</p>
          <p className="mt-3 text-3xl font-bold">
            {recordedResults.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Subject assessments with saved marks
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Marks</p>
          <p className="mt-3 text-3xl font-bold text-cyan-400">
            {totalObtained.toFixed(2)}
            <span className="ml-2 text-base text-slate-500">
              / {totalFullMarks.toFixed(2)}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Recorded assessments only
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Overall Percentage</p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            {overallPercentage}
            {overallPercentage === "—" ? "" : "%"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Based on recorded marks only
          </p>
        </div>
      </section>

      {/* Assessment filter */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <label
          htmlFor="assessment-filter"
          className="mb-3 block text-sm font-medium text-slate-300"
        >
          View assessment results
        </label>

        <select
          id="assessment-filter"
          value={selectedAssessment}
          onChange={(event) => setSelectedAssessment(event.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-cyan-500 sm:max-w-sm"
        >
          <option value="All">All Assessments</option>

          {assessmentNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </section>

      {/* Results */}
      {results.length === 0 ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
          <div className="text-4xl">📚</div>
          <h2 className="mt-4 text-lg font-semibold">
            No results available
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Your subject assessments will appear here when they are
            available for your enrollment.
          </p>
        </section>
      ) : displayedAssessments.length === 0 ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <h2 className="text-lg font-semibold">No matching assessment</h2>
          <p className="mt-2 text-sm text-slate-400">
            No results were found for the selected assessment.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          {displayedAssessments.map((assessmentName) => {
            const items = assessmentGroups[assessmentName];
            const totals = getTotals(items);

            return (
              <section
                key={assessmentName}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
              >
                <div className="flex flex-col gap-3 border-b border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                      Assessment Results
                    </p>

                    <h2 className="mt-1 text-xl font-bold">
                      {assessmentName}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                      {totals.count} of {items.length} subjects recorded
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-800/70 px-4 py-3">
                    <p className="text-xs text-slate-400">
                      Assessment Percentage
                    </p>
                    <p className="mt-1 text-2xl font-bold text-emerald-400">
                      {totals.percentage}
                      {totals.percentage === "—" ? "" : "%"}
                    </p>
                    <p className="text-xs text-slate-400">
                      {totals.obtained.toFixed(2)} /{" "}
                      {totals.full.toFixed(2)} recorded marks
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-slate-800/60 text-slate-400">
                      <tr>
                        <th className="px-5 py-4">S.N.</th>
                        <th className="px-5 py-4">Subject</th>
                        <th className="px-5 py-4">Academic Level</th>
                        <th className="px-5 py-4">Obtained</th>
                        <th className="px-5 py-4">Full Marks</th>
                        <th className="px-5 py-4">Percentage</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {items.map((result, index) => {
                        const recorded = isRecorded(result);
                        const obtained = Number(result.obtained_marks);
                        const full = Number(result.full_marks);

                        const percentage =
                          recorded && full > 0
                            ? ((obtained / full) * 100).toFixed(2)
                            : "—";

                        return (
                          <tr
                            key={`${result.subject_id}-${result.academic_level_id}-${assessmentName}`}
                            className="transition hover:bg-slate-800/40"
                          >
                            <td className="px-5 py-4 text-slate-400">
                              {index + 1}
                            </td>

                            <td className="px-5 py-4">
                              <p className="font-medium">
                                {result.subject_name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {result.subject_code}
                              </p>
                            </td>

                            <td className="px-5 py-4 text-slate-300">
                              {result.level_name}
                            </td>

                            <td className="px-5 py-4 font-semibold">
                              {recorded ? obtained.toFixed(2) : "—"}
                            </td>

                            <td className="px-5 py-4 text-slate-300">
                              {result.full_marks == null
                                ? "—"
                                : full.toFixed(2)}
                            </td>

                            <td className="px-5 py-4">
                              {recorded ? (
                                <span className="rounded-lg bg-cyan-500/10 px-3 py-1 text-cyan-300">
                                  {percentage}%
                                </span>
                              ) : (
                                <span className="text-slate-500">
                                  Not recorded
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>

                    <tfoot className="border-t border-slate-700 bg-slate-800/40">
                      <tr>
                        <td colSpan={3} className="px-5 py-4 font-semibold">
                          Recorded Total
                        </td>
                        <td className="px-5 py-4 font-bold text-cyan-300">
                          {totals.obtained.toFixed(2)}
                        </td>
                        <td className="px-5 py-4 font-semibold">
                          {totals.full.toFixed(2)}
                        </td>
                        <td className="px-5 py-4 font-bold text-emerald-400">
                          {totals.percentage}
                          {totals.percentage === "—" ? "" : "%"}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default StudentResults;
