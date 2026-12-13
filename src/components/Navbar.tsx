"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import {
  LayoutGrid,
  History,
  FlaskConical,
  BookOpen,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
const links = [
  { href: "/", label: "Mis EGGs", Icon: LayoutGrid },
  { href: "/historial", label: "Historial", Icon: History },
  { href: "/live", label: "Live Lab", Icon: FlaskConical },
];
const archive = [
  ["Claude Architect", "/architect"],
  ["Mi ruta SAP", "/ruta"],
  ["SAP Lab", "/sap"],
  ["Artefactos", "/artefactos"],
  ["Experimentos", "/experiments"],
  ["Notas", "/experiments?view=notes"],
  ["Sobre el lab", "/about"],
];
export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const item =
    "flex items-center px-3 py-2.5 rounded-xl font-semibold text-sm gap-2 hover:bg-[#eff3e8] aria-[current]:bg-[#e5f0e2] aria-[current]:text-[#24583d] transition-colors";
  return (
    <nav
      ref={ref}
      className="sticky top-0 z-50 bg-[#fffdf7]/95 backdrop-blur-md text-[#234535] border-b border-[#2548371c]"
    >
      <div className="max-w-[1120px] px-4 md:px-[30px] mx-auto flex items-center justify-between min-h-16 relative">
        <Link
          href="/"
          className="flex items-center gap-2 text-[24px] font-extrabold tracking-[-.055em]"
          onClick={() => setOpen(false)}
        >
          <svg width="35" height="42" viewBox="0 0 36 42" aria-hidden>
            <path
              d="M18 3C10 3 2 17 2 24a16 15 0 0032 0C34 17 26 3 18 3Z"
              fill="#fffdf3"
              stroke="#264838"
              strokeWidth="2.7"
            />
            <circle cx="18" cy="24" r="10" fill="#ffbf3e" />
            <path
              d="M13 21l.1-.1M23 21l.1-.1M15 26q3 4 6 0"
              fill="none"
              stroke="#573b1d"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          Eggthropic
        </Link>
        <div className="hidden md:flex gap-2">
          {links.map(({ href, label, Icon }) => (
            <Link
              className={item}
              href={href}
              key={href}
              aria-current={path === href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              <Icon size={17} />
              {label}
            </Link>
          ))}
        </div>
        <button
          className={item + " cursor-pointer"}
          aria-expanded={open}
          aria-label="Biblioteca y navegación"
          onClick={() => setOpen(!open)}
        >
          <BookOpen className="hidden md:block" size={17} />
          <span className="hidden md:inline">Biblioteca</span>
          <ChevronDown size={16} className="hidden md:block" />
          {open ? <X className="md:hidden" /> : <Menu className="md:hidden" />}
        </button>
        {open && (
          <div className="absolute top-full right-4 md:right-8 p-2 rounded-xl bg-[#fffdf7] shadow-xl border border-paper-line w-56 max-h-[75dvh] overflow-auto">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={item + " md:hidden"}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
            {archive.map(([name, href]) => (
              <Link
                key={href}
                className={item}
                href={href}
                onClick={() => setOpen(false)}
              >
                {name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
