"use client";
import { BrandMark } from "./BrandMark";
import { Sora } from "next/font/google";
import Image from "next/image";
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

const sora = Sora({ subsets: ["latin"], weight: "700" });

const links = [
  { href: "/", label: "Colección", Icon: LayoutGrid },
  { href: "/aprende", label: "Aprende", Icon: BookOpen },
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
    "flex items-center px-3 py-2.5 rounded-md font-medium text-sm gap-2 text-[#aeb9ca] hover:bg-[#1b2431] hover:text-white aria-[current]:bg-[#14312f] aria-[current]:text-[#69eed1] transition-colors";
  return (
    <nav
      data-collection={path === "/"}
      ref={ref}
      className="sticky top-0 z-50 bg-[#0b1017]/95 backdrop-blur-md text-[#f2f6ff] border-b border-[#252f3c]"
    >
      <div className="max-w-[1200px] px-4 md:px-[30px] mx-auto flex items-center justify-between min-h-16 relative">
        <Link
          href="/"
          className="flex items-center gap-2 text-[22px] font-semibold tracking-[-.04em]"
          onClick={() => setOpen(false)}
        >
          <BrandMark />
          <span className="leading-none">
            Eggthropic
            <small className="mt-0.5 flex items-center gap-1 text-xs font-medium tracking-normal">
              <span className="opacity-75">by</span>
              <Image src="/saetaia-icon.svg" alt="" width={20} height={20} unoptimized />
              <span
                className={`${sora.className} text-[14.4px] leading-none tracking-tight text-[color:var(--saeta-ink,#FCF8EF)]`}
              >
                Saeta<span className="text-[color:var(--saeta-accent,#F2A477)]">IA</span>
              </span>
            </small>
          </span>
        </Link>
        <div className="hidden lg:flex gap-2">
          {links.map(({ href, label, Icon }) => (
            <Link
              className={item}
              href={href}
              key={href}
              aria-current={path === href || path.startsWith(href+"/") ? "page" : undefined}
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
          <div className="absolute top-full right-4 md:right-8 p-2 rounded-xl bg-[#101722] shadow-xl border border-[#313d4d] w-56 max-h-[75dvh] overflow-auto">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={item + " lg:hidden"}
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
