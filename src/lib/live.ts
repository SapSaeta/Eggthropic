export const scenarios = [
  {
    id: "order",
    name: "Estado de un pedido",
    question: "¿El pedido 42 está pagado y ha salido del almacén?",
    tool: "consultar_pedido",
    key: "42",
    data: { pedido: 42, pagado: true, estado: "en reparto" },
  },
  {
    id: "atc",
    name: "Revisión ATC de ABAP",
    question:
      "¿Se puede liberar Z_PAY si la política prohíbe hallazgos de prioridad 1?",
    tool: "leer_atc",
    key: "Z_PAY",
    data: { objeto: "Z_PAY", prioridad_1: 2, prioridad_2: 0 },
  },
  {
    id: "invoice",
    name: "Validación de factura",
    question:
      "¿Cuadra la factura F17 sin descuentos ni otros cargos? Indica el descuadre en euros.",
    tool: "leer_factura",
    key: "F17",
    data: { factura: "F17", base: 100, iva: 21, total: 120 },
  },
] as const;
export type Scenario = (typeof scenarios)[number];
export const model = "anthropic/claude-haiku-4.5";
export type Mode = "direct" | "tool";
type Block =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: { ref: string } };
type Result = { type: "tool_result"; tool_use_id: string; content: string };
type Message = {
  role: "user" | "assistant";
  content: string | (Block | Result)[];
};
type Usage = {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens?: number;
  cache_read_input_tokens?: number;
};
export type Answer = {
  id: string;
  model: string;
  stop_reason: string;
  content: Block[];
  usage?: Usage;
};
type RequestBody = {
  model: string;
  system: string;
  messages: Message[];
  max_tokens: number;
  tools?: object[];
  tool_choice?: object;
};
export type Trace = { request: RequestBody; response: Answer; ms: number };
export type Run = { mode: Mode; trace: Trace[]; error?: string };

export async function execute(
  s: Scenario,
  mode: Mode,
  send: (body: RequestBody) => Promise<Answer>,
): Promise<Run> {
  const trace: Trace[] = [];
  const facts = JSON.stringify(s.data);
  const base = {
    model,
    max_tokens: 160,
    system:
      "Responde en español en menos de 35 palabras. Usa solo los datos proporcionados. Si faltan datos, indícalo.",
  };
  const messages: Message[] = [
    {
      role: "user",
      content: s.question + (mode === "direct" ? "\nDatos: " + facts : ""),
    },
  ];
  const tools = [
    {
      name: s.tool,
      description:
        "Consulta el registro por su referencia. Devuelve los datos verificados de ese registro.",
      input_schema: {
        type: "object",
        properties: { ref: { type: "string", enum: [s.key] } },
        required: ["ref"],
        additionalProperties: false,
      },
    },
  ];
  async function turn(request: RequestBody) {
    const start = Date.now();
    const response = await send(request);
    trace.push({ request, response, ms: Date.now() - start });
    return response;
  }
  try {
    let answer = await turn(
      mode === "direct"
        ? { ...base, messages }
        : {
            ...base,
            messages,
            tools,
            tool_choice: {
              type: "tool",
              name: s.tool,
              disable_parallel_tool_use: true,
            },
          },
    );
    if (mode === "tool") {
      const calls = answer.content.filter((block) => block.type === "tool_use");
      const call = calls[0];
      if (
        answer.stop_reason !== "tool_use" ||
        calls.length !== 1 ||
        call.name !== s.tool ||
        !call.id ||
        call.input?.ref !== s.key ||
        Object.keys(call.input).length !== 1
      ) {
        return {
          mode,
          trace,
          error: "La llamada no cumple el contrato. No se ejecutó la consulta.",
        };
      }
      // Local read-only fixture. The model never chooses a URL or executes code.
      const result: Result = {
        type: "tool_result",
        tool_use_id: call.id,
        content: facts,
      };
      answer = await turn({
        ...base,
        tools,
        tool_choice: { type: "none" },
        messages: [
          ...messages,
          { role: "assistant", content: answer.content },
          { role: "user", content: [result] },
        ],
      });
    }
    if (
      answer.stop_reason !== "end_turn" ||
      !answer.content.some((b) => b.type === "text" && b.text.trim())
    )
      return {
        mode,
        trace,
        error: "El modelo no completó la respuesta. Revisa stop_reason.",
      };
    return { mode, trace };
  } catch {
    return {
      mode,
      trace,
      error:
        "La consulta se interrumpió. Revisa la conexión y el saldo de AI Gateway antes de repetir.",
    };
  }
}
export function totals(run: Run) {
  return run.trace.reduce(
    (acc, { response: { usage }, ms }) => {
      if (!usage) return acc;
      const input =
        usage.input_tokens +
        (usage.cache_creation_input_tokens ?? 0) +
        (usage.cache_read_input_tokens ?? 0);
      return {
        input: acc.input + input,
        output: acc.output + usage.output_tokens,
        ms: acc.ms + ms,
        total: acc.total + input + usage.output_tokens,
      };
    },
    { input: 0, output: 0, ms: 0, total: 0 },
  );
}
