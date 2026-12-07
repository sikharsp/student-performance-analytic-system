
import { useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost/spas-api/api";

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function TeacherAssignments() {
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [selectedBatchId, setSelectedBatchId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    subject_id: "",
    title: "",
    instructions: "",
    assigned_date: getTodayDate(),
    due_date: "",
    submission_method: "physical",
    total_marks: "100",
  });

  // Get unique batches from the teacher's assigned subjects.
  const batches = useMemo(() => {
    const uniqueBatches = new Map();

    subjects.forEach((subject) => {
      if (subject.batch_id && subject.batch_name) {
        const id = String(subject.batch_id);

        if (!uniqueBatches.has(id)) {
          uniqueBatches.set(id, {
            batch_id: id,
            batch_name: subject.batch_name,
            admission_year: subject.admission_year,
            program_name: subject.program_name,
            level_name: subject.level_name,
          });
        }
      }
    });

    return Array.from(uniqueBatches.values());
  }, [subjects]);

  // Show only subjects assigned to the selected batch.
  const filteredSubjects = useMemo(() => {
    if (!selectedBatchId) {
      return [];
    }

    return subjects.filter(
      (subject) =>
        String(subject.batch_id) === String(selectedBatchId)
    );
  }, [subjects, selectedBatchId]);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [subjectsResponse, assignmentsResponse] =
        await Promise.all([
          fetch(`${API_URL}/teacher/subjects.php`, {
            method: "GET",
            credentials: "include",
          }),
          fetch(`${API_URL}/teacher/assignments.php`, {
            method: "GET",
            credentials: "include",
          }),
        ]);

      const subjectsData = await subjectsResponse.json();
      const assignmentsData = await assignmentsResponse.json();

      if (!subjectsResponse.ok || !subjectsData.success) {
        throw new Error(
          subjectsData.message ||
            "Unable to load your assigned subjects and batches."
        );
      }

      if (!assignmentsResponse.ok || !assignmentsData.success) {
        throw new Error(
          assignmentsData.message ||
            "Unable to load your assignments."
        );
      }

      const loadedSubjects = subjectsData.subjects || [];

      setSubjects(loadedSubjects);
      setAssignments(assignmentsData.assignments || []);

      // Keep the selected batch if it still exists.
      setSelectedBatchId((previous) => {
        if (
          previous &&
          loadedSubjects.some(
            (subject) =>
              String(subject.batch_id) === String(previous)
          )
        ) {
          return previous;
        }

        return "";
      });
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the server. Check XAMPP and log in again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleBatchChange(event) {
    setSelectedBatchId(event.target.value);

    // Clear the subject whenever the batch changes.
    setForm((previous) => ({
      ...previous,
      subject_id: "",
    }));

    setMessage("");
    setError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!selectedBatchId) {
      setError("Please select a batch first.");
      return;
    }

    if (!form.subject_id) {
      setError("Please select an assigned subject.");
      return;
    }

    // Confirm that the subject belongs to the selected batch.
    const selectedSubject = filteredSubjects.find(
      (subject) =>
        String(subject.subject_id) === String(form.subject_id)
    );

    if (!selectedSubject) {
      setError(
        "The selected subject does not belong to the selected batch."
      );
      return;
    }

    if (!form.title.trim()) {
      setError("Please enter an assignment title.");
      return;
    }

    if (!form.assigned_date) {
      setError("Please select the assigned date.");
      return;
    }

    if (!form.due_date) {
      setError("Please select the due date and time.");
      return;
    }

    const dueDateTime = new Date(form.due_date);
    const assignedDateTime = new Date(
      `${form.assigned_date}T00:00`
    );

    if (
      Number.isNaN(dueDateTime.getTime()) ||
      dueDateTime < assignedDateTime
    ) {
      setError(
        "The due date cannot be earlier than the assigned date."
      );
      return;
    }

    const totalMarks = Number(form.total_marks);

    if (
      !Number.isFinite(totalMarks) ||
      totalMarks <= 0 ||
      totalMarks > 9999.99
    ) {
      setError("Total marks must be greater than zero and at most 9999.99.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/teacher/assignments.php`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            batch_id: Number(selectedBatchId),
            subject_id: Number(form.subject_id),
            title: form.title.trim(),
            instructions: form.instructions.trim(),
            assigned_date: form.assigned_date,
            due_date: form.due_date.replace("T", " ") + ":00",
            submission_method: "physical",
            total_marks: totalMarks,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to create assignment."
        );
      }

      setMessage(
        data.message || "Assignment created successfully."
      );

      setForm({
        subject_id: "",
        title: "",
        instructions: "",
        assigned_date: getTodayDate(),
        due_date: "",
        submission_method: "physical",
        total_marks: "100",
      });

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to create assignment.");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    boxSizing: "border-box",
    fontSize: "14px",
    background: "#fff",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "6px",
    fontWeight: "600",
    fontSize: "14px",
  };

  const cardStyle = {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "20px",
    marginBottom: "20px",
  };

  if (loading) {
    return <div style={{ padding: "24px" }}>Loading assignments...</div>;
  }

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "1100px",
        margin: "0 auto",
        color: "#1f2937",
      }}
    >
      <h1 style={{ marginBottom: "6px" }}>
        Assignment Management
      </h1>

      <p style={{ color: "#6b7280", marginTop: 0 }}>
        Select your batch and subject, then create an assignment.
        Students must submit their assignment papers directly to
        their teacher.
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

      <section style={cardStyle}>
        <h2 style={{ marginTop: 0 }}>Create New Assignment</h2>

        {batches.length === 0 ? (
          <p>
            No assigned batches were found. Ask the administrator
            to create a batch and assign your subjects to that batch.
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              <div>
                <label style={labelStyle} htmlFor="batch_id">
                  Batch *
                </label>

                <select
                  id="batch_id"
                  value={selectedBatchId}
                  onChange={handleBatchChange}
                  required
                  style={inputStyle}
                >
                  <option value="">Select batch first</option>

                  {batches.map((batch) => (
                    <option
                      key={batch.batch_id}
                      value={batch.batch_id}
                    >
                      {batch.batch_name}
                      {batch.admission_year
                        ? ` (${batch.admission_year})`
                        : ""}
                      {batch.program_name
                        ? ` - ${batch.program_name}`
                        : ""}
                      {batch.level_name
                        ? `, ${batch.level_name}`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle} htmlFor="subject_id">
                  Subject *
                </label>

                <select
                  id="subject_id"
                  name="subject_id"
                  value={form.subject_id}
                  onChange={handleChange}
                  required
                  disabled={!selectedBatchId || filteredSubjects.length === 0}
                  style={{
                    ...inputStyle,
                    background:
                      !selectedBatchId || filteredSubjects.length === 0
                        ? "#f3f4f6"
                        : "#fff",
                  }}
                >
                  <option value="">
                    {!selectedBatchId
                      ? "Select batch first"
                      : filteredSubjects.length === 0
                        ? "No subjects for this batch"
                        : "Select subject"}
                  </option>

                  {filteredSubjects.map((subject) => (
                    <option
                      key={`${subject.subject_id}-${subject.batch_id}`}
                      value={subject.subject_id}
                    >
                      {subject.subject_code} - {subject.subject_name}
                      {subject.level_name
                        ? ` (${subject.level_name})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle} htmlFor="title">
                  Assignment Title *
                </label>

                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  maxLength={200}
                  placeholder="e.g. Database Design Report"
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle} htmlFor="assigned_date">
                  Assigned Date *
                </label>

                <input
                  id="assigned_date"
                  name="assigned_date"
                  type="date"
                  value={form.assigned_date}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle} htmlFor="due_date">
                  Due Date and Time *
                </label>

                <input
                  id="due_date"
                  name="due_date"
                  type="datetime-local"
                  value={form.due_date}
                  onChange={handleChange}
                  min={`${form.assigned_date}T00:00`}
                  required
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle} htmlFor="submission_method">
                  Submission Method
                </label>

                <input
                  id="submission_method"
                  value="Physical (Paper Submission)"
                  readOnly
                  style={{
                    ...inputStyle,
                    background: "#f3f4f6",
                    color: "#374151",
                  }}
                />

                <small style={{ color: "#6b7280" }}>
                  Students must hand in their papers to the teacher.
                </small>
              </div>

              <div>
                <label style={labelStyle} htmlFor="total_marks">
                  Total Marks *
                </label>

                <input
                  id="total_marks"
                  name="total_marks"
                  type="number"
                  min="0.01"
                  max="9999.99"
                  step="0.01"
                  value={form.total_marks}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginTop: "16px" }}>
              <label style={labelStyle} htmlFor="instructions">
                Instructions
              </label>

              <textarea
                id="instructions"
                name="instructions"
                value={form.instructions}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the task, requirements, and where students should submit their papers."
                style={{
                  ...inputStyle,
                  resize: "vertical",
                }}
              />
            </div>

            <button
              type="submit"
              disabled={saving || !selectedBatchId}
              style={{
                marginTop: "18px",
                padding: "11px 20px",
                border: "none",
                borderRadius: "7px",
                background:
                  saving || !selectedBatchId ? "#9ca3af" : "#2563eb",
                color: "#fff",
                fontWeight: "600",
                cursor:
                  saving || !selectedBatchId
                    ? "not-allowed"
                    : "pointer",
              }}
            >
              {saving ? "Creating..." : "Create Assignment"}
            </button>
          </form>
        )}
      </section>

      <section style={cardStyle}>
        <h2 style={{ marginTop: 0 }}>Created Assignments</h2>

        {assignments.length === 0 ? (
          <p>No assignments have been created yet.</p>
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
                <tr style={{ background: "#f3f4f6", textAlign: "left" }}>
                  {[
                    "Batch",
                    "Subject",
                    "Assignment",
                    "Assigned Date",
                    "Due Date",
                    "Method",
                    "Total Marks",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "12px",
                        borderBottom: "1px solid #e5e7eb",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {assignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td style={cellStyle}>
                      {assignment.batch_name || "-"}
                    </td>

                    <td style={cellStyle}>
                      {assignment.subject_code} - {assignment.subject_name}
                    </td>

                    <td style={cellStyle}>
                      <strong>{assignment.title}</strong>

                      {assignment.instructions && (
                        <div
                          style={{
                            color: "#6b7280",
                            marginTop: "4px",
                          }}
                        >
                          {assignment.instructions}
                        </div>
                      )}
                    </td>

                    <td style={cellStyle}>
                      {assignment.assigned_date}
                    </td>

                    <td style={cellStyle}>
                      {assignment.due_date
                        ? String(assignment.due_date)
                            .replace("T", " ")
                            .slice(0, 16)
                        : "-"}
                    </td>

                    <td style={cellStyle}>Physical (Paper)</td>

                    <td style={cellStyle}>
                      {assignment.total_marks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const cellStyle = {
  padding: "12px",
  borderBottom: "1px solid #e5e7eb",
  verticalAlign: "top",
};

export default TeacherAssignments;
