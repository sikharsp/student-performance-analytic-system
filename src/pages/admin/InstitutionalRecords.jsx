import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost/spas-api/api";
const RECORDS_PER_PAGE = 5;

const emptyForm = {
  institutional_id: "",
  full_name: "",
  role: "student",
  program_id: "",
  batch_id: "",
  academic_level_id: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500";

const labelClass = "mb-1.5 block text-sm font-semibold text-slate-700";

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "The request failed.");
  }

  return data;
}

function Icon({ name, size = 20 }) {
  const paths = {
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="10" cy="7" r="4" />
        <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    student: (
      <>
        <path d="m2 10 10-5 10 5-10 5-10-5Z" />
        <path d="M6 12v5c3.5 3 8.5 3 12 0v-5M22 10v6" />
      </>
    ),
    teacher: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 9h10M7 13h6M7 16h4" />
      </>
    ),
    book: (
      <>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M5.6 9a7 7 0 0 1 11.5-2L20 12M4 12l2.9 5a7 7 0 0 0 11.5-2" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    alert: (
      <>
        <path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),
    close: <path d="m18 6-12 12M6 6l12 12" />,
    filter: <path d="M4 7h16M7 12h10M10 17h4" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.book}
    </svg>
  );
}

function StatCard({ title, value, subtitle, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    violet: "bg-violet-50 text-violet-700 ring-violet-100",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {value}
          </p>
          <p className="mt-2 text-xs leading-5 text-slate-500">{subtitle}</p>
        </div>
        <div className={`rounded-xl p-3 ring-1 ${colors[color]}`}>
          <Icon name={icon} size={22} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
        active
          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
          : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active ? "bg-emerald-500" : "bg-slate-400"
        }`}
      />
      {active ? "Active" : "Deactivated"}
    </span>
  );
}

function EmptyState({ filtered, onReset }) {
  return (
    <div className="flex flex-col items-center px-5 py-14 text-center">
      <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400">
        <Icon name={filtered ? "search" : "users"} size={30} />
      </div>
      <h3 className="text-base font-semibold text-slate-800">
        {filtered ? "No matching records" : "No institutional records yet"}
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {filtered
          ? "Try changing your search or filters to find a record."
          : "Create a student or teacher record using the form above."}
      </p>
      {filtered && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 rounded-lg px-3 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
        >
          Clear search and filters
        </button>
      )}
    </div>
  );
}

function InstitutionalRecords() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [batches, setBatches] = useState([]);
  const [levels, setLevels] = useState([]);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingId, setChangingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selectedProgram = programs.find(
    (program) => String(program.id) === String(form.program_id)
  );

  const availableBatches = useMemo(
    () =>
      batches.filter(
        (batch) =>
          String(batch.program_id) === String(form.program_id) &&
          Number(batch.is_active) === 1
      ),
    [batches, form.program_id]
  );

  const availableLevels = useMemo(
    () =>
      levels.filter(
        (level) => String(level.program_id) === String(form.program_id)
      ),
    [levels, form.program_id]
  );

  const loadRecords = useCallback(
    async (showLoading = true) => {
      if (showLoading) setLoading(true);
      setError("");

      try {
        const data = await apiRequest(`${API_URL}/admin/records.php`);

        setRecords(Array.isArray(data.records) ? data.records : []);

        // records.php already returns only active programs.
        // It does not include is_active in each program object.
        setPrograms(Array.isArray(data.programs) ? data.programs : []);

        setBatches(Array.isArray(data.batches) ? data.batches : []);
        setLevels(Array.isArray(data.levels) ? data.levels : []);
      } catch (err) {
        setError(err.message || "Unable to load institutional records.");

        if (/log in|admin access|required/i.test(err.message || "")) {
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, statusFilter]);

  function updateField(field, value) {
    setForm((previous) => {
      const next = { ...previous, [field]: value };

      if (field === "program_id") {
        next.batch_id = "";
        next.academic_level_id = "";
      }

      return next;
    });

    setMessage("");
    setError("");
  }

  function resetForm({ clearMessages = true } = {}) {
    setForm(emptyForm);
    setEditingId(null);

    if (clearMessages) {
      setMessage("");
      setError("");
    }
  }

  function startEdit(record) {
    const matchingProgram = programs.find(
      (program) =>
        String(program.program_name || "").toLowerCase() ===
        String(record.course || "").toLowerCase()
    );

    setEditingId(record.id);
    setForm({
      institutional_id: record.institutional_id || "",
      full_name: record.full_name || "",
      role: record.role || "student",
      program_id: String(record.program_id || matchingProgram?.id || ""),
      batch_id: String(record.batch_id || ""),
      academic_level_id: String(record.academic_level_id || ""),
    });

    setMessage("");
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.institutional_id.trim() || !form.full_name.trim()) {
      setError("Please enter the institutional ID and full name.");
      return;
    }

    if (!form.program_id) {
      setError("Please select a program.");
      return;
    }

    if (form.role === "student" && !editingId) {
      if (!form.batch_id || !form.academic_level_id) {
        setError("Select an admission batch and initial academic level.");
        return;
      }
    }

    setSaving(true);

    try {
      const selected = programs.find(
        (program) => String(program.id) === String(form.program_id)
      );

      if (!selected) {
        throw new Error(
          "The selected program is unavailable. Refresh the page and try again."
        );
      }

      const payload = editingId
        ? {
            action: "update",
            id: editingId,
            institutional_id: form.institutional_id.trim(),
            full_name: form.full_name.trim(),
            role: form.role,
            course: selected.program_name,
          }
        : {
            action: "create",
            institutional_id: form.institutional_id.trim(),
            full_name: form.full_name.trim(),
            role: form.role,
            program_id: Number(form.program_id),
            ...(form.role === "student"
              ? {
                  batch_id: Number(form.batch_id),
                  academic_level_id: Number(form.academic_level_id),
                }
              : {}),
          };

      const data = await apiRequest(`${API_URL}/admin/records.php`, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Preserve the success message while resetting the form.
      setMessage(data.message || "Record saved successfully.");
      setError("");
      resetForm({ clearMessages: false });

      await loadRecords(false);
    } catch (err) {
      setError(err.message || "Unable to save the record.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(record) {
    const nextStatus = Number(record.is_active) === 1 ? 0 : 1;

    const confirmed = window.confirm(
      `${nextStatus === 1 ? "Activate" : "Deactivate"} ${record.full_name}?`
    );

    if (!confirmed) return;

    setChangingId(record.id);
    setMessage("");
    setError("");

    try {
      const data = await apiRequest(`${API_URL}/admin/records.php`, {
        method: "POST",
        body: JSON.stringify({
          action: "status",
          id: Number(record.id),
          is_active: nextStatus,
        }),
      });

      setMessage(data.message || "Record status updated.");
      await loadRecords(false);
    } catch (err) {
      setError(err.message || "Unable to update record status.");
    } finally {
      setChangingId(null);
    }
  }

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return records.filter((record) => {
      const matchesSearch =
        !query ||
        [
          record.institutional_id,
          record.full_name,
          record.email,
          record.course,
          record.batch_name,
          record.academic_level_name,
        ].some((value) => String(value || "").toLowerCase().includes(query));

      const matchesRole = roleFilter === "all" || record.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && Number(record.is_active) === 1) ||
        (statusFilter === "inactive" && Number(record.is_active) === 0);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [records, search, roleFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / RECORDS_PER_PAGE)
  );

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * RECORDS_PER_PAGE;

  const paginatedRecords = filteredRecords.slice(
    startIndex,
    startIndex + RECORDS_PER_PAGE
  );

  const studentsCount = records.filter(
    (record) => record.role === "student"
  ).length;

  const teachersCount = records.filter(
    (record) => record.role === "teacher"
  ).length;

  const enrolledCount = records.filter(
    (record) =>
      record.role === "student" &&
      record.academic_level_id &&
      record.batch_id
  ).length;

  const activeCount = records.filter(
    (record) => Number(record.is_active) === 1
  ).length;

  function clearFilters() {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  return (
    <main className="min-h-full bg-slate-50/70">
      <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              Administration
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Institutional Records
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage authorized students and teachers, including each
              student's initial academic placement.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadRecords()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 sm:self-center"
          >
            <Icon name="refresh" size={17} />
            {loading ? "Refreshing..." : "Refresh records"}
          </button>
        </header>

        {message && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
          >
            <Icon name="check" size={19} />
            <p className="flex-1">{message}</p>
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss success message"
              className="rounded-md p-1 hover:bg-emerald-100"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <Icon name="alert" size={19} />
            <p className="flex-1">{error}</p>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error message"
              className="rounded-md p-1 hover:bg-red-100"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        )}

        <section
          aria-label="Institutional record summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            title="Total Records"
            value={loading ? "—" : records.length}
            subtitle={`${activeCount} currently active`}
            icon="users"
            color="blue"
          />
          <StatCard
            title="Students"
            value={loading ? "—" : studentsCount}
            subtitle="Student institutional records"
            icon="student"
            color="violet"
          />
          <StatCard
            title="Teachers"
            value={loading ? "—" : teachersCount}
            subtitle="Teacher institutional records"
            icon="teacher"
            color="emerald"
          />
          <StatCard
            title="Initially Enrolled"
            value={loading ? "—" : enrolledCount}
            subtitle="Students with batch and level"
            icon="book"
            color="amber"
          />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-700">
                <Icon name={editingId ? "edit" : "plus"} size={21} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  {editingId ? "Edit Institutional Record" : "Add Institutional Record"}
                </h2>
                <p className="mt-1 text-sm leading-5 text-slate-500">
                  {editingId
                    ? "Update the record's identity details. Existing enrollment is preserved."
                    : "Create an authorized institutional identity before the person registers."}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
            <div>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-500">
                Basic information
              </h3>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                <label className="block">
                  <span className={labelClass}>
                    Institutional ID <span className="text-red-500">*</span>
                  </span>
                  <input
                    required
                    maxLength={50}
                    value={form.institutional_id}
                    onChange={(event) =>
                      updateField("institutional_id", event.target.value)
                    }
                    placeholder="e.g. STU-101"
                    className={inputClass}
                  />
                  <span className="mt-1.5 block text-xs text-slate-400">
                    Use the ID issued by your institution.
                  </span>
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Full Name <span className="text-red-500">*</span>
                  </span>
                  <input
                    required
                    maxLength={100}
                    value={form.full_name}
                    onChange={(event) =>
                      updateField("full_name", event.target.value)
                    }
                    placeholder="Enter full name"
                    className={inputClass}
                  />
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Role <span className="text-red-500">*</span>
                  </span>
                  <select
                    required
                    value={form.role}
                    disabled={Boolean(editingId)}
                    onChange={(event) => updateField("role", event.target.value)}
                    className={inputClass}
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                  </select>
                  {editingId && (
                    <span className="mt-1.5 block text-xs text-slate-400">
                      Role cannot be changed while editing.
                    </span>
                  )}
                </label>

                <label className="block">
                  <span className={labelClass}>
                    Program <span className="text-red-500">*</span>
                  </span>
                  <select
                    required
                    value={form.program_id}
                    disabled={Boolean(editingId) || loading || programs.length === 0}
                    onChange={(event) =>
                      updateField("program_id", event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="">Select program</option>
                    {programs.map((program) => (
                      <option key={program.id} value={program.id}>
                        {program.program_name}
                      </option>
                    ))}
                  </select>
                  {!loading && programs.length === 0 && (
                    <span className="mt-1.5 block text-xs text-amber-700">
                      No active programs were returned by the API. Check Program
                      Management and refresh this page.
                    </span>
                  )}
                  {editingId && (
                    <span className="mt-1.5 block text-xs text-slate-400">
                      Program is locked to preserve the existing enrollment.
                    </span>
                  )}
                </label>
              </div>
            </div>

            {form.role === "student" && !editingId && (
              <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
                <div className="mb-4 flex items-start gap-3">
                  <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                    <Icon name="book" size={19} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">
                      Initial Academic Placement
                    </h3>
                    <p className="mt-1 text-sm leading-5 text-slate-600">
                      Choose the admission batch and starting level for the
                      student. The available options depend on the selected program.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <label className="block">
                    <span className={labelClass}>
                      Admission Batch <span className="text-red-500">*</span>
                    </span>
                    <select
                      required
                      value={form.batch_id}
                      onChange={(event) =>
                        updateField("batch_id", event.target.value)
                      }
                      disabled={!form.program_id || loading}
                      className={inputClass}
                    >
                      <option value="">
                        {!form.program_id
                          ? "Select a program first"
                          : availableBatches.length
                          ? "Select admission batch"
                          : "No active batches available"}
                      </option>
                      {availableBatches.map((batch) => (
                        <option key={batch.id} value={batch.id}>
                          {batch.batch_name} ({batch.admission_year}
                          {batch.expected_graduation_year
                            ? `–${batch.expected_graduation_year}`
                            : ""})
                        </option>
                      ))}
                    </select>
                    {!loading && form.program_id && availableBatches.length === 0 && (
                      <span className="mt-1.5 block text-xs text-amber-700">
                        Create or activate a batch for this program first.
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className={labelClass}>
                      Initial Academic Level <span className="text-red-500">*</span>
                    </span>
                    <select
                      required
                      value={form.academic_level_id}
                      onChange={(event) =>
                        updateField("academic_level_id", event.target.value)
                      }
                      disabled={!form.program_id || loading}
                      className={inputClass}
                    >
                      <option value="">
                        {!form.program_id
                          ? "Select a program first"
                          : availableLevels.length
                          ? "Select initial level"
                          : "No academic levels available"}
                      </option>
                      {availableLevels.map((level) => (
                        <option
                          key={level.id}
                          value={level.id}
                          disabled={level.is_active !== undefined && Number(level.is_active) !== 1}
                        >
                          {level.level_name}
                          {level.is_active !== undefined && Number(level.is_active) !== 1
                            ? " (Inactive)"
                            : ""}
                        </option>
                      ))}
                    </select>
                    {!loading && form.program_id && availableLevels.length === 0 && (
                      <span className="mt-1.5 block text-xs text-amber-700">
                        Create academic levels for this program first.
                      </span>
                    )}
                  </label>
                </div>

                {selectedProgram && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-white px-3.5 py-3 text-sm text-slate-600">
                    <Icon name="check" size={17} />
                    <span>Selected program:</span>
                    <span className="font-semibold text-blue-800">
                      {selectedProgram.program_name}
                    </span>
                  </div>
                )}
              </div>
            )}

            {form.role === "teacher" && !editingId && (
              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <Icon name="teacher" size={19} />
                <p className="text-sm leading-6 text-slate-600">
                  Teacher records do not require student enrollment. Subject
                  and batch assignments are managed separately.
                </p>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-slate-400">
                Fields marked with <span className="text-red-500">*</span> are required.
              </p>
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}

                <button
                  type="submit"
                  disabled={saving || loading || programs.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icon name={editingId ? "edit" : "plus"} size={17} />
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Record"
                    : "Create Record"}
                </button>
              </div>
            </div>

            {!loading && programs.length === 0 && (
              <p className="text-sm text-amber-700">
                No active programs are available. Create and activate a program
                in Program Management first.
              </p>
            )}
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                All Institutional Records
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search, filter, edit, and manage institutional access.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 sm:w-72">
                <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
                  <Icon name="search" size={18} />
                </div>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search ID, name, program..."
                  aria-label="Search institutional records"
                  className={`${inputClass} pl-10`}
                />
              </div>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!search && roleFilter === "all" && statusFilter === "all"}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Icon name="filter" size={17} />
                Clear filters
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-500">
                  Role
                </span>
                <select
                  value={roleFilter}
                  onChange={(event) => setRoleFilter(event.target.value)}
                  className={`${inputClass} min-w-40 py-2`}
                >
                  <option value="all">All roles</option>
                  <option value="student">Students</option>
                  <option value="teacher">Teachers</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-500">
                  Account status
                </span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className={`${inputClass} min-w-40 py-2`}
                >
                  <option value="all">All statuses</option>
                  <option value="active">Active</option>
                  <option value="inactive">Deactivated</option>
                </select>
              </label>
            </div>

            <p className="text-sm text-slate-600">
              {loading ? (
                "Loading records..."
              ) : (
                <>
                  Showing{" "}
                  <span className="font-bold text-slate-900">
                    {filteredRecords.length === 0 ? 0 : startIndex + 1}–
                    {Math.min(startIndex + RECORDS_PER_PAGE, filteredRecords.length)}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-slate-900">
                    {filteredRecords.length}
                  </span>{" "}
                  records
                </>
              )}
            </p>
          </div>

          {loading ? (
            <div className="space-y-3 p-5 sm:p-6">
              {[1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : filteredRecords.length === 0 ? (
            <EmptyState
              filtered={
                Boolean(search.trim()) ||
                roleFilter !== "all" ||
                statusFilter !== "all"
              }
              onReset={clearFilters}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-white text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-4 font-semibold">Institutional ID</th>
                    <th className="px-5 py-4 font-semibold">Person / Account</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Program</th>
                    <th className="px-5 py-4 font-semibold">Admission Batch</th>
                    <th className="px-5 py-4 font-semibold">Academic Level</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedRecords.map((record) => {
                    const active = Number(record.is_active) === 1;
                    const isChanging = changingId === record.id;

                    return (
                      <tr
                        key={record.id}
                        className="transition-colors hover:bg-blue-50/40"
                      >
                        <td className="px-5 py-4">
                          <span className="whitespace-nowrap rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700">
                            {record.institutional_id || "—"}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-700 ring-1 ring-blue-100">
                              {String(record.full_name || "?")
                                .trim()
                                .split(/\s+/)
                                .slice(0, 2)
                                .map((word) => word[0])
                                .join("")
                                .toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-800">
                                {record.full_name || "Unnamed"}
                              </p>
                              <p className="mt-1 max-w-52 truncate text-xs text-slate-500">
                                {record.email || "Not registered"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                              record.role === "student"
                                ? "bg-violet-50 text-violet-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {record.role === "student" ? "Student" : "Teacher"}
                          </span>
                        </td>

                        <td className="px-5 py-4 font-medium text-slate-700">
                          {record.course || "—"}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {record.role === "student"
                            ? record.batch_name || "Not assigned"
                            : "—"}
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {record.role === "student"
                            ? record.academic_level_name || "Not assigned"
                            : "—"}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge active={active} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(record)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                            >
                              <Icon name="edit" size={14} />
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={isChanging}
                              onClick={() => toggleStatus(record)}
                              className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                active
                                  ? "border border-red-100 bg-red-50 text-red-700 hover:bg-red-100"
                                  : "border border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              }`}
                            >
                              {isChanging
                                ? "Saving..."
                                : active
                                ? "Deactivate"
                                : "Activate"}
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

          {!loading && filteredRecords.length > 0 && (
            <div className="flex flex-col gap-4 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-sm text-slate-500">
                Page{" "}
                <span className="font-semibold text-slate-800">{safePage}</span>{" "}
                of{" "}
                <span className="font-semibold text-slate-800">{totalPages}</span>
                <span className="hidden sm:inline"> · 5 records per page</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1)
                  .filter(
                    (page) =>
                      page === 1 ||
                      page === totalPages ||
                      Math.abs(page - safePage) <= 1
                  )
                  .reduce((result, page, index, visiblePages) => {
                    if (index > 0 && page - visiblePages[index - 1] > 1) {
                      result.push("ellipsis-" + page);
                    }
                    result.push(page);
                    return result;
                  }, [])
                  .map((page) =>
                    typeof page === "string" ? (
                      <span
                        key={page}
                        className="px-1 text-sm text-slate-400"
                      >
                        …
                      </span>
                    ) : (
                      <button
                        key={page}
                        type="button"
                        aria-label={`Go to page ${page}`}
                        aria-current={safePage === page ? "page" : undefined}
                        onClick={() => setCurrentPage(page)}
                        className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition ${
                          safePage === page
                            ? "bg-blue-600 text-white shadow-sm"
                            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        <p className="px-1 text-xs leading-5 text-slate-400">
          Student creation includes initial enrollment. Academic promotion
          remains managed separately through Promote Students.
        </p>
      </div>
    </main>
  );
}

export default InstitutionalRecords;
