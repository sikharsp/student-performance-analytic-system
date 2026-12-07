
import { useEffect, useState } from "react";

const API_URL = "http://localhost/spas-api/api/student/assignments.php";

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isOverdue(assignment) {
  if (!assignment.due_date) return false;

  const dueDate = new Date(
    String(assignment.due_date).replace(" ", "T")
  );

  return !Number.isNaN(dueDate.getTime()) && dueDate.getTime() < Date.now();
}

function isPhysicalReceived(assignment) {
  return (
    assignment.physical_received === true ||
    Number(assignment.physical_received) === 1
  );
}

function hasSubmission(assignment) {
  return (
    assignment.submission_id !== null &&
    assignment.submission_id !== undefined
  );
}

function getStatus(assignment) {
  if (assignment.student_status === "graded") {
    return {
      label: "Graded",
      color: "#166534",
      background: "#dcfce7",
    };
  }

  if (
    assignment.student_status === "awaiting_physical_receipt" ||
    (hasSubmission(assignment) && !isPhysicalReceived(assignment))
  ) {
    return {
      label: "Awaiting Teacher Confirmation",
      color: "#92400e",
      background: "#fef3c7",
    };
  }

  if (isPhysicalReceived(assignment)) {
    return {
      label:
        assignment.student_status === "late" ? "Received Late" : "Received",
      color: "#1d4ed8",
      background: "#dbeafe",
    };
  }

  if (
    assignment.student_status === "submitted" ||
    assignment.student_status === "late"
  ) {
    return {
      label:
        assignment.student_status === "late"
          ? "Submitted Late"
          : "Submitted",
      color: "#1d4ed8",
      background: "#dbeafe",
    };
  }

  if (isOverdue(assignment)) {
    return {
      label: "Deadline Passed",
      color: "#991b1b",
      background: "#fee2e2",
    };
  }

  return {
    label: "Not Submitted",
    color: "#374151",
    background: "#f3f4f6",
  };
}

