"use client";
import { useState } from "react";
import Markdown from "react-markdown";
import type { Question } from "@/lib/assessment";
type Step = {
  titulo: string;
  texto: string;
  etiqueta?: string;
  rol?: string;
  nota?: string;
};
const action =
  "rounded-xl bg-ink px-4 py-2 text-sm text-white cursor-pointer hover:bg-egg-700";
function Text({ value }: { value: string }) {
  return (
    <div className="space-y-2 whitespace-pre-line">
      <Markdown skipHtml>{value}</Markdown>
    </div>
  );
}
export function Steps({
  items,
  chat = false,
}: {
  items: Step[];
  chat?: boolean;
}) {
  const [index, select] = useState(0);
  return (
    <>
      {!chat && (
        <div className="flex flex-wrap gap-2 mb-4">
          {items.map((s, i) => (
            <button
              type="button"
              className="cursor-pointer rounded-lg border border-paper-line px-3 py-1 text-sm aria-pressed:bg-ink aria-pressed:text-white"
              aria-pressed={i === index}
              key={i}
              onClick={() => select(i)}
            >
              {s.etiqueta || i + 1}
            </button>
          ))}
        </div>
      )}
      <div className="space-y-3" aria-live="polite">
        {(chat ? items.slice(0, index + 1) : [items[index]]).map((s, i) => (
          <div
            key={i}
            className={
              chat
                ? "rounded-xl p-3 " +
                  (s.rol === "tu" ? "bg-egg-50 ml-6" : "bg-paper mr-6")
                : ""
            }
          >
            <strong className="block mb-1">
              {s.titulo ||
                (s.rol === "tu" ? "Tú" : s.rol === "claude" ? "Claude" : "")}
            </strong>
            <Text value={s.texto} />
            {s.nota && <p className="mt-3 text-sm text-ink-soft">{s.nota}</p>}
          </div>
        ))}
      </div>
      {chat && (
        <button
          type="button"
          className={action + " mt-4"}
          onClick={() => select((index + 1) % items.length)}
        >
          {index === items.length - 1
            ? "Repetir conversación"
            : "Siguiente mensaje"}
        </button>
      )}
    </>
  );
}
export function Assessment({ questions }: { questions: Question[] }) {
  const [results, set] = useState<number[]>([]);
  const index = Math.min(results.length, questions.length - 1);
  const [review, change] = useState(0);
  const done = results.length === questions.length;
  const current = done ? review : index;
  const question = questions[current];
  const score = results.filter((v, i) => v === questions[i].correcta).length;
  return (
    <section
      className="not-prose my-8 rounded-2xl border border-violet-200 bg-violet-50 p-4 sm:p-6"
      aria-label="Autoevaluación"
    >
      <div
        aria-live="polite"
        className="mb-3 text-sm font-bold text-violet-800"
      >
        {done
          ? "Resultado · " + score + " de " + questions.length
          : "Pregunta " + (current + 1) + " de " + questions.length}
      </div>
      <Text value={question.pregunta} />
      <div className="grid gap-2 my-4">
        {question.opciones.map((op, i) => (
          <button
            key={current + "-" + i}
            type="button"
            disabled={done}
            onClick={() => set([...results, i])}
            className={
              "text-left flex gap-3 p-3 rounded-xl border text-[.96rem] " +
              (!done
                ? "border-violet-200 bg-white hover:border-violet-700 cursor-pointer"
                : i === question.correcta
                  ? "bg-emerald-100 border-emerald-500"
                  : results[current] === i
                    ? "bg-rose-100 border-rose-400"
                    : "bg-white border-paper-line")
            }
          >
            <b>{String.fromCharCode(i + 65)}</b>
            <span>
              {op}
              {done && i === results[current] && " · Tu respuesta"}
              {done && i === question.correcta && " · Correcta"}
            </span>
          </button>
        ))}
      </div>
      {done && (
        <>
          <Text value={question.explicacion} />
          <div className="mt-4 flex flex-wrap gap-3">
            {questions.length > 1 && (
              <button
                type="button"
                className={action}
                onClick={() => change((review + 1) % questions.length)}
              >
                Revisar pregunta {((review + 1) % questions.length) + 1}
              </button>
            )}
            <button
              type="button"
              className="text-teja-dark cursor-pointer font-semibold"
              onClick={() => {
                set([]);
                change(0);
              }}
            >
              Reintentar
            </button>
          </div>
        </>
      )}
    </section>
  );
}
