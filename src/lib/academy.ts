import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import rutas from "../../content/rutas.json";
import type { Course } from "./eggs";

export type RouteId = keyof typeof rutas;
export type Lesson = {
  ruta: RouteId;
  slug: string;
  titulo: string;
  descripcion: string;
  contenido: string;
  orden: number;
  fecha: string;
  actualizado?: string;
  duracion: string;
  status: string;
  titulo_seo?: string;
  descripcion_seo?: string;
};
export type Guide = {
  slug: string;
  titulo: string;
  subtitulo: string;
  tema: string;
  orden: number;
  contenido: string;
  actualizado: string;
  duracion: string;
  nivel: string;
  fuentes: { titulo: string; url: string }[];
  titulo_seo?: string;
  descripcion_seo?: string;
};
type Resource = {
  slug: string;
  titulo: string;
  descripcion: string;
  url: string;
  tipo: string;
  duracion: string;
  brand: string;
};
function read<T>(folder: string): T[] {
  const dir = join(process.cwd(), "content", folder);
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")) as T);
}
export const lessons = read<Lesson>("lecciones")
  .filter((l) => l.status === "published")
  .sort((a, b) => a.orden - b.orden);
export const guides = read<Guide>("guias-rapidas").sort(
  (a, b) => a.orden - b.orden,
);
export const resources = read<Resource>("aprende");
export const routes = (Object.keys(rutas) as RouteId[]).map((id) => {
  const items = lessons.filter((l) => l.ruta === id);
  return {
    ...rutas[id],
    id,
    nombre: rutas[id].titulo
      .replace(/^Certificación: Claude Certified /, "")
      .replace(" – ", " "),
    items,
    minutos: items.reduce((sum, l) => sum + (parseInt(l.duracion, 10) || 0), 0),
  };
});
export const lessonUrl = (l: Pick<Lesson, "ruta" | "slug">) =>
  "/aprende/ruta/" + l.ruta + "/" + l.slug;
export const guideUrl = (g: Guide) => "/aprende/" + g.slug;
export const unitId = (l: Lesson) => "learn-" + l.ruta + "-" + l.slug;
export const courseId = (id: RouteId) => "learn-" + id;
export const guideId = (g: Guide) => "guide-" + g.slug;
export const studyCourses: Course[] = [
  ...routes
    .filter((r) => r.items.length)
    .map((r) => ({
      id: courseId(r.id),
      title: r.nombre,
      tray: r.id.startsWith("cert-")
        ? "Certificaciones de Claude"
        : "Formación de SaetaIA",
      goal: r.descripcion,
      units: r.items.map((l) => ({
        id: unitId(l),
        kind: "Lección" as const,
        title: l.titulo,
        href: lessonUrl(l),
      })),
    })),
  {
    id: "learn-guides",
    title: "Guías rápidas",
    goal: "Resuelve tareas concretas de Claude y SAP paso a paso.",
    tray: "Formación de SaetaIA",
    units: guides.map((g) => ({
      id: guideId(g),
      kind: "Lección",
      title: g.titulo,
      href: guideUrl(g),
    })),
  },
];
const lab: Record<string, [string, string]> = {
  "claude/hablar-con-claude": [
    "Prompts y datos estructurados",
    "/architect/prompt-engineering-prod",
  ],
  "claude/proyectos-y-contexto": [
    "Contexto y fiabilidad",
    "/architect/gestion-contexto",
  ],
  "claude/claude-code-basico": ["Claude Code", "/#egg-code"],
  "claude/que-es-mcp": ["Protocolo MCP", "/#egg-mcp"],
  "claude/agentes-claude": ["Agentes y A2A", "/#egg-agents"],
  "claude/claude-y-abap": ["Evaluar casos SAP con Claude", "/sap"],
  "claude/claude-en-btp": ["Arquitectura SAP", "/#egg-systems"],
  "claude/seguridad-ia-empresa": ["Gobierno de IA", "/#egg-trust"],
  "sap/que-es-joule": ["SAP Business AI", "/#egg-joule"],
  "sap/abap-en-2026": ["Clean ABAP", "/#egg-abap"],
  "sap/sap-btp-basico": ["Arquitectura SAP", "/#egg-systems"],
  "sap/ia-generativa-en-sap": ["Evaluar casos SAP con Claude", "/sap"],
  "sap/agentes-sap": ["Agentes y A2A", "/#egg-agents"],
  "sap/extension-clean-core": ["Arquitectura SAP", "/#egg-systems"],
  "cert-developer/mcp-dev": ["Protocolo MCP", "/#egg-mcp"],
  "cert-developer/claude-code-dev": [
    "Claude Code en equipo",
    "/architect/workflows-claude-code",
  ],
  "cert-developer/tool-use": [
    "Herramientas y MCP",
    "/architect/diseno-herramientas-mcp",
  ],
  "cert-associate/prompting-esencial": [
    "Prompts y datos estructurados",
    "/architect/prompt-engineering-prod",
  ],
  "cert-architect-pro/seguridad-gobernanza": ["Gobierno de IA", "/#egg-trust"],
};
export function activity(l: Lesson): [string, string] | undefined {
  if (l.ruta === "cert-architect-f")
    return ["Practicar con casos de Claude Architect", "/architect/" + l.slug];
  return lab[l.ruta + "/" + l.slug];
}
// Este contrato público solo contiene metadatos. Las notas y el progreso nunca salen del dispositivo.
export function catalog() {
  return {
    version: 1,
    rutas: routes.map(({ id, nombre, descripcion, minutos, items }) => ({
      id,
      titulo: nombre,
      descripcion,
      minutos,
      total: items.length,
    })),
    lecciones: lessons.map(
      ({ ruta, slug, titulo, duracion, orden, fecha, descripcion }) => ({
        ruta,
        slug,
        titulo,
        duracion,
        orden,
        fecha,
        descripcion,
      }),
    ),
    guias: guides.map(
      ({ slug, titulo, duracion, orden, subtitulo, actualizado }) => ({
        slug,
        titulo,
        duracion,
        orden,
        subtitulo,
        actualizado,
      }),
    ),
    recursos: resources.map(({ slug, titulo, brand }) => ({
      slug,
      titulo,
      brand,
    })),
  };
}
