import type { Course } from "../../lib/eggs";

export type Tray = { name: string; ids: string[] };
export const LIMIT = 32;
export const fullMessage =
  "Huevera llena (32 EGGs). Elige otra o crea una nueva.";
export function capacity(n: number) {
  if (n < 0 || n > LIMIT) throw RangeError(fullMessage);
  return n <= 6 ? 6 : n <= 12 ? 12 : n <= 24 ? 24 : 32;
}
export function normalize(name: string) {
  return name.trim().normalize("NFC").toLocaleLowerCase("es");
}
export function findTray(trays: Tray[], name: string) {
  return trays.find((t) => normalize(t.name) === normalize(name));
}

// Old collections have no folders, only a name on each course. Preserve every
// course, including collections that predate the limit and need several boxes.
export function organize(
  courses: Pick<Course, "id" | "tray" | "lesson">[],
  saved: Tray[] = [],
) {
  const remaining = new Set(courses.map((c) => c.id));
  const trays: Tray[] = [];
  function append(name: string, id?: string) {
    const base = name.trim();
    let tray = findTray(trays, base);
    for (let i = 2; tray && tray.ids.length >= LIMIT && id; i++) {
      name = base.slice(0, 48) + " (" + i + ")";
      tray = findTray(trays, name);
    }
    if (!tray) {
      tray = { name: name.trim(), ids: [] };
      trays.push(tray);
    }
    if (id) {
      tray.ids.push(id);
      remaining.delete(id);
    }
  }
  // Older saves placed whole formations in two default folders. Release
  // those IDs once, leaving custom folders and later manual moves intact.
  const lessonCourses = courses.filter((c) => c.lesson);
  const known = new Set(saved.flatMap((t) => t.ids));
  const split = lessonCourses.some(
    (c) => c.lesson!.order > 1 && known.has(c.id),
  );
  const former = new Set(lessonCourses.map((c) => c.id));
  for (const t of saved) {
    const legacy =
      !split &&
      ["Formación de SaetaIA", "Certificaciones de Claude"].includes(t.name);
    const ids = legacy ? t.ids.filter((id) => !former.has(id)) : t.ids;
    if (t.ids.length && !ids.length) continue;
    append(t.name);
    for (const id of ids) if (remaining.has(id)) append(t.name, id);
  }
  for (const c of courses) if (remaining.has(c.id)) append(c.tray, c.id);
  return trays;
}

export function place(trays: Tray[], id: string, name: string) {
  const existing = findTray(trays, name);
  if (existing?.ids.includes(id)) return trays;
  if (existing && existing.ids.length >= LIMIT) throw RangeError(fullMessage);
  const updated = trays.map((t) => ({
    ...t,
    ids: t === existing ? [...t.ids, id] : t.ids.filter((old) => old !== id),
  }));
  if (!existing) updated.push({ name: name.trim(), ids: [id] });
  return updated;
}
