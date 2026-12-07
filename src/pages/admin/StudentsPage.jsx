
import { useEffect, useMemo, useState } from "react";

const API = "http://localhost/spas-api/api/admin/students.php";

async function fetchStudents() {
  const response = await fetch(API, {
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to load students.");
  }

  return data.students || [];
}

function StatCard({ label, value, description }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
      <p className="mt-1 text-sm text-gray-500">{description}</p>
    </div>
  );
}

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setError("");

        const data = await fetchStudents();

        if (!cancelled) setStudents(data);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load students.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !query ||
        [
          student.full_name,
          student.institutional_id,
          student.email,
          student.course,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const active = Number(student.is_active) === 1;

      const matchesStatus =
        status === "all" ||
        (status === "active" && active) ||
        (status === "inactive" && !active);

      return matchesSearch && matchesStatus;
    });
  }, [students, search, status]);

  const activeCount = students.filter(
    (student) => Number(student.is_active) === 1
  ).length;

  const inactiveCount = students.length - activeCount;

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(String(value).replace(" ", "T"));

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Student Management
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View registered students and their institutional details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Registered Students"
          value={students.length}
          description="Students with an account"
        />
        <StatCard
          label="Active Students"
          value={activeCount}
          description="Institutional records active"
        />
        <StatCard
          label="Inactive Students"
          value={inactiveCount}
          description="Institutional records inactive"
        />
      </div>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Registered Students
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredStudents.length} student(s) found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search students..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 sm:w-64"
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All students</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">
            Loading students...
          </div>
        ) : !error && filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium text-gray-700">
              No students found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : !error ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Student</th>
                  <th className="px-5 py-3 font-medium">College ID</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Course</th>
                  <th className="px-5 py-3 font-medium">Registered</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map((student) => {
                  const active = Number(student.is_active) === 1;

                  return (
                    <tr
                      key={student.user_id}
                      className="hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                        {student.full_name}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {student.institutional_id}
                      </td>
                      <td className="px-5 py-4 text-gray-600">
                        {student.email}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {student.course || "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                        {formatDate(student.registered_at)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {active ? "Active" : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </div>
  );
}
