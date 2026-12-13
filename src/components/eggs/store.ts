"use client";
import { useSyncExternalStore } from "react";
import type { Course } from "@/lib/eggs";
import { fechaLocal } from "@/lib/ruta-store";

type Personal = {
  courses: Course[];
  dates: Record<string, string>;
  notes: Record<string, string>;
};
const key = "eggthropic:eggs:v1";
const initial: Personal = { courses: [], dates: {}, notes: {} };
let session: Personal | undefined;
let cached: Personal = initial;
let previous: string | null = null;
function snapshot(): Personal {
  if (session) return session;
  try {
    const raw = localStorage.getItem(key);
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
    localStorage.setItem(key, JSON.stringify(value));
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
export function addCourse(course: Course) {
  save({ courses: [...snapshot().courses, course] });
}
export function usePersonal() {
  const data = useSyncExternalStore(watch, snapshot, () => initial);
  return { ...data, temporary: !!session };
}
