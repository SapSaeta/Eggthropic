"use client";
import { BrandMark } from "./BrandMark";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { UserRound, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
const links = [
  { href: "/aprende", label: "Cursos" },
  { href: "/", label: "Mi colección" },
  { href: "/historial", label: "Historial" },
  { href: "/live", label: "Live Lab" },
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
  return (
    <nav
      ref={ref}
      aria-label="Principal"
      className="sticky top-0 z-50 bg-[#fafaf8]/95 text-ink backdrop-blur-md border-b border-paper-line"
    >
      <div className="max-w-[1200px] px-4 md:px-[30px] mx-auto flex items-center justify-between min-h-[76px] relative gap-2">
        <div className="flex items-center gap-2">
          <Link
            className="site-brand"
            href="/"
            aria-label="Inicio de Eggthropic"
            onClick={() => setOpen(false)}
          >
            <BrandMark height={37} />
          </Link>
          <div className="leading-none">
            <Link
              href="/"
              className="editorial text-[19px] sm:text-[22px] font-bold tracking-[-.05em]"
              onClick={() => setOpen(false)}
            >
              Eggthropic
            </Link>
            <a
              href="https://www.saetaia.com/"
              className="mt-1 flex items-center gap-1 w-fit text-xs tracking-normal hover:underline underline-offset-2"
            >
              <span className="text-ink-soft">by</span>
              <Image
                src="/saetaia-icon.svg"
                alt=""
                width={20}
                height={20}
                unoptimized
              />
              <span className="editorial text-[14.4px] leading-none font-bold tracking-tight">
                Saeta<span className="text-teja">IA</span>
              </span>
            </a>
          </div>
        </div>
        <div className="hidden lg:flex gap-3">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="site-link"
              aria-current={
                path === href || path.startsWith(href + "/")
                  ? "page"
                  : undefined
              }
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <button
            type="button"
            className="site-link cursor-pointer"
            aria-expanded={open}
            aria-controls="library-menu"
            onClick={() => setOpen(!open)}
          >
            Biblioteca <ChevronDown size={15} />
          </button>
        </div>
        <div className="flex gap-2 items-center">
          <Link
            href="/cuenta"
            aria-label="Mi cuenta"
            onClick={() => setOpen(false)}
            className="inline-flex items-center gap-2 rounded-lg py-2.5 px-3 sm:px-4 text-sm bg-ink font-bold text-white transition-colors hover:bg-teja"
          >
            <UserRound size={17} />
            <span className="hidden min-[380px]:inline">Mi cuenta</span>
          </Link>
          <button
            type="button"
            className="p-2 cursor-pointer lg:hidden"
            aria-label="Biblioteca y navegación"
            aria-controls="library-menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <div
            id="library-menu"
            className="site-menu absolute top-full right-4 md:right-8 p-2 rounded-xl bg-white shadow-xl border border-paper-line w-64 max-h-[75dvh] overflow-auto"
          >
            <div className="lg:hidden border-b border-paper-line">
              {links.map(({ href, label }) => (
                <Link
                  className="site-link"
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ))}
            </div>
            {archive.map(([name, href]) => (
              <Link
                key={href}
                href={href}
                className="site-link"
                onClick={() => setOpen(false)}
              >
                {name}
              </Link>
            ))}
            <a className="site-link text-joule" href="https://www.saetaia.com/">
              Volver a SaetaIA <ArrowUpRight size={16} />
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}
