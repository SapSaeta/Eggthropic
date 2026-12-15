"use client";
import { useState, useSyncExternalStore, useRef, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Copy,
  FlaskConical,
  RotateCcw,
} from "lucide-react";
import type { Practice, Topic } from "@/lib/architect/course";
import { useProgress } from "./progress";
import { Podcast } from "./Podcast";
import { SimulatorPanel } from "./Simulator";

function subscribe(update: () => void) {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
}
function Case({
  item,
  complete,
  onChange,
}: {
  item: Practice;
  complete: boolean;
  onChange: (done: boolean) => void;
}) {
  const [copy, setCopy] = useState("Copiar");
  const [picked, setPicked] = useState<number>();
  const result = picked === undefined ? undefined : item.choices[picked];
  const solved = picked === item.solution;
  return (
    <>
      <div className="flex items-center justify-between gap-2 font-mono text-teja-dark text-xs uppercase tracking-wider">
        <span>Caso {item.id}</span>
        {complete && (
          <button
            className="cursor-pointer inline-flex items-center gap-1 text-ink-soft hover:underline"
            onClick={() => {
              onChange(false);
              setPicked(undefined);
            }}
          >
            <RotateCcw size={13} />
            Marcar pendiente
          </button>
        )}
      </div>
      <h2 className="mt-2 text-2xl sm:text-3xl tracking-tight font-semibold">
        {item.title}
      </h2>
      <p className="leading-7 mt-4 text-ink-soft">{item.scenario}</p>
      <div className="grid gap-2.5 mt-5">
        {item.choices.map((choice, i) => (
          <button
            key={i}
            aria-pressed={i === picked}
            onClick={() => {
              setPicked(i);
              if (i === item.solution) onChange(true);
            }}
            className={
              "cursor-pointer flex items-baseline gap-3 rounded-xl text-left p-3 sm:p-4 border text-[15px] leading-6 transition-colors " +
              (picked === i
                ? solved
                  ? "border-emerald-700 bg-emerald-950"
                  : "border-teja bg-teja-soft"
                : "border-paper-line hover:border-ink hover:bg-egg-50")
            }
          >
            <span className="text-sm font-bold font-mono">
              {String.fromCharCode(65 + i)}
            </span>
            {choice.label}
          </button>
        ))}
      </div>
      <div role="status">
        {result && (
          <div className="mt-4 leading-6 text-[15px]">
            <p
              className={
                "font-semibold " +
                (solved ? "text-emerald-300" : "text-orange-300")
              }
            >
              {solved ? "Caso resuelto" : "Prueba otra decisión"}
            </p>
            <code className="block my-2 p-3 text-sm bg-paper rounded-lg break-words">
              {result.output}
            </code>
            <p>{result.why}</p>
          </div>
        )}
      </div>
      {item.simulator && <SimulatorPanel type={item.simulator} />}
      {item.example && (
        <details className="mt-5 border border-paper-line rounded-xl p-4 bg-paper">
          <summary className="cursor-pointer text-sm font-semibold">
            Ejemplo práctico · {item.example.label}
          </summary>
          <p className="mt-3 text-sm text-ink-soft leading-6">
            {item.example.task}
          </p>
          <pre className="p-3 bg-[#080f18] text-emerald-100 text-sm whitespace-pre-wrap rounded-lg my-3 leading-6">
            {item.example.body}
          </pre>
          <button
            className="text-teja-dark inline-flex gap-1 items-center text-sm font-semibold cursor-pointer"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(item.example!.body);
                setCopy("Copiado");
              } catch {
                setCopy("Selecciona el texto para copiarlo");
              }
            }}
          >
            <Copy size={15} />
            <span aria-live="polite">{copy}</span>
          </button>
        </details>
      )}
    </>
  );
}

