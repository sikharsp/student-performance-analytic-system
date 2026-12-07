const features = [
  {
    icon: "📊",
    title: "Performance Analytics",
    description:
      "Analyze academic results, GPA, marks and overall student performance.",
  },
  {
    icon: "📈",
    title: "Trend Analysis",
    description:
      "Track performance over time and identify improving or declining trends.",
  },
  {
    icon: "🎯",
    title: "Performance Prediction",
    description:
      "Use historical academic data to estimate future performance.",
  },
  {
    icon: "📝",
    title: "Attendance Analysis",
    description:
      "Monitor attendance and understand its relationship with academic performance.",
  },
  {
    icon: "📚",
    title: "Academic Records",
    description:
      "Manage courses, assignments, internal marks, examinations and results.",
  },
  {
    icon: "📄",
    title: "Reports",
    description:
      "Generate useful academic reports for students, teachers and administrators.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-slate-900 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
            Features
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            Everything You Need to Understand Performance
          </h2>

          <p className="mt-4 text-slate-400">
            SPAS brings important academic information together and turns it
            into meaningful performance insights.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-800 bg-slate-950 p-7 transition hover:-translate-y-1 hover:border-blue-500/40"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl">
                {feature.icon}
              </div>

              <h3 className="mt-5 text-xl font-semibold text-white">
                {feature.title}
              </h3>

              <p className="mt-3 leading-7 text-slate-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}