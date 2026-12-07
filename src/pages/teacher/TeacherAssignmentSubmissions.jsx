
import { useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost/spas-api/api";

function TeacherAssignmentSubmissions() {
  const [assignments, setAssignments] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [students, setStudents] = useState([]);
  const [assignment, setAssignment] = useState(null);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Build the batch list from assignments returned by the API.
  const batches = useMemo(() => {
    const unique = new Map();

    assignments.forEach((item) => {
      if (item.batch_id && item.batch_name) {
        unique.set(String(item.batch_id), {
          id: String(item.batch_id),
          name: item.batch_name,
          admission_year: item.admission_year,
          program_name: item.program_name,
        });
      }
    });

    return Array.from(unique.values()).sort((a, b) =>
      String(b.admission_year || "").localeCompare(
        String(a.admission_year || "")
      )
    );
  }, [assignments]);

  // Show only assignments belonging to the selected batch.
  const batchAssignments = useMemo(
    () =>
      assignments.filter(
        (item) => String(item.batch_id) === String(selectedBatchId)
      ),
    [assignments, selectedBatchId]
  );

  async function loadStudents(assignmentId) {
    if (!assignmentId) {
      setStudents([]);
      setAssignment(null);
      setDrafts({});
      return;
    }

    const response = await fetch(
      `${API_URL}/teacher/assignment-submissions.php?assignment_id=${encodeURIComponent(
        assignmentId
      )}`,
      { credentials: "include" }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Unable to load students.");
    }

    setAssignment(data.assignment);
    setStudents(data.students || []);

    const nextDrafts = {};

    (data.students || []).forEach((student) => {
      nextDrafts[student.student_record_id] = {
        marks_obtained: student.marks_obtained ?? "",
        feedback: student.feedback ?? "",
      };
    });

    setDrafts(nextDrafts);
  }

  async function loadAssignments() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/teacher/assignments.php`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load assignments.");
      }

      const physicalAssignments = (data.assignments || []).filter(
        (item) =>
          item.submission_method === "physical" &&
          item.batch_id &&
          item.batch_name
      );

      setAssignments(physicalAssignments);

      if (physicalAssignments.length === 0) {
        setSelectedBatchId("");
        setSelectedId("");
        setStudents([]);
        setAssignment(null);
        return;
      }

      // Keep the current batch if it still has assignments.
      const currentBatchExists = physicalAssignments.some(
        (item) => String(item.batch_id) === String(selectedBatchId)
      );

      const nextBatchId = currentBatchExists
        ? String(selectedBatchId)
        : String(physicalAssignments[0].batch_id);

      const assignmentsForBatch = physicalAssignments.filter(
        (item) => String(item.batch_id) === nextBatchId
      );

      const currentAssignmentExists = assignmentsForBatch.some(
        (item) => String(item.id) === String(selectedId)
      );

      const nextAssignmentId = currentAssignmentExists
        ? String(selectedId)
        : String(assignmentsForBatch[0].id);

      setSelectedBatchId(nextBatchId);
      setSelectedId(nextAssignmentId);

      await loadStudents(nextAssignmentId);
    } catch (err) {
      setError(err.message || "Unable to load assignments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAssignments();
    // Initial page load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleBatchChange(event) {
    const batchId = event.target.value;

    setSelectedBatchId(batchId);
    setSelectedId("");
    setStudents([]);
    setAssignment(null);
    setDrafts({});
    setError("");
    setMessage("");

    if (!batchId) return;

    const filtered = assignments.filter(
      (item) => String(item.batch_id) === String(batchId)
    );

    if (filtered.length === 0) return;

    const firstAssignmentId = String(filtered[0].id);
    setSelectedId(firstAssignmentId);

    try {
      await loadStudents(firstAssignmentId);
    } catch (err) {
      setError(err.message || "Unable to load students.");
    }
  }

  async function handleAssignmentChange(event) {
    const id = event.target.value;

    setSelectedId(id);
    setStudents([]);
    setAssignment(null);
    setDrafts({});
    setError("");
    setMessage("");

    if (!id) return;

    try {
      await loadStudents(id);
    } catch (err) {
      setError(err.message || "Unable to load students.");
    }
  }

  function updateDraft(studentId, field, value) {
    setDrafts((previous) => ({
      ...previous,
      [studentId]: {
        ...(previous[studentId] || {}),
        [field]: value,
      },
    }));
  }

  async function postAction(studentId, payload) {
    setSavingId(String(studentId));
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/teacher/assignment-submissions.php?assignment_id=${encodeURIComponent(
          selectedId
        )}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            student_record_id: Number(studentId),
            ...payload,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save changes.");
      }

      setMessage(data.message || "Saved successfully.");
      await loadStudents(selectedId);
    } catch (err) {
      setError(err.message || "Unable to save changes.");
    } finally {
      setSavingId("");
    }
  }

  function handleGrade(student) {
    const draft = drafts[student.student_record_id] || {};

    const received =
      student.physical_received === 1 ||
      student.physical_received === true ||
      student.physical_received === "1";

    if (!received) {
      setError("Mark the student's paper as received before grading.");
      return;
    }

    if (
      draft.marks_obtained === "" ||
      !Number.isFinite(Number(draft.marks_obtained)) ||
      Number(draft.marks_obtained) < 0 ||
      Number(draft.marks_obtained) > Number(assignment.total_marks)
    ) {
      setError(`Enter marks from 0 to ${assignment.total_marks}.`);
      return;
    }

    postAction(student.student_record_id, {
      action: "grade",
      marks_obtained: Number(draft.marks_obtained),
      feedback: draft.feedback || "",
    });
  }

  const inputStyle = {
    width: "100%",
    padding: "9px 10px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    boxSizing: "border-box",
    fontSize: "14px",
    background: "#fff",
  };

  const thStyle = {
    padding: "12px",
    borderBottom: "1px solid #e5e7eb",
    textAlign: "left",
    whiteSpace: "nowrap",
  };

  const tdStyle = {
    padding: "12px",
    borderBottom: "1px solid #e5e7eb",
    verticalAlign: "top",
  };

  if (loading) {
    return <div style={{ padding: "24px" }}>Loading assignments...</div>;
  }

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "1400px",
        margin: "0 auto",
        color: "#1f2937",
      }}
    >
      <h1 style={{ marginBottom: "6px" }}>
        Physical Assignment Submissions
      </h1>

      <p style={{ color: "#6b7280", marginTop: 0 }}>
        Select a batch, record paper receipt, grade assignments, and provide
        feedback.
      </p>

      {message && (
        <div
          role="status"
          style={{
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "7px",
            background: "#dcfce7",
            color: "#166534",
          }}
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          style={{
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "7px",
            background: "#fee2e2",
            color: "#991b1b",
          }}
        >
          {error}
        </div>
      )}

      <section
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: "10px",
          padding: "20px",
          marginBottom: "20px",
        }}
      >
        <label
          htmlFor="batch-select"
          style={{
            display: "block",
            fontWeight: "600",
            marginBottom: "8px",
          }}
        >
          1. Select Batch
        </label>

        <select
          id="batch-select"
          value={selectedBatchId}
          onChange={handleBatchChange}
          style={{ ...inputStyle, maxWidth: "650px", marginBottom: "18px" }}
        >
          <option value="">Select a batch</option>

          {batches.map((batch) => (
            <option key={batch.id} value={batch.id}>
              {batch.name}
              {batch.admission_year ? ` (${batch.admission_year})` : ""}
            </option>
          ))}
        </select>

        <label
          htmlFor="assignment-select"
          style={{
            display: "block",
            fontWeight: "600",
            marginBottom: "8px",
          }}
        >
          2. Select Assignment
        </label>

        <select
          id="assignment-select"
          value={selectedId}
          onChange={handleAssignmentChange}
          disabled={!selectedBatchId || batchAssignments.length === 0}
          style={{ ...inputStyle, maxWidth: "650px" }}
        >
          <option value="">Select an assignment</option>

          {batchAssignments.map((item) => (
            <option key={item.id} value={item.id}>
              {item.subject_code} - {item.title}
            </option>
          ))}
        </select>

        {batches.length === 0 && (
          <p>
            No physical assignments with batches were found. Create a physical
            assignment and ensure it is assigned to a batch.
          </p>
        )}

        {selectedBatchId && batchAssignments.length === 0 && (
          <p>No physical assignments are available for this batch.</p>
        )}

        {assignment && (
          <div
            style={{
              marginTop: "16px",
              padding: "14px",
              borderRadius: "8px",
              background: "#f9fafb",
            }}
          >
            <strong>{assignment.title}</strong>

            <p style={{ margin: "6px 0" }}>
              Batch: {assignment.batch_name || "Not specified"}
            </p>

            <p style={{ margin: "6px 0" }}>
              {assignment.subject_code} - {assignment.subject_name}
            </p>

            <p style={{ margin: "6px 0" }}>
              Program: {assignment.program_name} · Level:{" "}
              {assignment.level_name}
            </p>

            <p style={{ margin: "6px 0" }}>
              Deadline: {String(assignment.due_date).replace("T", " ")}
            </p>

            <p style={{ margin: "6px 0" }}>
              Total marks: {assignment.total_marks}
            </p>
          </div>
        )}
      </section>

      {assignment && (
        <section
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            padding: "20px",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Student Submission Register</h2>

          {students.length === 0 ? (
            <p>
              No students were returned for this assignment. Check the
              students' enrollment records and the batch filter in the
              assignment-submissions API.
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "14px",
                }}
              >
                <thead>
                  <tr style={{ background: "#f3f4f6" }}>
                    <th style={thStyle}>Student</th>
                    <th style={thStyle}>Paper Status</th>
                    <th style={thStyle}>Received At</th>
                    <th style={thStyle}>Marks</th>
                    <th style={thStyle}>Feedback</th>
                    <th style={thStyle}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => {
                    const received =
                      student.physical_received === 1 ||
                      student.physical_received === true ||
                      student.physical_received === "1";

                    const graded = student.status === "graded";
                    const draft = drafts[student.student_record_id] || {};

                    return (
                      <tr key={student.student_record_id}>
                        <td style={tdStyle}>
                          <strong>{student.full_name}</strong>
                          <div style={{ color: "#6b7280", marginTop: "4px" }}>
                            {student.institutional_id}
                          </div>
                        </td>

                        <td style={tdStyle}>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "5px 8px",
                              borderRadius: "5px",
                              fontSize: "12px",
                              fontWeight: "600",
                              background: graded
                                ? "#dcfce7"
                                : received
                                  ? "#dbeafe"
                                  : "#fef3c7",
                              color: graded
                                ? "#166534"
                                : received
                                  ? "#1d4ed8"
                                  : "#92400e",
                            }}
                          >
                            {graded
                              ? "Graded"
                              : received
                                ? student.status === "late"
                                  ? "Received late"
                                  : "Received"
                                : "Not received"}
                          </span>
                        </td>

                        <td style={tdStyle}>
                          {student.received_at || "—"}
                        </td>

                        <td style={{ ...tdStyle, minWidth: "100px" }}>
                          <input
                            type="number"
                            min="0"
                            max={assignment.total_marks}
                            step="0.01"
                            value={draft.marks_obtained}
                            disabled={!received}
                            onChange={(event) =>
                              updateDraft(
                                student.student_record_id,
                                "marks_obtained",
                                event.target.value
                              )
                            }
                            placeholder={`/${assignment.total_marks}`}
                            style={inputStyle}
                          />
                        </td>

                        <td style={{ ...tdStyle, minWidth: "200px" }}>
                          <textarea
                            rows={2}
                            value={draft.feedback}
                            disabled={!received}
                            onChange={(event) =>
                              updateDraft(
                                student.student_record_id,
                                "feedback",
                                event.target.value
                              )
                            }
                            placeholder="Feedback for student"
                            style={{
                              ...inputStyle,
                              resize: "vertical",
                            }}
                          />
                        </td>

                        <td style={{ ...tdStyle, minWidth: "150px" }}>
                          {!received ? (
                            <button
                              type="button"
                              disabled={
                                savingId === String(student.student_record_id)
                              }
                              onClick={() =>
                                postAction(student.student_record_id, {
                                  action: "receive",
                                })
                              }
                              style={{
                                padding: "9px 12px",
                                border: "none",
                                borderRadius: "6px",
                                background: "#2563eb",
                                color: "#fff",
                                cursor: "pointer",
                                fontWeight: "600",
                              }}
                            >
                              {savingId === String(student.student_record_id)
                                ? "Saving..."
                                : "Mark Received"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={
                                savingId === String(student.student_record_id)
                              }
                              onClick={() => handleGrade(student)}
                              style={{
                                padding: "9px 12px",
                                border: "none",
                                borderRadius: "6px",
                                background: "#15803d",
                                color: "#fff",
                                cursor: "pointer",
                                fontWeight: "600",
                              }}
                            >
                              {savingId === String(student.student_record_id)
                                ? "Saving..."
                                : graded
                                  ? "Update Grade"
                                  : "Save Grade"}
                            </button>
                          )}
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

export default TeacherAssignmentSubmissions;
