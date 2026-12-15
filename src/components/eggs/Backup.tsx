"use client";
import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { fechaLocal, marcarHecha } from "@/lib/ruta-store";
import type { Course } from "@/lib/eggs";
import { useProgress } from "@/components/architect/progress";
import { mergePersonal, usePersonal } from "./store";

import { organize } from "./trays";
import { type FileData, validate } from "@/lib/account/validate";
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
        El archivo incluye tus bandejas, EGGs, apuntes, fechas y actividades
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
