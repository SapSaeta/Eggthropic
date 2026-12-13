"use client";
import { useState, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FlaskConical,
  KeyRound,
  LoaderCircle,
  Play,
  ArrowRight,
} from "lucide-react";
import {
  execute,
  model,
  scenarios,
  totals,
  type Run,
  type Scenario,
  type Mode,
} from "@/lib/live";

function demo(s: Scenario, mode: Mode) {
  const replies = {
    order: "El pedido 42 está pagado y ha salido del almacén. Está en reparto.",
    atc: "No se puede liberar Z_PAY. Quedan dos hallazgos de prioridad 1.",
    invoice:
      "La factura no cuadra. Base e IVA suman 121 €, un euro más que el total declarado.",
  };
  return execute(s, mode, async (request) => {
    const call = mode === "tool" && request.messages.length === 1;
    return {
      id: "demo-" + mode + "-" + request.messages.length,
      model: "demo-local",
      stop_reason: call ? "tool_use" : "end_turn",
      content: call
        ? [
            {
              type: "tool_use",
              id: "demo-use",
              name: s.tool,
              input: { ref: s.key },
            },
          ]
        : [{ type: "text", text: replies[s.id] }],
    };
  });
}
function Report({ run, local }: { run: Run; local: boolean }) {
  const { input, output, total, ms } = totals(run);
  const last = run.trace.at(-1)?.response;
  if (!last && run.error)
    return (
      <p
        role="alert"
        className="p-5 rounded-xl bg-teja-soft text-orange-300 md:col-span-2"
      >
        {run.error}
      </p>
    );
  return (
    <section className="min-w-0 bg-paper-card border border-paper-line p-5 rounded-xl">
      <h2 className="font-bold text-xl">
        {run.mode === "direct"
          ? "A · Datos en el mensaje"
          : "B · Consulta con herramienta"}
      </h2>
      {local ? (
        <p className="mt-1 text-sm text-emerald-300">
          Demostración local · {run.trace.length} respuestas de ejemplo
        </p>
      ) : (
        <>
          <p className="text-sm text-ink-soft mt-1">
            {run.trace.length} respuestas · {(ms / 1000).toFixed(2)} s
          </p>
          <div className="my-4 grid grid-cols-3 text-center bg-paper py-3 rounded-xl text-sm">
            {[
              [input, "Entrada"],
              [output, "Salida"],
              [total, "Total"],
            ].map(([n, label]) => (
              <div key={label} className="flex flex-col">
                <b className="text-2xl">{n}</b>
                {label}
              </div>
            ))}
          </div>
        </>
      )}
      {run.error && (
        <p role="alert" className="text-orange-300">
          {run.error}
        </p>
      )}
      {last?.content.map((b, i) =>
        b.type === "text" ? (
          <p className="my-4" key={i}>
            {b.text}
          </p>
        ) : null,
      )}
      {run.trace.map(({ request, response, ms }, i) => (
        <div key={i} className="mt-4 border-t border-paper-line pt-3">
          <h3 className="font-mono text-sm font-bold">
            Turno {i + 1} · {response.stop_reason}
            {!local && " · " + ms + " ms"}
          </h3>
          {response.content.map((c, j) =>
            c.type === "tool_use" ? (
              <p
                className="text-sm font-mono p-3 rounded-lg bg-egg-200 mt-2 break-all"
                key={j}
              >
                {c.name}({JSON.stringify(c.input)})
              </p>
            ) : null,
          )}
          {[
            ["Petición", request],
            ["Respuesta", response],
          ].map(([label, data]) => (
            <details key={String(label)} className="mt-2">
              <summary className="text-sm font-medium cursor-pointer">
                {String(label)} JSON
              </summary>
              <pre className="text-xs p-3 mt-2 rounded-lg text-emerald-100 bg-[#080f18] whitespace-pre-wrap break-all">
                {JSON.stringify(data, null, 2)}
              </pre>
            </details>
          ))}
        </div>
      ))}
    </section>
  );
}

