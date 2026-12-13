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
  courses: Pick<Course, "id" | "tray">[],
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
  for (const t of saved) {
    append(t.name);
    for (const id of t.ids) if (remaining.has(id)) append(t.name, id);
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
