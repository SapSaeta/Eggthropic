export type Question = {
  pregunta: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
};
export function assessment(markdown: string) {
  const first = markdown.search(/^### Pregunta 1\s*$/m);
  if (first < 0)
    return { before: markdown, questions: [] as Question[], after: "" };
  const section = markdown.slice(first);
  const end = section.search(/^## /m);
  const questions = (end < 0 ? section : section.slice(0, end))
    .split(/^### Pregunta \d+\s*$/m)
    .slice(1)
    .map((block) => {
      const answer = block.match(/\*\*Respuesta correcta: ([ABCD])\*\*/);
      const choices = [...block.matchAll(/^([ABCD])\)\s*(.+)$/gm)];
      if (!answer || choices.map((c) => c[1]).join("") !== "ABCD")
        throw Error("Revisa el formato del test antes de publicar");
      return {
        pregunta: block.slice(0, choices[0].index).trim(),
        opciones: choices.map((c) => c[2].trim()),
        correcta: "ABCD".indexOf(answer[1]),
        explicacion: block
          .slice((answer.index ?? 0) + answer[0].length)
          .trim()
          .replace(/^\*?Explicación\*?:\s*/i, ""),
      };
    });
  return {
    before: markdown
      .slice(0, first)
      .trimEnd()
      .replace(/## Preguntas tipo test$/i, ""),
    questions,
    after: end < 0 ? "" : section.slice(end),
  };
}
