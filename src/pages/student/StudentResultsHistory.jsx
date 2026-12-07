
import { useEffect, useState } from "react";

const API_URL = "http://localhost/spas-api/api/student/results.php";

function StudentResultsHistory() {
  const [results, setResults] = useState([]);
  const [student, setStudent] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState("All");
  const [selectedAssessment, setSelectedAssessment] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load results history."
          );
        }

        setStudent(data.student);
        setResults(data.results || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-slate-400">
        Loading results history...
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

  const isRecorded = (result) =>
    Number(result.is_recorded) === 1;

  // Get all academic levels returned by the API.
  const levels = [
    ...new Map(
      results.map((result) => [
        String(result.academic_level_id),
        {
          id: String(result.academic_level_id),
          name: result.level_name,
          number: Number(result.level_number),
        },
      ])
    ).values(),
  ].sort((a, b) => a.number - b.number);

  const assessmentNames = [
    ...new Set(
      results
        .map((result) => result.assessment_name)
        .filter(Boolean)
    ),
  ];

  const filteredResults = results.filter((result) => {
    const matchesLevel =
      selectedLevel === "All" ||
      String(result.academic_level_id) === selectedLevel;

    const matchesAssessment =
      selectedAssessment === "All" ||
      result.assessment_name === selectedAssessment;

    return matchesLevel && matchesAssessment;
  });

  const recordedResults = filteredResults.filter(isRecorded);

  const totalObtained = recordedResults.reduce(
    (sum, result) => sum + Number(result.obtained_marks || 0),
    0
  );

  const totalFullMarks = recordedResults.reduce(
    (sum, result) => sum + Number(result.full_marks || 0),
    0
  );

  const percentage =
    totalFullMarks > 0
      ? ((totalObtained / totalFullMarks) * 100).toFixed(2)
      : "—";

  // Group rows by academic level and assessment.
  const groups = {};

  filteredResults.forEach((result) => {
    const key = `${result.academic_level_id}-${result.assessment_name}`;

    if (!groups[key]) {
      groups[key] = {
        levelName: result.level_name,
        assessmentName: result.assessment_name,
        items: [],
      };
    }

    groups[key].items.push(result);
  });

  return (
    <div className="space-y-8 text-slate-100">
      <section>
        <p className="text-sm font-semibold tracking-widest text-cyan-400">
          ACADEMIC RECORD
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Results History
        </h1>

        <p className="mt-2 text-slate-400">
          Welcome, {student?.full_name || "Student"}. View your
          results from previous semesters or academic years.
        </p>
      </section>

      {/* Filters */}
      <section className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="history-level"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Select Semester / Year
          </label>

          <select
            id="history-level"
            value={selectedLevel}
            onChange={(event) => setSelectedLevel(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500"
          >
            <option value="All">All Academic Levels</option>

            {levels.map((level) => (
              <option key={level.id} value={level.id}>
                {level.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="history-assessment"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Select Assessment
          </label>

          <select
            id="history-assessment"
            value={selectedAssessment}
            onChange={(event) =>
              setSelectedAssessment(event.target.value)
            }
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-500"
          >
            <option value="All">All Assessments</option>

            {assessmentNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Academic Levels
          </p>
          <p className="mt-3 text-3xl font-bold">
            {levels.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Recorded Assessments
          </p>
          <p className="mt-3 text-3xl font-bold text-cyan-400">
            {recordedResults.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">
            Recorded Marks Percentage
          </p>
          <p className="mt-3 text-3xl font-bold text-emerald-400">
            {percentage}{percentage === "—" ? "" : "%"}
          </p>
        </div>
      </section>

      {/* History tables */}
      {filteredResults.length === 0 ? (
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
          <div className="text-4xl">📚</div>

          <h2 className="mt-4 text-lg font-semibold">
            No results history available
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            No results were found for the selected academic level
            or assessment.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          {Object.entries(groups).map(([key, group]) => {
            const recorded = group.items.filter(isRecorded);

            const obtained = recorded.reduce(
              (sum, item) =>
                sum + Number(item.obtained_marks || 0),
              0
            );

            const full = recorded.reduce(
              (sum, item) =>
                sum + Number(item.full_marks || 0),
              0
            );

            const groupPercentage =
              full > 0
                ? ((obtained / full) * 100).toFixed(2)
                : "—";

            return (
              <section
                key={key}
                className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900"
              >
                <div className="flex flex-col gap-3 border-b border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
                      {group.levelName}
                    </p>

                    <h2 className="mt-1 text-xl font-bold">
                      {group.assessmentName}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                      {recorded.length} of {group.items.length} subjects recorded
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-800/70 px-4 py-3">
                    <p className="text-xs text-slate-400">
                      Recorded Assessment Percentage
                    </p>

                    <p className="mt-1 text-2xl font-bold text-emerald-400">
                      {groupPercentage}
                      {groupPercentage === "—" ? "" : "%"}
                    </p>

                    <p className="text-xs text-slate-400">
                      {obtained.toFixed(2)} / {full.toFixed(2)} marks
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] text-left text-sm">
                    <thead className="bg-slate-800/60 text-slate-400">
                      <tr>
                        <th className="px-5 py-4">S.N.</th>
                        <th className="px-5 py-4">Subject</th>
                        <th className="px-5 py-4">Obtained</th>
                        <th className="px-5 py-4">Full Marks</th>
                        <th className="px-5 py-4">Percentage</th>
                        <th className="px-5 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                      {group.items.map((result, index) => {
                        const hasMarks = isRecorded(result);
                        const mark = Number(result.obtained_marks);
                        const max = Number(result.full_marks);

                        const markPercentage =
                          hasMarks && max > 0
                            ? ((mark / max) * 100).toFixed(2)
                            : "—";

                        return (
                          <tr
                            key={`${result.subject_id}-${result.academic_level_id}-${group.assessmentName}`}
                            className="hover:bg-slate-800/40"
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

                            <td className="px-5 py-4 font-semibold">
                              {hasMarks ? mark.toFixed(2) : "—"}
                            </td>

                            <td className="px-5 py-4 text-slate-300">
                              {result.full_marks == null
                                ? "—"
                                : max.toFixed(2)}
                            </td>

                            <td className="px-5 py-4">
                              {hasMarks ? `${markPercentage}%` : "—"}
                            </td>

                            <td className="px-5 py-4">
                              {hasMarks ? (
                                <span className="rounded-lg bg-emerald-500/10 px-3 py-1 text-emerald-300">
                                  Recorded
                                </span>
                              ) : (
                                <span className="text-slate-500">
                                  Pending
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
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

export default StudentResultsHistory;
