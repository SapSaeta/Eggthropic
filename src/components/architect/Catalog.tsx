"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Workflow,
  Wrench,
  Terminal,
  Braces,
  Layers,
  Blocks,
  GraduationCap,
  Search,
  CheckCircle2,
  FlaskConical,
} from "lucide-react";
import type { Topic, Practice } from "@/lib/architect/course";
import { useProgress } from "./progress";

type Outline = Pick<Topic, "slug" | "title" | "summary" | "weight"> & {
  cases: (Pick<Practice, "id" | "title" | "simulator"> & {
    keywords: string;
  })[];
};
const icons = [
  BookOpen,
  Workflow,
  Wrench,
  Terminal,
  Braces,
  Layers,
  Blocks,
  GraduationCap,
];
function normalize(s: string) {
  return s
    .trim()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export function Catalog({ topics }: { topics: Outline[] }) {
  const { done, temporary } = useProgress();
  const [query, setQuery] = useState("");
  const [onlyLabs, setOnlyLabs] = useState(false);
  const all = topics.flatMap((t) => t.cases.map((c) => ({ ...c, topic: t })));
  const count = all.filter((c) => done.has(c.id)).length;
  const next = all.find((c) => !done.has(c.id));
  const results = all.filter(
    (c) =>
      (!onlyLabs || c.simulator) &&
      normalize([c.id, c.title, c.topic.title, c.keywords].join(" ")).includes(
        normalize(query),
      ),
  );
  return (
    <>
      <div className="flex justify-between gap-3 flex-wrap items-center mb-5 text-sm font-semibold">
        <Link href="/#egg-architect" className="text-teja-dark">
          ← Mi EGG
        </Link>
        <Link
          href="/live"
          className="flex gap-2 items-center text-egg-400 bg-egg-200 hover:text-white rounded-xl px-4 py-2"
        >
          <FlaskConical size={16} />
          Live Lab · Comparar tokens
          <ArrowRight size={15} />
        </Link>
      </div>
      <header className="grid gap-7 md:grid-cols-[1.65fr_1fr] items-center">
        <div>
          <p className="text-teja-dark uppercase text-xs font-mono tracking-[.15em] font-semibold">
            Laboratorio de certificación · CCAR-F
          </p>
          <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[3.25rem] font-semibold leading-[1.05] tracking-[-.05em]">
            Claude Certified Architect
            <br />
            <em className="not-italic font-medium text-teja-dark">
              Foundations
            </em>
          </h1>
          <p className="mt-4 max-w-xl text-ink-soft leading-relaxed">
            Elige un tema, escucha tu pódcast y prueba qué pasa cuando cambias
            una decisión de arquitectura.
          </p>
        </div>
        <section className="bg-paper-card border border-paper-line rounded-xl p-6 text-ink">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-medium">Tu progreso</h2>
            <span className="text-egg-400 font-mono text-sm">
              {count} / {all.length} casos
            </span>
          </div>
          <div className="mt-3 flex gap-1" aria-hidden>
            {topics.map((t) => (
              <div
                key={t.slug}
                className="bg-white/20 h-1.5 rounded-full overflow-hidden"
                style={{ flex: t.cases.length }}
              >
                <div
                  className="h-full bg-egg-400"
                  style={{
                    width:
                      (100 * t.cases.filter((c) => done.has(c.id)).length) /
                        t.cases.length +
                      "%",
                  }}
                />
              </div>
            ))}
          </div>
          <p className="my-4 text-sm text-ink-soft">
            {next ? next.title : "Has resuelto todos los casos."}
          </p>
          <Link
            className="rounded-lg bg-egg-400 text-[#08241f] text-sm px-4 py-3 font-semibold flex items-center justify-between hover:bg-egg-300"
            href={
              next
                ? "/architect/" + next.topic.slug + "#" + next.id
                : "/architect/" + topics[topics.length - 1].slug
            }
          >
            {!next
              ? "Volver al repaso"
              : count
                ? "Continuar práctica"
                : "Empezar el primer caso"}
            <ArrowRight size={17} />
          </Link>
          <p className="mt-3 text-xs text-ink-soft">
            {temporary
              ? "Progreso temporal en esta pestaña"
              : "Progreso guardado en este navegador"}
          </p>
        </section>
      </header>
      <div className="flex flex-wrap gap-3 justify-between mt-10 mb-4 items-center">
        <h2 className="font-semibold text-2xl tracking-tight">
          Temario práctico
        </h2>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <label className="flex flex-1 items-center rounded-lg border border-paper-line bg-paper-card gap-2 px-3 py-2 focus-within:ring-2 focus-within:ring-egg-400">
            <Search size={16} aria-hidden />
            <input
              type="search"
              className="min-w-0 w-full outline-none text-sm"
              placeholder="Buscar un concepto…"
              aria-label="Buscar concepto o número"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button
            aria-pressed={onlyLabs}
            className="flex items-center gap-2 cursor-pointer text-sm rounded-lg border border-paper-line px-3 py-2 aria-pressed:bg-[#195548] aria-pressed:text-white hover:border-ink"
            onClick={() => setOnlyLabs(!onlyLabs)}
          >
            <FlaskConical size={16} />
            Simuladores
          </button>
        </div>
      </div>
      {onlyLabs || normalize(query) ? (
        <div className="rounded-xl glass divide-y divide-paper-line">
          <div role="status" className="flex justify-between gap-3 p-4 text-sm">
            {results.length} {results.length === 1 ? "resultado" : "resultados"}{" "}
            <button
              className="cursor-pointer text-teja-dark underline"
              onClick={() => {
                setOnlyLabs(false);
                setQuery("");
              }}
            >
              Ver todo
            </button>
          </div>
          {results.map((c) => (
            <Link
              className="flex gap-4 items-center p-4 hover:bg-egg-50"
              href={"/architect/" + c.topic.slug + "#" + c.id}
              key={c.id}
            >
              <span className="font-mono text-teja-dark">{c.id}</span>
              <div className="flex-1">
                <h3 className="font-semibold">{c.title}</h3>
                <span className="text-sm text-ink-soft">{c.topic.title}</span>
              </div>
              {done.has(c.id) && (
                <CheckCircle2 aria-label="Resuelto" size={18} />
              )}
              <ArrowRight size={17} />
            </Link>
          ))}
        </div>
      ) : (
        <ol className="rounded-xl glass divide-y divide-paper-line overflow-hidden">
          {topics.map((t, i) => {
            const Icon = icons[i] ?? BookOpen;
            const solved = t.cases.filter((c) => done.has(c.id)).length;
            const first = t.cases.find((c) => !done.has(c.id)) ?? t.cases[0];
            return (
              <li key={t.slug}>
                <Link
                  className="group flex gap-3 sm:gap-5 items-center p-4 sm:p-5 hover:bg-egg-50 transition-colors"
                  href={"/architect/" + t.slug + "#" + first.id}
                >
                  <div className="hidden sm:block text-xs font-mono text-ink-soft">
                    0{i + 1}
                  </div>
                  <div
                    className={
                      "rounded-xl p-2.5 sm:p-3 " +
                      (t.weight ? "bg-egg-200" : "bg-paper-deep")
                    }
                  >
                    <Icon size={21} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      <h3 className="font-semibold text-lg leading-6 tracking-tight group-hover:text-teja-dark">
                        {t.title}
                      </h3>
                      {t.weight && (
                        <span className="text-xs font-mono text-teja-dark">
                          D{i} · {t.weight} %
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-ink-soft leading-5">
                      {t.summary}
                    </p>
                    <p className="mt-2 text-xs text-ink-soft sm:hidden">
                      {solved}/{t.cases.length} resueltos
                    </p>
                  </div>
                  <span className="text-ink-soft text-sm hidden sm:block">
                    {solved} / {t.cases.length} resueltos
                  </span>
                  {solved === t.cases.length ? (
                    <CheckCircle2 className="text-emerald-300" size={20} />
                  ) : (
                    <ArrowUpRight
                      size={20}
                      className="group-hover:text-teja-dark"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
