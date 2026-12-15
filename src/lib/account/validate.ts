import type { Course } from "@/lib/eggs";
import { LIMIT, type Tray } from "@/components/eggs/trays";
import type { Payload } from "./storage";
export type FileData = {
  trays?: Tray[];
  format: "eggthropic-1";
  courses: Course[];
  dates: Record<string, string>;
  notes: Record<string, string>;
};
export function validate(raw: FileData) {
  const validText = (s: string) => typeof s === "string" && s.trim().length > 0;
  if (
    raw?.format !== "eggthropic-1" ||
    !Array.isArray(raw.courses) ||
    !raw.dates ||
    !raw.notes
  )
    throw Error();
  const ids = new Set<string>();
  for (const c of raw.courses) {
    if (
      !/^my-[0-9a-f-]{36}$/.test(c.id) ||
      ids.has(c.id) ||
      ![c.title, c.goal, c.tray].every(validText) ||
      !Array.isArray(c.units) ||
      !c.units.length
    )
      throw Error();
    ids.add(c.id);
    for (const u of c.units) {
      if (
        !validText(u.title) ||
        !u.id.startsWith(c.id + "-") ||
        ids.has(u.id) ||
        u.kind !== "Práctica"
      )
        throw Error();
      if (
        u.href !== undefined &&
        (!validText(u.href) ||
          !u.href.startsWith("https://") ||
          new URL(u.href).protocol !== "https:")
      )
        throw Error();
      ids.add(u.id);
    }
  }
  for (const [id, d] of Object.entries(raw.dates)) {
    if (
      typeof d !== "string" ||
      (!d && !id.startsWith("case-")) ||
      (d && !/^\d{4}-\d{2}-\d{2}$/.test(d))
    )
      throw Error();
  }
  if (Object.values(raw.notes).some((n) => typeof n !== "string"))
    throw Error();
  if (
    raw.trays !== undefined &&
    (!Array.isArray(raw.trays) ||
      raw.trays.some(
        (t) =>
          !validText(t.name) ||
          !Array.isArray(t.ids) ||
          t.ids.length > LIMIT ||
          t.ids.some((id) => !validText(id)),
      ))
  )
    throw Error();
  return raw;
}

export function validatePayload(data: Payload) {
  if (!data || typeof data !== "object" || Array.isArray(data)) throw Error();
  for (const [key, value] of Object.entries(data)) {
    if (
      typeof value !== "string" ||
      !["eggs", "ruta", "architect"].includes(key)
    )
      throw Error();
  }
  if (data.eggs) validate({ ...JSON.parse(data.eggs), format: "eggthropic-1" });
  if (data.ruta) {
    const r = JSON.parse(data.ruta);
    if (
      !r ||
      Object.keys(r).some(
        (k) => !["quiz", "hechas", "pasos", "base"].includes(k),
      )
    )
      throw Error();
    for (const key of ["quiz", "hechas", "pasos"])
      if (!r[key] || typeof r[key] !== "object" || Array.isArray(r[key]))
        throw Error();
  }
  return data;
}
