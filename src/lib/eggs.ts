import { studyCourses } from "./academy";
import { topics } from "./architect/course";
import { experiments } from "./experiments";
import { notes } from "./notes";
import { artefactos } from "./artifacts";
import { lecciones } from "./lecciones";

export type Unit = {
  id: string;
  title: string;
  href?: string;
  kind: "Caso" | "Lección" | "Experimento" | "Artefacto" | "Nota" | "Práctica";
};
export type Course = {
  id: string;
  title: string;
  tray: string;
  goal: string;
  units: Unit[];
  lesson?: { route: string; order: number };
};

const claude = "Claude y sus herramientas",
  sap = "SAP y desarrollo",
  design = "Arquitectura y diseño";
const library: Unit[] = [
  ...experiments.map((e) => ({
    id: "exp-" + e.slug,
    title: e.title,
    href: "/experiments/" + e.slug,
    kind: "Experimento" as const,
  })),
  ...artefactos.map((a) => ({
    id: "art-" + a.slug,
    title: a.titulo,
    href: "/artefactos/" + a.slug,
    kind: "Artefacto" as const,
  })),
  ...notes.map((n) => ({
    id: "note-" + n.slug,
    title: n.title,
    href: "/notes/" + n.slug,
    kind: "Nota" as const,
  })),
];
function resources(...ids: string[]) {
  return ids.map((id) => {
    const unit = library.find((u) => u.id === id);
    if (!unit) throw Error("Falta el recurso " + id);
    return unit;
  });
}
function lessons(...modules: string[]): Unit[] {
  return lecciones
    .filter((l) => modules.includes(l.modulo))
    .map((l) => ({
      id: "ruta-" + l.id,
      href: "/ruta?leccion=" + l.id,
      title: l.titulo,
      kind: "Lección",
    }));
}
export const courses: Course[] = [
  {
    id: "architect",
    title: "Claude Architect",
    tray: claude,
    goal: "Prepara Claude Certified Architect – Foundations. Justifica decisiones de arquitectura en los cinco dominios de la certificación.",
    units: topics.flatMap((t) =>
      t.cases.map((c) => ({
        id: "case-" + c.id,
        kind: "Caso" as const,
        title: c.id + " · " + c.title,
        href: "/architect/" + t.slug + "#" + c.id,
      })),
    ),
  },
  {
    id: "code",
    title: "Claude Code",
    tray: claude,
    goal: "Reconstruye una sesión de desarrollo desde el prompt inicial hasta la validación del resultado en el navegador.",
    units: resources(
      "note-claude-code-agentic-coding-2026",
      "exp-claude-code-landing-page-builder",
      "art-claude-code-landing-builder",
    ),
  },
  {
    id: "skills",
    title: "Agent Skills",
    tray: claude,
    goal: "Diseña una skill con un ámbito concreto. Comprueba cuándo se activa, qué contexto recibe y qué producto entrega.",
    units: resources("exp-first-custom-agent-skill", "art-agent-skill-anatomy"),
  },
  {
    id: "mcp",
    title: "Protocolo MCP",
    tray: claude,
    goal: "Sigue una petición entre cliente, servidor y herramienta. Identifica dónde se comprueban permisos y cómo se devuelven los resultados.",
    units: resources(
      "note-mcp-the-usb-c-for-ai-tools",
      "exp-mcp-visual-explainer",
    ),
  },
  {
    id: "joule",
    title: "SAP Business AI",
    tray: sap,
    goal: "Distingue las capacidades de Joule, Joule Studio y BTP y evalúa qué necesita cada integración.",
    units: lessons("m2"),
  },
  {
    id: "abap",
    title: "Clean ABAP",
    tray: sap,
    goal: "Analiza un programa heredado, identifica defectos y conserva su comportamiento al refactorizarlo.",
    units: resources(
      "exp-sap-abap-legacy-explainer",
      "exp-sap-abap-clean-code-refactor",
      "art-checklist-clean-abap",
    ),
  },
  {
    id: "hcm",
    title: "SAP HCM y RR. HH.",
    tray: sap,
    goal: "Trabaja con infotipos y Employee Central. Valida una carga y revisa cómo responde un asistente funcional ante datos incompletos.",
    units: [
      ...lessons("m4"),
      ...resources(
        "art-infotipos-hcm",
        "exp-sap-hr-functional-ai-assistant",
        "art-sap-hr-assistant-demo",
        "exp-sap-hcm-excel-validator",
        "art-validador-it2010",
      ),
    ],
  },
  {
    id: "lab",
    title: "SAP Lab y Fiori",
    tray: sap,
    goal: "Prioriza casos de uso según la evidencia disponible. Compara los patrones de interacción de ALV y Fiori para el mismo informe.",
    units: [
      {
        id: "sap",
        title: "Evaluación de casos SAP con Claude",
        href: "/sap",
        kind: "Práctica",
      },
      ...resources("art-alv-vs-fiori"),
    ],
  },
  {
    id: "agents",
    title: "Agentes y A2A",
    tray: design,
    goal: "Traza el ciclo de un agente, evalúa su autonomía y distingue la colaboración entre agentes del acceso a herramientas.",
    units: lessons("m1", "m3"),
  },
  {
    id: "trust",
    title: "Gobierno de IA",
    tray: design,
    goal: "Delimita permisos, puntos de revisión humana y requisitos de trazabilidad en procesos con datos personales.",
    units: lessons("m5", "m6"),
  },
  {
    id: "systems",
    title: "Arquitectura SAP",
    tray: design,
    goal: "Justifica decisiones de extensión, define fronteras del sistema y prepara evidencias técnicas de tus proyectos.",
    units: lessons("m7"),
  },
  {
    id: "ux",
    title: "Diseño con IA",
    tray: design,
    goal: "Prototipa una interfaz para asistentes y contrasta las decisiones de interacción con la implementación final.",
    units: resources(
      "exp-ai-ux-interface-playground",
      "art-ai-ux-playground",
      "exp-claude-design-prototype-to-code",
      "art-design-to-code-handoff",
    ),
  },
  ...studyCourses,
];