function StudentAssignments() {
  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [loadingLevels, setLoadingLevels] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadLevels() {
      try {
        const response = await fetch(`${API_URL}?action=levels`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load academic levels.");
        }

        if (cancelled) return;

        const availableLevels = data.levels || [];
        setLevels(availableLevels);

        if (availableLevels.length > 0) {
          const currentLevel = availableLevels.find(
            (level) =>
              level.is_current === true ||
              Number(level.is_current) === 1
          );

          setSelectedLevel(
            String(
              currentLevel
                ? currentLevel.academic_level_id
                : availableLevels[0].academic_level_id
            )
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load academic levels.");
        }
      } finally {
        if (!cancelled) {
          setLoadingLevels(false);
        }
      }
    }

    loadLevels();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!selectedLevel) {
      setAssignments([]);
      setLoadingAssignments(false);
      return;
    }

    let cancelled = false;

    async function loadAssignments() {
      setLoadingAssignments(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}?action=list&academic_level_id=${encodeURIComponent(
            selectedLevel
          )}`,
          { credentials: "include" }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load assignments.");
        }

        if (!cancelled) {
          setAssignments(data.assignments || []);
        }
      } catch (err) {
        if (!cancelled) {
          setAssignments([]);
          setError(err.message || "Unable to load assignments.");
        }
      } finally {
        if (!cancelled) {
          setLoadingAssignments(false);
        }
      }
    }

    loadAssignments();

    return () => {
      cancelled = true;
    };
  }, [selectedLevel]);

  const selectedLevelInfo = levels.find(
    (level) => String(level.academic_level_id) === selectedLevel
  );

  const submittedCount = assignments.filter(
    (assignment) =>
      hasSubmission(assignment) || isPhysicalReceived(assignment)
  ).length;

  const gradedCount = assignments.filter(
    (assignment) => assignment.student_status === "graded"
  ).length;

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "20px",
  };

  const mutedStyle = {
    color: "#6b7280",
    fontSize: "14px",
  };

  if (loadingLevels) {
    return (
      <div style={{ padding: "24px" }}>
        Loading your academic levels...
      </div>
    );
  }

  return (
    <main
      style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "24px",
        color: "#1f2937",
      }}
    >
      <header style={{ marginBottom: "24px" }}>
        <h1 style={{ margin: "0 0 8px" }}>My Assignments</h1>
        <p style={{ ...mutedStyle, margin: 0 }}>
          View your assignments, deadlines, physical paper receipt status,
          marks, and teacher feedback.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            borderRadius: "8px",
            padding: "12px 16px",
            marginBottom: "20px",
          }}
        >
          {error}
        </div>
      )}

      {levels.length === 0 ? (
        <section style={cardStyle}>
          <h3>No Academic Level Found</h3>
          <p style={mutedStyle}>
            Your current enrollment or enrollment history has not been found.
            Please contact your administrator.
          </p>
        </section>
      ) : (
        <>
          <section style={{ ...cardStyle, marginBottom: "20px" }}>
            <label
              htmlFor="academic-level"
              style={{
                display: "block",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              Select Semester / Academic Level
            </label>

            <select
              id="academic-level"
              value={selectedLevel}
              onChange={(event) => setSelectedLevel(event.target.value)}
              style={{
                width: "100%",
                maxWidth: "450px",
                padding: "11px",
                border: "1px solid #d1d5db",
                borderRadius: "8px",
                background: "#ffffff",
                fontSize: "14px",
              }}
            >
              {levels.map((level) => (
                <option
                  key={level.academic_level_id}
                  value={level.academic_level_id}
                >
                  {level.program_name} - {level.level_name}
                  {Number(level.is_current) === 1 || level.is_current === true
                    ? " (Current)"
                    : " (Previous)"}
                </option>
              ))}
            </select>

            {selectedLevelInfo && (
              <p style={{ ...mutedStyle, marginBottom: 0 }}>
                Showing assignments for {selectedLevelInfo.program_name},{" "}
                {selectedLevelInfo.level_name}.
              </p>
            )}
          </section>

          {!loadingAssignments && !error && (
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "14px",
                marginBottom: "24px",
              }}
            >
              {[
                {
                  label: "Total Assignments",
                  value: assignments.length,
                },
                {
                  label: "Paper Received",
                  value: assignments.filter(isPhysicalReceived).length,
                },
                {
                  label: "Graded",
                  value: gradedCount,
                },
              ].map((item) => (
                <div key={item.label} style={cardStyle}>
                  <p style={{ ...mutedStyle, margin: "0 0 8px" }}>
                    {item.label}
                  </p>
                  <div style={{ fontSize: "28px", fontWeight: "700" }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </section>
          )}

          {loadingAssignments ? (
            <p>Loading assignments...</p>
          ) : !error && assignments.length === 0 ? (
            <section style={cardStyle}>
              <h3>No Assignments Available</h3>
              <p style={mutedStyle}>
                Your teachers have not created any active assignments for this
                academic level yet.
              </p>
            </section>
          ) : (
            !error && (
              <section style={{ display: "grid", gap: "16px" }}>
                {assignments.map((assignment) => {
                  const status = getStatus(assignment);
                  const received = isPhysicalReceived(assignment);
                  const submitted = hasSubmission(assignment);

                  return (
                    <article
                      key={assignment.id}
                      style={{
                        ...cardStyle,
                        borderLeft: "4px solid #2563eb",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: "12px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <h2
                            style={{
                              fontSize: "19px",
                              margin: "0 0 6px",
                            }}
                          >
                            {assignment.title}
                          </h2>

                          <p style={{ ...mutedStyle, margin: 0 }}>
                            {assignment.subject_code} -{" "}
                            {assignment.subject_name}
                          </p>
                        </div>

                        <span
                          style={{
                            display: "inline-block",
                            padding: "6px 10px",
                            borderRadius: "20px",
                            background: status.background,
                            color: status.color,
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          {status.label}
                        </span>
                      </div>

                      {assignment.instructions && (
                        <div style={{ marginTop: "18px" }}>
                          <strong>Instructions</strong>
                          <p
                            style={{
                              margin: "6px 0 0",
                              whiteSpace: "pre-wrap",
                              lineHeight: 1.6,
                            }}
                          >
                            {assignment.instructions}
                          </p>
                        </div>
                      )}

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(180px, 1fr))",
                          gap: "16px",
                          marginTop: "20px",
                        }}
                      >
                        <div>
                          <p style={{ ...mutedStyle, margin: "0 0 5px" }}>
                            Teacher
                          </p>
                          <strong>{assignment.teacher_name || "Not specified"}</strong>
                        </div>

                        <div>
                          <p style={{ ...mutedStyle, margin: "0 0 5px" }}>
                            Assigned
                          </p>
                          <strong>{formatDate(assignment.assigned_date)}</strong>
                        </div>

                        <div>
                          <p style={{ ...mutedStyle, margin: "0 0 5px" }}>
                            Deadline
                          </p>
                          <strong
                            style={{
                              color:
                                isOverdue(assignment) &&
                                !received &&
                                !submitted
                                  ? "#b91c1c"
                                  : "#1f2937",
                            }}
                          >
                            {formatDate(assignment.due_date)}
                          </strong>
                        </div>

                        <div>
                          <p style={{ ...mutedStyle, margin: "0 0 5px" }}>
                            Submission Method
                          </p>
                          <strong>Physical paper submission</strong>
                        </div>

                        <div>
                          <p style={{ ...mutedStyle, margin: "0 0 5px" }}>
                            Total Marks
                          </p>
                          <strong>{assignment.total_marks}</strong>
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: "18px",
                          padding: "14px",
                          borderRadius: "8px",
                          background: "#f9fafb",
                        }}
                      >
                        <strong>Paper Submission Status</strong>

                        {!submitted && !received ? (
                          <p style={{ margin: "8px 0 0", lineHeight: 1.6 }}>
                            Submit your paper copy directly to your teacher.
                            {isOverdue(assignment)
                              ? " The deadline has passed; contact your teacher about late submission."
                              : " Your teacher will confirm receipt in SPAS."}
                          </p>
                        ) : (
                          <>
                            <p style={{ margin: "8px 0" }}>
                              Teacher confirmation:{" "}
                              <strong>{received ? "Received" : "Pending"}</strong>
                            </p>

                            {assignment.submitted_at && (
                              <p style={{ margin: "8px 0" }}>
                                Recorded on:{" "}
                                {formatDate(assignment.submitted_at)}
                              </p>
                            )}

                            {assignment.received_at && (
                              <p style={{ margin: "8px 0" }}>
                                Paper received on:{" "}
                                {formatDate(assignment.received_at)}
                              </p>
                            )}

                            {!received && (
                              <p style={{ ...mutedStyle, margin: "8px 0 0" }}>
                                Your paper submission is awaiting confirmation
                                from your teacher.
                              </p>
                            )}
                          </>
                        )}

                        {assignment.student_status === "graded" && (
                          <div
                            style={{
                              marginTop: "16px",
                              paddingTop: "14px",
                              borderTop: "1px solid #e5e7eb",
                            }}
                          >
                            <strong>Grading Result</strong>

                            <p style={{ margin: "8px 0" }}>
                              Marks obtained:{" "}
                              <strong>
                                {assignment.marks_obtained ?? "—"} /{" "}
                                {assignment.total_marks}
                              </strong>
                            </p>

                            {assignment.graded_at && (
                              <p style={{ margin: "8px 0" }}>
                                Graded on: {formatDate(assignment.graded_at)}
                              </p>
                            )}

                            <div style={{ marginTop: "12px" }}>
                              <strong>Teacher Feedback</strong>
                              <p
                                style={{
                                  margin: "6px 0 0",
                                  whiteSpace: "pre-wrap",
                                  lineHeight: 1.6,
                                }}
                              >
                                {assignment.feedback ||
                                  "No feedback provided."}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </section>
            )
          )}
        </>
      )}
    </main>
  );
}

export default StudentAssignments;