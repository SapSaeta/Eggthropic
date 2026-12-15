import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { assessment, type Question } from "@/lib/assessment";
import { Assessment, Steps } from "./Exercises";
type Item = {
  titulo: string;
  texto: string;
  etiqueta?: string;
  rol?: string;
  fecha?: string;
  sigla?: string;
  nombre?: string;
  nota?: string;
  tipo?: string;
  futuro?: boolean;
};
type Piece = Question &
  Item & {
    notas?: string;
    centro?: string;
    subcentro?: string;
    dominio?: string;
    pie?: string;
    puntos?: string[];
    claves?: string[];
    trampas?: string[];
    a?: Item & { puntos?: string[]; subtitulo?: string };
    b?: Item & { puntos?: string[]; subtitulo?: string };
    antes: Item;
    despues: Item;
    mensajes: Item[];
    pasos: Item[];
    lineas: Item[];
    items: Item[];
    hitos: Item[];
    tarjetas: Item[];
    satelites: Item[];
  };
function rich(s: string) {
  return <Markdown skipHtml>{s}</Markdown>;
}
function Box({ type, d }: { type: string; d: Piece }) {
  if (type === "pregunta") return <Assessment questions={[d]} />;
  const cards = d.tarjetas || d.hitos || d.items || d.satelites;
  return (
    <section className="not-prose my-8 rounded-2xl bg-white border border-paper-line p-5 sm:p-6 leading-relaxed space-y-4">
      <div className="font-mono text-xs font-semibold tracking-wider uppercase text-teja">
        {d.dominio ||
          d.tipo ||
          (
            {
              flujo: "Paso a paso",
              chat: "Conversación",
              linea: "Cronología",
              prompt: "Ejemplo de prompt",
              mapa: "Conceptos",
              examen: "Examen",
              resumen: "Repaso",
              comparativa: "Comparativa",
              radial: "Esquema",
              tarjetas: "Conceptos",
              terminal: "Terminal",
            } as Record<string, string>
          )[type]}
      </div>
      {d.titulo && (
        <h3 className="font-bold text-xl tracking-tight">{d.titulo}</h3>
      )}
      {d.texto && rich(d.texto)}
      {d.pasos && <Steps items={d.pasos} />}
      {d.mensajes && <Steps items={d.mensajes} chat />}
      {d.antes && (
        <Steps
          items={[
            { ...d.antes, etiqueta: "Antes" },
            { ...d.despues, etiqueta: "Después" },
          ]}
        />
      )}
      {d.lineas && (
        <pre className="bg-ink text-white overflow-auto rounded-xl p-4 text-sm">
          {d.lineas.map((s, i) => (
            <span
              className={
                "block " +
                (s.tipo === "com"
                  ? "text-slate-300"
                  : s.tipo === "out"
                    ? "text-white"
                    : "text-egg-300")
              }
              key={i}
            >
              {!s.tipo || s.tipo === "cmd" ? "$ " : ""}
              {s.texto}
            </span>
          ))}
        </pre>
      )}
      {d.centro && (
        <div className="bg-ink text-white rounded-xl p-4">
          <b>{d.centro}</b> {d.subcentro}
        </div>
      )}
      {d.items && (
        <Steps
          items={d.items.map((v) => ({
            ...v,
            etiqueta: v.sigla,
            titulo: v.nombre || v.titulo,
          }))}
        />
      )}
      {cards && !d.items && (
        <div className="grid sm:grid-cols-2 gap-3">
          {cards.map((v, i) => (
            <div key={i} className="bg-paper rounded-xl p-4">
              <strong className="block text-teja-dark text-sm">
                {v.fecha || v.etiqueta || v.sigla}
                {v.futuro && " · Previsto"}
              </strong>
              <b>{v.titulo || v.nombre}</b>
              {v.texto && rich(v.texto)}
            </div>
          ))}
        </div>
      )}
      {d.a && (
        <div className="grid sm:grid-cols-2 gap-3">
          {[d.a, d.b].map(
            (c, i) =>
              c && (
                <div className="bg-paper rounded-xl p-4" key={i}>
                  <b>{c.titulo}</b>
                  {c.subtitulo && rich(c.subtitulo)}
                  {c.texto && rich(c.texto)}
                  {c.puntos?.map((t, j) => (
                    <div className="mt-3" key={j}>
                      {rich(t)}
                    </div>
                  ))}
                </div>
              ),
          )}
        </div>
      )}
      {[d.puntos, d.claves, d.trampas].map(
        (lines, i) =>
          lines && (
            <div key={i} className="space-y-3">
              <strong>{["", "Claves", "Errores frecuentes"][i]}</strong>
              {lines.map((t, j) => (
                <label
                  className="flex items-start gap-3 cursor-pointer"
                  key={j}
                >
                  <input
                    className="mt-1.5 size-4 shrink-0 accent-teja"
                    type="checkbox"
                  />
                  <span>{rich(t)}</span>
                </label>
              ))}
            </div>
          ),
      )}
      {(d.nota || d.pie) && (
        <div className="text-sm text-ink-soft">
          {rich(d.nota || d.pie || "")}
        </div>
      )}
    </section>
  );
}
function body(md: string) {
  return md.split(/(```saeta-[a-z]+\s*\n[\s\S]*?\n```)/g).map((part, i) => {
    if (i % 2 === 1) {
      const type = part.split("\n")[0].trim().slice(9);
      return (
        <Box
          type={type}
          d={JSON.parse(part.slice(part.indexOf("\n"), -3))}
          key={i}
        />
      );
    }
    return (
      <Markdown
        skipHtml
        remarkPlugins={[gfm]}
        key={i}
        components={{
          a({ href, children }) {
            const local = href?.replace(
              /^https:\/\/(?:www\.)?saetaia\.com(?=\/aprende(?:\/|$))/,
              "",
            );
            const link =
              local?.startsWith("/") && !local.startsWith("/aprende")
                ? "https://www.saetaia.com" + local
                : local;
            return <a href={link}>{children}</a>;
          },
          table({ children }) {
            return (
              <div className="overflow-auto">
                <table>{children}</table>
              </div>
            );
          },
        }}
      >
        {part}
      </Markdown>
    );
  });
}
export default function Reading({ text }: { text: string }) {
  const { before, after, questions } = assessment(text);
  return (
    <article className="prose prose-slate prose-headings:tracking-tight prose-a:text-teja-dark prose-code:break-words max-w-none [overflow-wrap:anywhere]">
      {body(before)}
      {questions.length > 0 && (
        <>
          <Assessment questions={questions} />
          <div>{body(after)}</div>
        </>
      )}
    </article>
  );
}
