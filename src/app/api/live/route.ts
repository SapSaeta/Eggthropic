import { createHash, timingSafeEqual } from "node:crypto";
import {
  execute,
  scenarios,
  type Answer,
  type Mode,
  type Run,
} from "@/lib/live";

export const maxDuration = 60;
const hash = (value: string) => createHash("sha256").update(value).digest();
async function gatewayError(response: Response) {
  const detail = await response.json().catch(() => null);
  const type = String(detail?.error?.type ?? detail?.error?.code ?? "");
  const label = /^[a-z_]{1,48}$/i.test(type) ? " · " + type : "";
  // Keep upstream payloads and credentials out of application logs.
  if (type === "customer_verification_required")
    return "Vercel requiere verificar la cuenta del equipo antes de usar este modelo. Abre AI Gateway en Vercel para completar la verificación. (403 · customer_verification_required)";
  const codes: Record<number, string> = {
    400: "El proveedor rechazó la petición. Revisa el formato y el modelo.",
    401: "El servidor no pudo autenticarse en AI Gateway. Revisa OIDC o la clave del proyecto.",
    402: "AI Gateway requiere saldo disponible. Comprueba los créditos del equipo.",
    403: "AI Gateway denegó el acceso. Revisa los permisos del proyecto y la activación del servicio en Vercel.",
    429: "Se alcanzó un límite de AI Gateway. Espera antes de volver a ejecutar.",
  };
  return (
    (codes[response.status] ?? "AI Gateway no respondió correctamente.") +
    " (" +
    response.status +
    label +
    ")"
  );
}

export async function POST(request: Request) {
  const respond = (data: object, status = 200) =>
    Response.json(data, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });
  const access = process.env.LIVE_LAB_ACCESS;
  if (!access || access.length < 20)
    return respond(
      { error: "Live Lab no está habilitado en este despliegue." },
      503,
    );
  if (
    !timingSafeEqual(
      hash(request.headers.get("authorization") ?? ""),
      hash("Bearer " + access),
    )
  )
    return respond({ error: "Código de acceso incorrecto." }, 401);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return respond({ error: "Usa JSON." }, 415);
  const payload = await request.json().catch(() => null);
  const scenario = scenarios.find((s) => s.id === payload?.scenario);
  if (
    !scenario ||
    !["direct", "tool", "compare", "check"].includes(payload?.mode)
  )
    return respond(
      { error: "Selecciona un caso y una arquitectura válidos." },
      400,
    );
  const token =
    process.env.AI_GATEWAY_API_KEY ||
    (process.env.VERCEL ? request.headers.get("x-vercel-oidc-token") : null) ||
    process.env.VERCEL_OIDC_TOKEN;
  if (!token)
    return respond(
      { error: "Falta la conexión del servidor con Vercel AI Gateway." },
      503,
    );
  if (payload.mode === "check") {
    try {
      const result = await fetch("https://ai-gateway.vercel.sh/v1/credits", {
        cache: "no-store",
        redirect: "error",
        headers: { Authorization: "Bearer " + token },
        signal: AbortSignal.timeout(10000),
      });
      if (!result.ok)
        return respond({ error: await gatewayError(result) }, 502);
      return respond({
        message:
          "AI Gateway reconoce el proyecto. Esta comprobación no llama al modelo ni confirma su disponibilidad.",
      });
    } catch {
      return respond(
        { error: "No se pudo comprobar el acceso a AI Gateway." },
        502,
      );
    }
  }
  const modes: Mode[] =
    payload.mode === "compare" ? ["direct", "tool"] : [payload.mode];
  const runs: Run[] = [];
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(49000)]);
  for (const mode of modes) {
    let problem = "";
    const run = await execute(scenario, mode, async (body) => {
      const response = await fetch("https://ai-gateway.vercel.sh/v1/messages", {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        signal,
        headers: {
          "Content-Type": "application/json",
          "anthropic-version": "2023-06-01",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        problem = await gatewayError(response);
        console.warn("Live Lab HTTP", problem);
        throw Error();
      }
      const { id, model, stop_reason, content, usage } =
        (await response.json()) as Answer;
      if (
        !Array.isArray(content) ||
        !Number.isFinite(usage?.input_tokens) ||
        !Number.isFinite(usage?.output_tokens)
      )
        throw Error();
      return { id, model, stop_reason, content, usage };
    });
    if (problem) run.error = problem;
    runs.push(run);
    if (run.error) break;
  }
  return respond({ runs });
}