export function LiveLab() {
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState("compare");
  const [local, setLocal] = useState(false);
  const [runs, setRuns] = useState<Run[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  const scenario = scenarios[index];
  const calls = mode === "compare" ? 3 : mode === "tool" ? 2 : 1;
  const delta =
    !local && runs.length === 2 && !runs.some((r) => r.error)
      ? totals(runs[1]).total - totals(runs[0]).total
      : null;
  return (
    <div className="workbench mx-auto max-w-6xl px-4 sm:px-8 py-9">
      <Link
        href="/architect"
        className="flex items-center gap-2 text-sm text-teja-dark mb-5"
      >
        <ArrowLeft size={16} />
        Claude Architect
      </Link>
      <div className="flex gap-3 items-center flex-wrap">
        <h1 className="font-bold tracking-tight text-4xl">Live Lab</h1>
        <span className="rounded-full bg-[#080f18] text-egg-300 font-mono text-xs px-3 py-1.5">
          {model}
        </span>
      </div>
      <p className="mt-3 mb-7 max-w-2xl text-ink-soft">
        ¿Cuántos tokens cuesta consultar una herramienta? Compara el mismo
        problema con los datos incluidos en el mensaje y con una consulta de
        solo lectura.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const key = String(
            new FormData(e.currentTarget).get("access"),
          ).trim();
          controller.current = new AbortController();
          const check =
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
            "check";
          setMessage("");
          setLocal(false);
          setBusy(true);
          setError("");
          setRuns([]);
          try {
            const resp = await fetch("/api/live", {
              method: "POST",
              signal: controller.current.signal,
              headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + key,
              },
              body: JSON.stringify({
                scenario: scenario.id,
                mode: check ? "check" : mode,
              }),
            });
            const result = await resp.json();
            if (resp.ok && result.message) setMessage(result.message);
            else if (resp.ok && result.runs) setRuns(result.runs);
            else setError(result.error || "No se pudo completar la ejecución.");
          } catch {
            setError(
              controller.current?.signal.aborted
                ? "Ejecución cancelada. Las peticiones ya iniciadas pueden consumir tokens."
                : "No se pudo conectar al laboratorio.",
            );
          } finally {
            setBusy(false);
          }
        }}
        className="grid gap-4 md:grid-cols-2"
      >
        <fieldset
          disabled={busy}
          className="min-w-0 bg-paper-card rounded-xl border border-paper-line p-5 space-y-4"
        >
          <label className="block text-sm font-semibold">
            Caso de prueba
            <select
              className="block w-full mt-2 border border-paper-line rounded-lg bg-paper p-3 font-normal"
              value={index}
              onChange={(e) => {
                setIndex(Number(e.target.value));
                setMessage("");
                setRuns([]);
                setError("");
              }}
            >
              {scenarios.map((s, i) => (
                <option key={s.id} value={i}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Arquitectura
            <select
              className="block w-full mt-2 border border-paper-line rounded-lg bg-paper p-3 font-normal"
              value={mode}
              onChange={(e) => {
                setMode(e.target.value);
                setMessage("");
                setRuns([]);
                setError("");
              }}
            >
              <option value="compare">A + B · Comparar ambas</option>
              <option value="direct">A · Datos en el mensaje</option>
              <option value="tool">B · Herramienta local</option>
            </select>
          </label>
          <label className="block text-sm font-semibold">
            <span className="inline-flex items-center gap-2">
              <KeyRound size={15} />
              Código privado del laboratorio
            </span>
            <input
              name="access"
              type="password"
              autoComplete="off"
              required
              placeholder="LIVE_LAB_ACCESS"
              className="block w-full mt-2 border border-paper-line rounded-lg bg-paper p-3 font-normal"
            />
          </label>
          <p className="text-xs leading-5 text-ink-soft">
            La ejecución usa saldo de Vercel AI Gateway. Hasta {calls}{" "}
            {calls === 1 ? "petición" : "peticiones"} con un máximo de 160
            tokens de salida por petición. Solo se envían los datos ficticios
            del caso.
          </p>
          <button
            disabled={busy}
            className="rounded-lg bg-egg-400 text-[#08241f] px-4 py-3 flex items-center justify-center gap-2 cursor-pointer text-sm font-bold w-full hover:bg-egg-300 disabled:opacity-70"
          >
            {busy ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                Consultando a Claude…
              </>
            ) : (
              <>
                <Play size={17} />
                {mode === "compare"
                  ? "Comparar con Claude"
                  : "Ejecutar con Claude"}
              </>
            )}
          </button>
          <button
            type="submit"
            value="check"
            className="text-sm cursor-pointer underline underline-offset-4"
          >
            Comprobar acceso sin gastar tokens
          </button>
        </fieldset>
        <section className="min-w-0 rounded-xl bg-[#112532] border border-[#233d4d] p-6 text-white">
          <h2 className="flex items-center gap-2 text-egg-300 font-mono text-sm">
            <FlaskConical size={18} />
            Entrada del experimento
          </h2>
          <p className="text-lg font-medium mt-5 mb-4">{scenario.question}</p>
          <pre className="rounded-xl bg-black/20 text-emerald-100 p-4 text-sm whitespace-pre-wrap break-all">
            {JSON.stringify(scenario.data, null, 2)}
          </pre>
          <p className="mt-4 text-sm text-emerald-50 leading-6">
            En B, Claude solicita <code>{scenario.tool}</code>. El servidor
            comprueba la referencia y devuelve estos datos como{" "}
            <code>tool_result</code>. No hay conexión con un sistema SAP real.
          </p>
          <button
            type="button"
            disabled={busy}
            className="block rounded-xl bg-slate-100 text-slate-900 mt-6 px-4 py-3 text-sm font-bold cursor-pointer hover:bg-egg-300"
            onClick={async () => {
              const modes: Mode[] =
                mode === "direct"
                  ? ["direct"]
                  : mode === "tool"
                    ? ["tool"]
                    : ["direct", "tool"];
              setError("");
              setMessage(
                "Demostración local con respuestas de ejemplo. Sin llamadas a Claude ni mediciones de tokens.",
              );
              setLocal(true);
              setRuns(await Promise.all(modes.map((m) => demo(scenario, m))));
              requestAnimationFrame(() =>
                document
                  .querySelector("#resultados")
                  ?.scrollIntoView({ block: "start" }),
              );
            }}
          >
            Probar demo sin código de acceso
          </button>
          <Link
            href="/architect/arquitectura-agentica#1.1"
            className="mt-4 text-sm flex items-center gap-2 text-egg-300 hover:underline"
          >
            Estudiar el bucle del agente
            <ArrowRight size={15} />
          </Link>
        </section>
      </form>
      {busy && (
        <button
          className="mt-4 underline cursor-pointer"
          onClick={() => controller.current?.abort()}
        >
          Cancelar ejecución
        </button>
      )}
      <div id="resultados" className="scroll-mt-20" />
      {message && (
        <p className="mt-4 text-emerald-300" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-5 text-orange-300" role="alert">
          {error}
        </p>
      )}
      <div aria-live="polite">
        {delta !== null && (
          <p className="font-semibold my-5">
            La consulta con herramienta consumió{" "}
            {delta === 0
              ? "los mismos tokens"
              : Math.abs(delta) +
                " tokens " +
                (delta > 0 ? "más" : "menos")}{" "}
            que el mensaje directo en esta ejecución.
          </p>
        )}
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          {runs.map((run) => (
            <Report local={local} run={run} key={run.mode} />
          ))}
        </div>
        {!local && runs.some((r) => r.trace.length > 0) && (
          <p className="text-sm text-ink-soft mt-4">
            La entrada suma tokens normales y de caché. Los tiempos incluyen la
            conexión al proveedor. Compara también la exactitud de las dos
            respuestas antes de elegir una arquitectura.
          </p>
        )}
      </div>
    </div>
  );
}
