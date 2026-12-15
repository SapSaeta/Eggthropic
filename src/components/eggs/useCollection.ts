"use client";
import type { Course } from "@/lib/eggs";
import { useRuta } from "@/lib/ruta-store";
import { useProgress } from "@/components/architect/progress";
import { usePersonal } from "./store";
import { organize } from "./trays";
export function useCollection(catalog: Course[]) {
  const ruta = useRuta();
  const architect = useProgress();
  const personal = usePersonal();
  const dates: Record<string, string> = { ...personal.dates };
  for (const [id, date] of Object.entries(ruta.hechas))
    dates["ruta-" + id] = date;
  // Existing case progress predates the history. Never invent completion dates.
  for (const id of Object.keys(dates)) {
    if (id.startsWith("case-") && !architect.done.has(id.slice(5)))
      delete dates[id];
  }
  for (const id of architect.done) dates["case-" + id] ??= "";
  const courses = [...catalog, ...personal.courses];
  const trays = organize(courses, personal.trays);
  const owners = new Map(
    trays.flatMap((t) => t.ids.map((id) => [id, t.name] as const)),
  );
  const eggs = courses.map((c) => {
    const done = c.units.filter((u) => Object.hasOwn(dates, u.id)).length;
    const percent =
      done === c.units.length ? 100 : Math.floor((done * 100) / c.units.length);
    return { ...c, tray: owners.get(c.id) ?? c.tray, done, percent };
  });
  return {
    trays,
    eggs,
    dates,
    notes: personal.notes,
    temporary: personal.temporary || architect.temporary,
  };
}
export type Egg = ReturnType<typeof useCollection>["eggs"][number];
