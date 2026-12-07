
import { useEffect, useState } from "react";

export default function TeacherOverview() {
  const [teacherName, setTeacherName] = useState("Teacher");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTeacher() {
      try {
        const response = await fetch(
          "http://localhost/spas-api/api/auth/me.php",
          { credentials: "include" }
        );

        if (!response.ok) return;

        const data = await response.json();

        if (data.user?.full_name) {
          setTeacherName(data.user.full_name);
        }
      } catch (error) {
        console.error("Unable to load teacher profile:", error);
      } finally {
        setLoading(false);
      }
    }

    loadTeacher();
  }, []);

  const cards = [
    {
      title: "My Subjects",
      description: "View subjects assigned to you by the administrator.",
      path: "/teacher/subjects",
    },
    {
      title: "Marks Management",
      description: "Enter and manage marks for students in your assigned subjects.",
      path: "/teacher/marks",
    },
  ];

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm font-medium text-cyan-400">
          TEACHER DASHBOARD
        </p>

        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
          Welcome, {loading ? "..." : teacherName}
        </h1>

        <p className="mt-2 text-slate-400">
          Manage your assigned subjects and student assessments from one place.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {cards.map((card) => (
          <button
            key={card.path}
            type="button"
            onClick={() => {
              window.location.href = card.path;
            }}
            className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-left transition hover:border-cyan-400/50 hover:bg-slate-900/80"
          >
            <h2 className="text-lg font-semibold text-white">
              {card.title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {card.description}
            </p>

            <span className="mt-5 inline-block text-sm font-medium text-cyan-400">
              Open section →
            </span>
          </button>
        ))}
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <h2 className="font-semibold text-white">Getting Started</h2>

        <p className="mt-2 text-sm leading-6 text-slate-400">
          Select My Subjects to review your assignments. You can then use
          Marks Management to record student assessments for the subjects
          assigned to you.
        </p>
      </section>
    </div>
  );
}
