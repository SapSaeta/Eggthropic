"use client";
import { CheckCircle2, Circle } from "lucide-react";
import { usePersonal, record } from "./store";
import Link from "next/link";

export function ResourceCheck({ unit, egg }: { unit: string; egg: string }) {
  const { dates, temporary } = usePersonal();
  const done = !!dates[unit];
  return (
    <div className="mb-6 flex items-center justify-between flex-wrap gap-3 text-sm font-medium">
      <Link href={"/#egg-" + egg} className="hover:underline text-teja-dark">
        ← Volver a mi EGG
      </Link>
      <button
        className="flex items-center gap-2 cursor-pointer rounded-full px-4 py-2 bg-paper-card border border-paper-line aria-pressed:bg-emerald-100"
        aria-pressed={done}
        onClick={() => record(unit, !done)}
      >
        {done ? <CheckCircle2 size={17} /> : <Circle size={17} />}
        {done ? "Estudiado" : "Marcar como estudiado"}
      </button>
      {temporary && <span>Progreso temporal</span>}
    </div>
  );
}
