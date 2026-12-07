export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-white">SPAS</p>
          <p className="mt-1 text-sm text-slate-500">
            Student Performance Analytics System
          </p>
        </div>

        <div className="text-sm text-slate-500">
          © {new Date().getFullYear()} SPAS. All rights reserved.
        </div>
      </div>
    </footer>
  );
}