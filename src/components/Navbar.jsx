import { useState } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <a href="#home" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold text-white shadow-lg shadow-blue-600/20">
            S
          </div>

          <div>
            <h1 className="text-lg font-bold text-white">SPAS</h1>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">
              Student Performance Analytics
            </p>
          </div>
        </a>

        {/* Desktop Menu */}
        <div className="hidden items-center gap-8 md:flex">
          <a
            href="#home"
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            Home
          </a>

          <a
            href="#features"
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Features
          </a>

          <a
            href="#how-it-works"
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            How It Works
          </a>

          <a
            href="#about"
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            About
          </a>

          <a
            href="#contact"
            className="text-sm font-medium text-slate-300 transition hover:text-white"
          >
            Contact
          </a>

          <Link
            to="/login"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
          >
            Login
          </Link>
        </div>

        {/* Mobile Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg border border-slate-700 p-2 text-slate-300 md:hidden"
        >
          {isOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="border-t border-slate-800 bg-slate-950 px-6 py-5 md:hidden">
          <div className="flex flex-col gap-4">
            <a
              href="#home"
              onClick={() => setIsOpen(false)}
              className="text-slate-300"
            >
              Home
            </a>

            <a
              href="#features"
              onClick={() => setIsOpen(false)}
              className="text-slate-300"
            >
              Features
            </a>

            <a
              href="#how-it-works"
              onClick={() => setIsOpen(false)}
              className="text-slate-300"
            >
              How It Works
            </a>

            <a
              href="#about"
              onClick={() => setIsOpen(false)}
              className="text-slate-300"
            >
              About
            </a>

            <a
              href="#contact"
              onClick={() => setIsOpen(false)}
              className="text-slate-300"
            >
              Contact
            </a>

            <a
              href="/login"
              className="rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold text-white"
            >
              Login
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