type Props = {
  topic: Topic;
  number: number;
  reading: string;
  nextSlug?: string;
};
export function Workshop({ topic, number, reading, nextSlug }: Props) {
  const { done, mark, temporary } = useProgress();
  const hash = useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
  const index = Math.max(
    0,
    topic.cases.findIndex((c) => c.id === hash),
  );
  const item = topic.cases[index];
  const next = topic.cases[index + 1];
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    function move() {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: "start" });
    }
    window.addEventListener("hashchange", move);
    return () => window.removeEventListener("hashchange", move);
  }, []);
  const links = [
    ["Leer la lección en Eggthropic", reading],
    topic.reference,
    topic.related,
    ...(topic.materials ?? []),
  ];
  return (
    <div className="workbench max-w-6xl mx-auto px-4 sm:px-8 py-7 sm:py-10">
      <Link
        href="/architect"
        className="text-sm inline-flex items-center gap-2 text-teja-dark hover:underline"
      >
        <ArrowLeft size={16} />
        Claude Architect · Temario
      </Link>
      <header className="mt-5 mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
          {topic.title}
        </h1>
        <span className="text-ink-soft text-sm font-mono">
          Tema {number}
          {topic.weight ? " · " + topic.weight + " % del examen" : ""}
        </span>
      </header>
      <div className="grid gap-6 lg:gap-10 md:grid-cols-[270px_minmax(0,1fr)] items-start">
        <aside className="min-w-0">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h2 className="text-sm font-semibold">Casos del tema</h2>
            <span className="font-mono text-xs">
              {topic.cases.filter((c) => done.has(c.id)).length} /{" "}
              {topic.cases.length} resueltos
            </span>
          </div>
          <div className="hidden md:grid gap-1">
            {topic.cases.map((c) => (
              <a
                key={c.id}
                aria-current={c === item ? "step" : undefined}
                href={"#" + c.id}
                className="group flex gap-2.5 items-center text-sm py-2.5 px-2.5 rounded-lg text-ink-soft hover:bg-paper-card aria-[current]:bg-egg-200 aria-[current]:text-ink aria-[current]:font-semibold"
              >
                {done.has(c.id) ? (
                  <CheckCircle2
                    size={16}
                    aria-label="Resuelto"
                    className="shrink-0 text-emerald-300"
                  />
                ) : (
                  <Circle size={15} className="shrink-0" />
                )}
                <span className="flex-1">
                  {c.id} · {c.title}
                </span>
                {c.simulator && (
                  <FlaskConical
                    size={15}
                    aria-label="Simulador"
                    className="shrink-0"
                  />
                )}
              </a>
            ))}
          </div>
          <select
            className="w-full p-3 text-sm font-semibold rounded-lg bg-paper-card border border-paper-line md:hidden"
            aria-label="Cambiar caso"
            value={item.id}
            onChange={(e) => (location.hash = e.target.value)}
          >
            {topic.cases.map((c) => (
              <option key={c.id} value={c.id}>
                {done.has(c.id) ? "✓ " : ""}
                {c.id} · {c.title}
                {c.simulator ? " · Simulador" : ""}
              </option>
            ))}
          </select>
          {temporary && (
            <p className="text-sm">
              El navegador solo permite guardar el progreso durante la sesión.
            </p>
          )}
          <Podcast audio={topic.audio} seconds={item.seconds} />
        </aside>
        <div className="min-w-0">
          <article
            className="scroll-mt-20 glass rounded-xl p-4 sm:p-7 focus:outline-none [overflow-wrap:anywhere]"
            ref={panel}
            tabIndex={-1}
          >
            <Case
              key={item.id}
              item={item}
              complete={done.has(item.id)}
              onChange={(value) => mark(item.id, value)}
            />
            <div className="flex items-center justify-between mt-6 pt-5 border-t border-paper-line gap-2 text-sm">
              {index > 0 && (
                <a
                  href={"#" + topic.cases[index - 1].id}
                  className="flex items-center gap-1 hover:underline"
                >
                  <ArrowLeft size={16} />
                  Anterior
                </a>
              )}
              {next ? (
                <a
                  href={"#" + next.id}
                  className="ml-auto bg-egg-400 text-[#08241f] rounded-lg px-3 py-3 inline-flex items-center gap-2 font-semibold hover:bg-egg-300"
                >
                  Siguiente caso
                  <ArrowRight size={16} />
                </a>
              ) : (
                <Link
                  href={nextSlug ? "/architect/" + nextSlug : "/architect"}
                  className="ml-auto bg-egg-400 text-[#08241f] rounded-lg px-3 py-3 inline-flex items-center gap-2 font-semibold hover:bg-egg-300"
                >
                  {nextSlug ? "Siguiente tema" : "Ver progreso"}
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </article>
          <div className="mt-6">
            <h2 className="flex items-center gap-2 font-semibold text-sm">
              <BookOpen size={16} />
              Para profundizar
            </h2>
            <div className="mt-3 flex flex-wrap gap-y-3 gap-x-5">
              {links.map(([label, url]) => (
                <a
                  className="text-sm text-teja-dark hover:underline inline-flex gap-1 items-center"
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {label}
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
