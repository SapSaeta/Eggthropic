"use client";
import { keys, readProgress, writeProgress } from "@/lib/account/storage";
import { useSyncExternalStore } from "react";
import type { Course } from "@/lib/eggs";
import { fechaLocal } from "@/lib/ruta-store";

import type { Tray } from "./trays";

type Personal = {
  trays?: Tray[];
  courses: Course[];
  dates: Record<string, string>;
  notes: Record<string, string>;
};
const key = keys.eggs;
const initial: Personal = { courses: [], dates: {}, notes: {} };
let session: Personal | undefined;
let cached: Personal = initial;
let previous: string | null = null;
function snapshot(): Personal {
  if (session) return session;
  try {
    const raw = readProgress("eggs");
    if (raw === previous) return cached;
    const parsed = raw ? JSON.parse(raw) : initial;
    if (!Array.isArray(parsed.courses) || !parsed.dates || !parsed.notes)
      return initial;
    previous = raw;
    cached = parsed;
    return cached;
  } catch {
    return initial;
  }
}
function watch(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(key, update);
  };
}
function save(changes: Partial<Personal>) {
  const value = { ...snapshot(), ...changes };
  try {
    writeProgress("eggs", JSON.stringify(value));
    session = undefined;
  } catch {
    session = value;
  }
  window.dispatchEvent(new Event(key));
}
export function record(id: string, completed = true) {
  const dates = { ...snapshot().dates };
  if (completed) dates[id] ??= fechaLocal(new Date());
  else delete dates[id];
  save({ dates });
}
export function saveNote(id: string, note: string) {
  save({ notes: { ...snapshot().notes, [id]: note } });
}
export function saveTrays(trays: Tray[], course?: Course) {
  save(
    course ? { trays, courses: [...snapshot().courses, course] } : { trays },
  );
}
export function usePersonal() {
  const data = useSyncExternalStore(watch, snapshot, () => initial);
  return { ...data, temporary: !!session };
}
export function mergePersonal(
  courses: Course[],
  notes: Personal["notes"],
  dates: Personal["dates"],
  trays?: Tray[],
) {
  const current = snapshot();
  save({
    trays,
    courses: [...current.courses, ...courses],
    notes: { ...notes, ...current.notes },
    dates: { ...current.dates, ...dates },
  });
}
export function appendPractice(courseId: string, title: string, href: string) {
  const courses = snapshot().courses.map((c) =>
    c.id !== courseId
      ? c
      : {
          ...c,
          units: [
            ...c.units,
            {
              id: c.id + "-" + crypto.randomUUID(),
              title,
              href: href || undefined,
              kind: "Práctica" as const,
            },
          ],
        },
  );
  save({ courses });
}
