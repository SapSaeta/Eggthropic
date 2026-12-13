"use client";
import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { fechaLocal, marcarHecha } from "@/lib/ruta-store";
import type { Course } from "@/lib/eggs";
import { useProgress } from "@/components/architect/progress";
import { mergePersonal, usePersonal } from "./store";

import { organize, type Tray, LIMIT } from "./trays";
type FileData = {
  trays?: Tray[];
  format: "eggthropic-1";
  courses: Course[];
  dates: Record<string, string>;
  notes: Record<string, string>;
};
function validate(raw: FileData) {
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

export function Backup({
  catalog,
  dates,
}: {
  catalog: Course[];
  dates: Record<string, string>;
}) {
  const { courses, notes, trays } = usePersonal();
  const progress = useProgress();
  const [status, setStatus] = useState("");
  function download() {
    const data: FileData = {
      format: "eggthropic-1",
      courses,
      dates,
      notes,
      trays,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "mis-eggs-" + fechaLocal(new Date()) + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  async function restore(file: File) {
    try {
      if (file.size > 5 * 1024 * 1024) throw Error();
      const data = validate(JSON.parse(await file.text()));
      const added = data.courses.filter(
        (c) => !courses.some((old) => old.id === c.id),
      );
      const merged = [...catalog, ...courses, ...added];
      const units = new Set(merged.flatMap((c) => c.units.map((u) => u.id)));
      const extra = Object.entries(data.dates).filter(
        ([id]) => units.has(id) && !Object.hasOwn(dates, id),
      );
      const imported = Object.fromEntries(
        Object.entries(data.notes).filter(([id]) =>
          merged.some((c) => c.id === id),
        ),
      );
      for (const [id, date] of extra) {
        if (id.startsWith("ruta-")) marcarHecha(id.slice(5), date);
        if (id.startsWith("case-")) progress.mark(id.slice(5), true);
      }
      // Existing local folders take precedence. Carry across new and empty folders.
      const layout =
        trays || data.trays
          ? organize(merged, [...(trays ?? []), ...(data.trays ?? [])])
          : undefined;
      mergePersonal(
        added,
        imported,
        Object.fromEntries(extra.filter(([id]) => !id.startsWith("ruta-"))),
        layout,
      );
      setStatus(
        "Importación completada. " +
          added.length +
          " EGGs nuevos y " +
          extra.length +
          " actividades recuperadas.",
      );
    } catch {
      setStatus(
        "No se pudo leer la copia. Selecciona un JSON de Eggthropic de hasta 5 MB.",
      );
    }
  }
  return (
    <details className="mt-6 rounded-xl border border-paper-line p-4 bg-paper-card">
      <summary className="cursor-pointer font-semibold">
        Copia de seguridad y cambio de dispositivo
      </summary>
      <p className="my-3 text-sm text-ink-soft">
        El archivo incluye tus hueveras, EGGs, apuntes, fechas y actividades
        completadas. Al importar se conservan los apuntes y el progreso locales.
        Las respuestas de los cuestionarios, el perfil del CV y los audios
        quedan fuera.
      </p>
      <div className="flex flex-wrap gap-3">
        <button className="go" onClick={download}>
          <Download size={16} />
          Exportar copia
        </button>
        <label className="go alt focus-within:ring-2">
          <Upload size={16} />
          Importar copia
          <input
            className="sr-only"
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void restore(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <div className="mt-3 text-sm" role="status">
        {status}
      </div>
    </details>
  );
}
