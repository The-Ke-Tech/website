"use client";
import { useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight, Lock } from "lucide-react";

const PORTFOLIO_URL = "https://bensonke.vercel.app";

const links = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/media", label: "Media" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 glass">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/#home" className="font-mono text-lg font-bold grad-text">
          &lt;BensonOkoth /&gt;
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-slate-300 transition hover:text-sky-300">
              {l.label}
            </Link>
          ))}
          <a
            href={PORTFOLIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="grad-bg glow inline-flex items-center gap-1 rounded-full px-5 py-2 text-sm font-semibold text-white transition"
          >
            Portfolio <ArrowUpRight size={16} />
          </a>
          <Link href="/admin" aria-label="Admin" className="text-slate-500 transition hover:text-indigo-300">
            <Lock size={16} />
          </Link>
        </div>

        <button className="md:hidden text-slate-200" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-4 border-t border-slate-700/50 px-6 pb-6 pt-4 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-slate-300 hover:text-sky-300">
              {l.label}
            </Link>
          ))}
          <Link href="/admin" onClick={() => setOpen(false)} className="text-slate-500 hover:text-indigo-300">
            Admin
          </Link>
          <a href={PORTFOLIO_URL} target="_blank" rel="noopener noreferrer" className="grad-bg rounded-full px-5 py-2 text-center font-semibold text-white">
            Portfolio ↗
          </a>
        </div>
      )}
    </header>
  );
}