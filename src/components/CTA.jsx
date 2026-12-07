export default function CTA() {
  return (
    <section id="contact" className="bg-slate-950 py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="overflow-hidden rounded-3xl border border-blue-500/20 bg-blue-600 px-8 py-14 text-center shadow-2xl shadow-blue-950/30 sm:px-14">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to Understand Student Performance?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-blue-100">
            Bring academic data together, analyze performance and turn
            information into meaningful insights.
          </p>

          <a
            href="/register"
            className="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
          >
            Create Account
          </a>
        </div>
      </div>
    </section>
  );
}
