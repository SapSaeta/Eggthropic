"use client";
import Link from "next/link";
import { useState } from "react";
import type { Course } from "@/lib/eggs";
import { useCollection } from "./useCollection";
import { parseFecha } from "@/lib/ruta-store";
import { Shell } from "./Illustration";
import "./eggs.css";
import { Backup } from "./Backup";

export function Logbook({ catalog }: { catalog: Course[] }) {
  const { eggs, dates, notes, temporary } = useCollection(catalog);
  const [filter, setFilter] = useState("");
  const studied = eggs.filter((e) => e.done || notes[e.id]);
  const selected = studied.filter((e) => !filter || e.id === filter);
  const units = selected.flatMap((e) =>
    e.units
      .filter((u) => Object.hasOwn(dates, u.id))
      .map((u) => ({ ...u, egg: e, date: dates[u.id] })),
  );
  const days = Array.from(new Set(units.map((u) => u.date)))
    .sort()
    .reverse();
  return (
    <div className="logbook">
      <div className="egg-width py-10">
        <p className="egg-caption">Mi formación continua</p>
        <h1>Historial</h1>
        <div className="flex gap-4 flex-wrap items-center justify-between">
          <p>
            {units.length} actividades completadas ·{" "}
            {days.filter(Boolean).length} días con actividad registrada
          </p>
          <select
            aria-label="Filtrar por EGG"
            className="rounded-xl border border-paper-line p-3 bg-white max-w-full"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">Todos los EGGs</option>
            {studied.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
        </div>
        <Backup catalog={catalog} dates={dates} />
        {temporary && (
          <p role="alert">
            Almacenamiento temporal. Exporta una copia antes de cerrar.
          </p>
        )}
        {!studied.length && (
          <div className="rounded-2xl log-panel p-8 my-6">
            <p className="mb-4">
              Aquí verás las prácticas que completes y tus apuntes por EGG.
            </p>
            <Link className="go" href="/">
              Explorar mis EGGs
            </Link>
          </div>
        )}
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 mt-8">
          <div>
            {days.map((day) => (
              <section key={day} className="mb-6">
                <h2 className="font-bold mb-3">
                  {day
                    ? parseFecha(day).toLocaleDateString("es-ES", {
                        dateStyle: "long",
                      })
                    : "Sin fecha · progreso anterior"}
                </h2>
                <div className="divide-y divide-stone-200 rounded-xl glass">
                  {units
                    .filter((u) => u.date === day)
                    .map((u) => (
                      <a
                        className="block p-4 hover:underline"
                        key={u.id}
                        href={u.href || "/#egg-" + u.egg.id}
                      >
                        <span className="block text-xs mb-1 text-stone-600">
                          {u.egg.title} · {u.kind}
                        </span>
                        {u.title}
                      </a>
                    ))}
                </div>
              </section>
            ))}
          </div>
          <aside className="space-y-4">
            {selected.map((e) => (
              <div
                key={e.id}
                className="p-4 log-panel rounded-xl [overflow-wrap:anywhere]"
              >
                <Link
                  href={"/#egg-" + e.id}
                  className="flex items-center gap-3 hover:underline"
                >
                  <div
                    className="w-16 shrink-0"
                    data-finished={e.percent === 100}
                  >
                    <Shell id={e.id} percent={e.percent} lesson={e.lesson} />
                  </div>
                  <div>
                    <h2 className="font-bold">{e.title}</h2>
                    <p>
                      {e.percent}% · {e.done}/{e.units.length}
                    </p>
                  </div>
                </Link>
                {notes[e.id] && (
                  <p className="mt-3 whitespace-pre-wrap text-sm text-ink-soft">
                    {notes[e.id]}
                  </p>
                )}
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
