
import { useCallback, useEffect, useState } from "react";

const API_URL =
  "http://localhost/spas-api/api/admin/academic-years.php";

const initialForm = {
  year_label: "",
  start_date: "",
  end_date: "",
};

function AdminAcademicYears() {
  const [years, setYears] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadYears = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load academic years."
        );
      }

      setYears(data.academic_years || []);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadYears();
  }, [loadYears]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (form.end_date < form.start_date) {
      setError("End date cannot be before the start date.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "create",
          year_label: form.year_label.trim(),
          start_date: form.start_date,
          end_date: form.end_date,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not create academic year.");
      }

      setForm(initialForm);
      setMessage(data.message || "Academic year created successfully.");
      await loadYears();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleSetCurrent = async (id) => {
    if (!window.confirm("Set this academic year as the current year?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "set-current",
          id: Number(id),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not change current year.");
      }

      setMessage(data.message || "Current academic year updated.");
      await loadYears();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  const handleStatus = async (year) => {
    const isActive = Number(year.is_active) === 1;
    const actionText = isActive ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${actionText} ${year.year_label}?`
      )
    ) {
      return;
    }

    setMessage("");
    setError("");

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "status",
          id: Number(year.id),
          is_active: isActive ? 0 : 1,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update year status.");
      }

      setMessage(data.message || "Academic year status updated.");
      await loadYears();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  const currentYear = years.find(
    (year) => Number(year.is_current) === 1
  );

  const activeCount = years.filter(
    (year) => Number(year.is_active) === 1
  ).length;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Academic Years</h1>
          <p style={styles.subtitle}>
            Manage academic calendars and the current academic year.
          </p>
        </div>

        <button style={styles.refreshButton} onClick={loadYears}>
          Refresh
        </button>
      </div>

      <div style={styles.stats}>
        <div style={styles.statCard}>
          <span style={styles.statLabel}>Total Academic Years</span>
          <strong style={styles.statValue}>{years.length}</strong>
        </div>

        <div style={styles.statCard}>
          <span style={styles.statLabel}>Active Years</span>
          <strong style={styles.statValue}>{activeCount}</strong>
        </div>

        <div style={styles.statCard}>
          <span style={styles.statLabel}>Current Academic Year</span>
          <strong style={styles.statValue}>
            {currentYear?.year_label || "Not set"}
          </strong>
        </div>
      </div>

      {message && <div style={styles.success}>{message}</div>}
      {error && <div style={styles.error}>{error}</div>}

      <section style={styles.card}>
        <h2 style={styles.sectionHeading}>Add Academic Year</h2>

        <form onSubmit={handleCreate}>
          <div style={styles.formGrid}>
            <label style={styles.field}>
              <span>Academic Year Label</span>
              <input
                name="year_label"
                value={form.year_label}
                onChange={handleChange}
                placeholder="e.g. 2026 or 2026/27"
                maxLength={20}
                required
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>Start Date</span>
              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </label>

            <label style={styles.field}>
              <span>End Date</span>
              <input
                type="date"
                name="end_date"
                value={form.end_date}
                min={form.start_date || undefined}
                onChange={handleChange}
                required
                style={styles.input}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              ...styles.primaryButton,
              opacity: saving ? 0.6 : 1,
            }}
          >
            {saving ? "Saving..." : "Add Academic Year"}
          </button>
        </form>
      </section>

      <section style={styles.card}>
        <h2 style={styles.sectionHeading}>Academic Year Records</h2>

        {loading ? (
          <p>Loading academic years...</p>
        ) : years.length === 0 ? (
          <p style={styles.empty}>
            No academic years found. Add your first academic year above.
          </p>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Year</th>
                  <th style={styles.th}>Start Date</th>
                  <th style={styles.th}>End Date</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Current</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {years.map((year) => {
                  const active = Number(year.is_active) === 1;
                  const current = Number(year.is_current) === 1;

                  return (
                    <tr key={year.id}>
                      <td style={styles.td}>
                        <strong>{year.year_label}</strong>
                      </td>
                      <td style={styles.td}>{year.start_date}</td>
                      <td style={styles.td}>{year.end_date}</td>
                      <td style={styles.td}>
                        <span
                          style={{
                            ...styles.badge,
                            background: active ? "#dcfce7" : "#fee2e2",
                            color: active ? "#166534" : "#991b1b",
                          }}
                        >
                          {active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={styles.td}>
                        {current ? (
                          <span style={styles.currentBadge}>Current</span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td style={styles.td}>
                        <div style={styles.actions}>
                          {!current && active && (
                            <button
                              type="button"
                              style={styles.smallPrimary}
                              onClick={() => handleSetCurrent(year.id)}
                            >
                              Set Current
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={current && active}
                            style={{
                              ...styles.smallSecondary,
                              opacity: current && active ? 0.5 : 1,
                            }}
                            onClick={() => handleStatus(year)}
                          >
                            {active ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  page: {
    padding: "24px",
    maxWidth: "1200px",
    margin: "0 auto",
    color: "#172033",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "24px",
  },
  heading: { margin: 0, fontSize: "28px", fontWeight: 700 },
  subtitle: { margin: "8px 0 0", color: "#64748b" },
  stats: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  statCard: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "20px",
  },
  statLabel: { display: "block", color: "#64748b", marginBottom: "10px" },
  statValue: { fontSize: "25px" },
  card: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "24px",
  },
  sectionHeading: { margin: "0 0 20px", fontSize: "19px" },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "16px",
    marginBottom: "20px",
  },
  field: { display: "flex", flexDirection: "column", gap: "8px" },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    fontSize: "14px",
  },
  primaryButton: {
    padding: "11px 18px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: 600,
  },
  refreshButton: {
    padding: "10px 16px",
    background: "#fff",
    border: "1px solid #cbd5e1",
    borderRadius: "7px",
    cursor: "pointer",
  },
  success: {
    padding: "12px 15px",
    marginBottom: "16px",
    background: "#dcfce7",
    color: "#166534",
    borderRadius: "8px",
  },
  error: {
    padding: "12px 15px",
    marginBottom: "16px",
    background: "#fee2e2",
    color: "#991b1b",
    borderRadius: "8px",
  },
  empty: { color: "#64748b", padding: "12px 0" },
  tableWrapper: { width: "100%", overflowX: "auto" },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: "14px",
  },
  th: {
    padding: "13px 12px",
    background: "#f8fafc",
    borderBottom: "1px solid #e2e8f0",
    whiteSpace: "nowrap",
  },
  td: {
    padding: "13px 12px",
    borderBottom: "1px solid #e2e8f0",
    verticalAlign: "middle",
  },
  badge: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 600,
  },
  currentBadge: {
    display: "inline-block",
    padding: "5px 9px",
    borderRadius: "20px",
    background: "#dbeafe",
    color: "#1d4ed8",
    fontSize: "12px",
    fontWeight: 600,
  },
  actions: { display: "flex", gap: "8px", flexWrap: "wrap" },
  smallPrimary: {
    padding: "7px 10px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  smallSecondary: {
    padding: "7px 10px",
    background: "#fff",
    color: "#334155",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
};

export default AdminAcademicYears;
