"use client";
import { useState } from "react";
import { FlaskConical, RotateCcw } from "lucide-react";
import type { Simulator } from "@/lib/architect/course";

const button =
  "cursor-pointer rounded-lg border border-white/30 px-3 py-2 text-sm text-left hover:border-egg-400 aria-pressed:bg-egg-400 aria-pressed:text-[#08241f]";
function Switches({
  options,
  value,
  change,
}: {
  options: string[];
  value: number;
  change: (n: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option, i) => (
        <button
          type="button"
          className={button}
          key={option}
          aria-pressed={i === value}
          onClick={() => change(i)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
function Output({ children }: { children: React.ReactNode }) {
  return (
    <pre
      aria-live="polite"
      className="font-mono text-sm whitespace-pre-wrap break-words leading-6 mt-4 text-emerald-100"
    >
      {children}
    </pre>
  );
}

function Loop() {
  const [step, setStep] = useState(0);
  const [both, setBoth] = useState(true);
  const steps = [
    "user → «¿Está pagado el pedido 42 y dónde está?»",
    "assistant · stop_reason = tool_use\n[01] pago(42)   [02] envio(42)",
    "user · tool_result 01 → pagado\n" +
      (both
        ? "       tool_result 02 → en reparto"
        : "✕ Falta el resultado de 02. Completa el mensaje antes de enviarlo."),
    "assistant · stop_reason = end_turn\n«El pedido está pagado y en reparto».",
  ];
  return (
    <>
      <p className="mb-3">
        Avanza turno a turno. Prueba a omitir el segundo resultado.
      </p>
      <label className="flex gap-2 items-center mb-3">
        <input
          type="checkbox"
          checked={both}
          onChange={() => {
            setBoth(!both);
            setStep(Math.min(2, step));
          }}
        />{" "}
        Incluir el estado del envío
      </label>
      <div className="flex gap-2">
        <button
          className={button + " disabled:opacity-50"}
          disabled={step === 3 || (!both && step === 2)}
          onClick={() => setStep(step + 1)}
        >
          {
            [
              "Consultar al modelo",
              "Ejecutar herramientas",
              "Enviar resultados",
              "Turno cerrado",
            ][step]
          }
        </button>
        <button
          className={button}
          onClick={() => {
            setBoth(true);
            setStep(0);
          }}
          aria-label="Reiniciar simulación"
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <Output>{steps.slice(0, step + 1).join("\n\n")}</Output>
    </>
  );
}

function Errors() {
  const [i, change] = useState(0);
  const errors = [
    [
      "Timeout",
      "transient",
      "Se agotó el tiempo. Reintenta la lectura con un límite.",
    ],
    [
      "ID incorrecto",
      "validation",
      "Corrige el identificador antes de repetir.",
    ],
    [
      "Sin acceso",
      "permission",
      "Detén la consulta y solicita el permiso adecuado.",
    ],
    [
      "Plazo vencido",
      "business",
      "Explica el plazo y ofrece revisión si corresponde.",
    ],
    ["Sin pedidos", "", "Consulta correcta. Devuelve cero coincidencias."],
  ];
  const [, category, message] = errors[i];
  const result = category
    ? {
        isError: true,
        content: [{ type: "text", text: message }],
        structuredContent: {
          errorCategory: category,
          isRetryable: category === "transient",
        },
      }
    : { isError: false, content: [{ type: "text", text: "[]" }] };
  return (
    <>
      <p className="mb-3">
        Cambia la respuesta del servicio y observa el resultado MCP.
      </p>
      <Switches options={errors.map((e) => e[0])} value={i} change={change} />
      <Output>{JSON.stringify(result, null, 2)}</Output>
    </>
  );
}

function Paths() {
  const [i, change] = useState(0);
  const rules = ["**/*.test.ts", "src/**/*.ts", "tests/**/*.ts"];
  const files = [
    "src/pay/net.test.ts",
    "src/pay/net.ts",
    "tests/unit.test.ts",
    "docs/uso.md",
  ];
  return (
    <>
      <p className="mb-3">
        Elige el patrón de una regla en .claude/rules/pruebas.md.
      </p>
      <Switches options={rules} value={i} change={change} />
      <Output>
        {'---\npaths: ["' +
          rules[i] +
          '"]\n---\n\n' +
          files
            .map((f) => {
              const match =
                i === 0
                  ? f.endsWith(".test.ts")
                  : f.startsWith(i === 1 ? "src/" : "tests/") &&
                    f.endsWith(".ts");
              return (match ? "✓ Activa   " : "· Inactiva ") + f;
            })
            .join("\n")}
      </Output>
    </>
  );
}

function Invoice() {
  const [raw, setRaw] = useState('{"base":100,"iva":21,"total":120}');
  function validate() {
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      return "✕ Sintaxis JSON incorrecta. Revisa las comas y las comillas.";
    }
    const fields = ["base", "iva", "total"];
    if (
      !data ||
      typeof data !== "object" ||
      Object.keys(data).length !== 3 ||
      fields.some((k) => !Number.isFinite(data[k]))
    )
      return "✕ Esquema inválido. Se esperan solo base, iva y total como números.";
    const cents = fields.map((k) => Math.round(data[k] * 100));
    if (
      cents.some(
        (v, i) => !Number.isSafeInteger(v) || v / 100 !== data[fields[i]],
      )
    )
      return "Usa importes en euros de hasta dos decimales dentro del rango seguro.";
    const diff = cents[0] + cents[1] - cents[2];
    return (
      "✓ Esquema válido\n" +
      (diff === 0
        ? "✓ La suma cuadra. Contrasta los importes con el original."
        : "✕ Diferencia de " +
          (Math.abs(diff) / 100).toLocaleString("es-ES", {
            minimumFractionDigits: 2,
          }) +
          " €. Vuelve a leer la fuente.")
    );
  }
  return (
    <>
      <label>
        Modifica el JSON de esta factura sin descuentos (euros).
        <textarea
          spellCheck={false}
          rows={2}
          className="block my-3 p-3 font-mono text-sm rounded-lg border border-white/30 bg-black/20 w-full"
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
        />
      </label>
      <Switches
        options={["Descuadre", "Falta el IVA", "Cuadra"]}
        value={-1}
        change={(i) =>
          setRaw(
            [
              '{"base":100,"iva":21,"total":120}',
              '{"base":100,"total":121}',
              '{"base":100,"iva":21,"total":121}',
            ][i],
          )
        }
      />
      <Output>{validate()}</Output>
    </>
  );
}

function Context() {
  const [selected, setSelected] = useState([1, 2, 3]);
  const entries = [
    "Entorno DEV · mensaje 1",
    "Ticket 82 · mensaje 2",
    "Registro completo · 340 líneas",
    "Último saludo",
    "Fallo en Z_PAY · línea 84",
  ];
  return (
    <>
      <p>
        Elige hasta tres fragmentos para el siguiente turno. El equipo necesita
        saber dónde investigar, en qué entorno y para qué ticket.
      </p>
      <div className="grid gap-2 mt-3">
        {entries.map((name, i) => (
          <label className="flex gap-2 items-center" key={name}>
            <input
              type="checkbox"
              checked={selected.includes(i)}
              disabled={selected.length >= 3 && !selected.includes(i)}
              onChange={() =>
                setSelected(
                  selected.includes(i)
                    ? selected.filter((v) => v !== i)
                    : [...selected, i],
                )
              }
            />
            {name}
          </label>
        ))}
      </div>
      <Output>
        {selected.length}/3 guardados ·{" "}
        {[0, 1, 4]
          .filter((i) => !selected.includes(i))
          .map(
            (i) =>
              ["falta el entorno", "falta el ticket", "", "", "falta el fallo"][
                i
              ],
          )
          .join(", ") || "traspaso completo"}
      </Output>
    </>
  );
}

const widgets = {
  loop: Loop,
  mcp: Errors,
  paths: Paths,
  invoice: Invoice,
  context: Context,
};
export function SimulatorPanel({ type }: { type: Simulator }) {
  const Widget = widgets[type];
  return (
    <section className="bg-[#090f17] border border-paper-line rounded-xl text-stone-100 text-sm leading-6 p-4 sm:p-5 mt-5">
      <h3 className="flex items-center gap-2 font-semibold text-egg-400 mb-3">
        <FlaskConical size={17} />
        Simulador local
      </h3>
      <Widget />
    </section>
  );
}
