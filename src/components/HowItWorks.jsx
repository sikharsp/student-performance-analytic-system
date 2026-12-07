const steps = [
  {
    number: "01",
    title: "Collect Data",
    description:
      "Store student information, courses, attendance, assignments, marks and examination results.",
  },
  {
    number: "02",
    title: "Analyze",
    description:
      "Calculate GPA, performance levels and academic trends using structured data.",
  },
  {
    number: "03",
    title: "Identify Trends",
    description:
      "Find weak subjects and identify students whose performance is improving or declining.",
  },
  {
    number: "04",
    title: "Predict & Report",
    description:
      "Use performance data for prediction and generate useful academic reports.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-950 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-400">
            How It Works
          </p>

          <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
            From Academic Data to Useful Insights
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-4">
          {steps.map((step) => (
            <div key={step.number} className="relative">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <span className="text-sm font-bold text-blue-500">
                  {step.number}
                </span>

                <h3 className="mt-4 text-xl font-semibold text-white">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}