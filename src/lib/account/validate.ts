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
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
export function validate(raw: FileData) {
  const validText = (s: string) => typeof s === "string" && s.trim().length > 0;
  if (
    raw?.format !== "eggthropic-1" ||
    !Array.isArray(raw.courses) ||
    !isRecord(raw.dates) ||
    !isRecord(raw.notes)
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
  if (data.eggs !== undefined)
    validate({ ...JSON.parse(data.eggs), format: "eggthropic-1" });
  if (data.ruta !== undefined) {
    const r = JSON.parse(data.ruta);
    if (
      !isRecord(r) ||
      typeof r.base !== "string" ||
      Object.keys(r).some(
        (k) => !["quiz", "hechas", "pasos", "base"].includes(k),
      )
    )
      throw Error();
    if (
      !isRecord(r.quiz) ||
      !isRecord(r.hechas) ||
      !isRecord(r.pasos) ||
      Object.values(r.quiz).some((v) => !Number.isInteger(v)) ||
      Object.values(r.hechas).some(
        (v) => typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v),
      ) ||
      Object.values(r.pasos).some((v) => typeof v !== "boolean")
    )
      throw Error();
  }
  return data;
}
