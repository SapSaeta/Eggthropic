# Eggthropic

An independent experimental lab for learning Claude by building real experiments — documented honestly: goal, context, prompts used, what worked, what failed, and what comes next.

> **Disclaimer:** Eggthropic is an independent experimental project and is not affiliated with, endorsed by, or officially connected to Anthropic.

## What's inside

| Area | Description |
|------|-------------|
| `/experiments` | Hands-on Claude experiments with full documentation |
| `/notes` | Short articles on Anthropic and Claude updates |
| `/architect` | Claude Architect practice cases and browser simulators |
| `/artefactos` | Interactive demos |
| `/sap` | SAP lab |
| `/ruta` | Personal SAP learning path |
| `/about` | Project context and independent disclaimer |

**Current experiments:**
- Claude Code Landing Page Builder
- First Custom Agent Skill
- MCP Visual Explainer
- AI UX Interface Playground

**Current notes:**
- Claude Code: What Agentic Coding Looks Like in Practice
- Agent Skills: Giving Claude Persistent, Portable Capabilities
- MCP: The USB-C for AI Tools
- Claude in Creative + Technical Workflows

## Tech stack

- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Content:** TypeScript data files (`src/lib/experiments.ts`, `src/lib/notes.ts`)
- **Deployment:** Vercel-ready (static + SSG)

## Getting started

### Prerequisites

- Node.js 20+
- npm 10+

### Setup

```bash
# Clone the repository
git clone https://github.com/sapsaeta/eggthropic.git
cd eggthropic

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY if running live API experiments

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

See `.env.example` for all available variables. The only required variable for live API experiments is `ANTHROPIC_API_KEY`.

## Development

```bash
npm run dev      # Start dev server (Turbopack)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Laboratorio Claude Architect

La sección [`/architect`](https://www.eggthropic.com/architect) organiza los casos por las [ocho lecciones de SaetaIA](https://www.saetaia.com/aprende/ruta/cert-architect-f). Cada dominio sigue la numeración de la [guía CCAR-F v1.1 de noviembre de 2026](https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf). Los casos son propios. Los resultados son ilustrativos y los simuladores funcionan en el navegador sin credenciales ni gasto de API.

### De un episodio a una práctica

1. En `src/lib/architect/course.ts`, busca el tema por su `slug` de SaetaIA. Identifica una decisión del episodio y asigna un caso a cada concepto nuevo. Usa identificadores estables y únicos como `2.2b`. Los enlaces directos y el progreso local dependen del identificador.
2. Añade el objeto al array `cases`. Indica la decisión correcta en `solution` contando desde cero. Para cada alternativa, escribe qué se observaría y por qué. Añade un ejemplo que el lector pueda modificar para comprobarlo.
3. Para incorporar un simulador nuevo, amplía el tipo `Simulator` y registra su componente en `src/components/architect/Simulator.tsx`. Puedes reutilizar uno existente mediante el campo `simulator`.
4. Prueba el caso con su enlace directo, por ejemplo `/architect/diseno-herramientas-mcp#2.2`, y verifica que tras acertar y recargar se conserva el progreso. El lector puede volver a marcar un caso como pendiente.

```ts
{
  id: "2.2b",
  title: "Una consulta sin coincidencias",
  scenario: "El servicio respondió correctamente con cero filas. ¿Qué devuelves?",
  choices: [
    { label: "Una lista vacía", output: "[]", why: "La consulta terminó correctamente." },
    { label: "Un error temporal", output: "Reintento", why: "Repetir la consulta no aporta información." },
  ],
  solution: 0,
  example: {
    label: "Respuesta de ejemplo",
    body: '{"isError":false,"content":[{"type":"text","text":"[]"}]}',
    task: "Compara esta respuesta con un timeout en el simulador.",
  },
  simulator: "mcp",
  seconds: 185,
}
```

### Audio y materiales

En cada tema, el lector puede abrir un audio exportado de NotebookLM en su dispositivo. La selección se mantiene al cambiar de caso dentro del tema y se descarta al salir o recargar. El navegador solo guarda en localStorage los identificadores resueltos bajo `eggthropic:architect:foundations:v1`.

Para un episodio que quieras publicar, añade `audio` al tema con la URL directa del archivo y `materials` con pares de título y URL, por ejemplo `[["Ficha de estudio", "/fichas/mcp.pdf"]]`. Puedes usar una URL pública de Vercel Blob para el audio. Reserva `seconds` para el inicio real del fragmento de cada caso. Con ese campo aparece el acceso al minuto correspondiente. El repositorio es público, así que mantén fuera los materiales privados y las credenciales.

### Verificación

Con Node 24, ejecuta `node --test tests/architect.test.mjs`, `npm run lint` y `npm run build`. Las pruebas comprueban enlaces estables, soluciones, materiales de práctica y cobertura de los cinco dominios.

## Adding content

### New experiment

Add an entry to `src/lib/experiments.ts` following the `Experiment` type defined in `src/types/index.ts`. The experiment detail page at `/experiments/[slug]` is generated automatically.

```typescript
// src/lib/experiments.ts
export const experiments: Experiment[] = [
  {
    slug: "your-experiment-slug",
    title: "Your Experiment Title",
    description: "One-line description.",
    category: "claude-code", // claude-code | skills | mcp | api | ux-ui | automation
    difficulty: "beginner",  // beginner | intermediate | advanced
    status: "in-progress",   // complete | in-progress | experimental | archived
    date: "2026-05-01",
    tools: ["Claude Code", "Next.js"],
    goal: "...",
    context: "...",
    prompt: "...",           // optional
    implementationNotes: "...",
    result: "...",
    whatWorked: ["..."],
    whatFailed: ["..."],
    nextIteration: "...",
    references: [{ label: "...", url: "..." }],
  },
  // ...
];
```

### New note

Add an entry to `src/lib/notes.ts` following the `Note` type.

```typescript
// src/lib/notes.ts
export const notes: Note[] = [
  {
    slug: "your-note-slug",
    title: "Your Note Title",
    summary: "One-line summary.",
    date: "2026-05-01",
    category: "Claude Code", // Claude Code | Agent Skills | MCP | Workflows
    whatChanged: "...",
    whyItMatters: "...",
    whatCanBeBuilt: ["..."],
    limitationsOrRisks: ["..."],
    references: [{ label: "...", url: "..." }],
  },
];
```

## Deployment

### Vercel (recommended)

1. Import the repository on [vercel.com](https://vercel.com)
2. Add your environment variables in the Vercel project settings
3. Deploy — Vercel detects Next.js automatically

The project uses SSG (`generateStaticParams`) for experiment and note detail pages, so it deploys as a fully static site with no serverless functions required (unless you add live API routes).

### Other platforms

```bash
npm run build
npm run start
```

The production build outputs to `.next/`. For static export, add `output: 'export'` to `next.config.ts` (note: this disables dynamic routes if any are added later).

## Contributing

Eggthropic is open source. Contributions are welcome for:

- **Experiment ideas:** Open an issue describing the experiment you'd like to see
- **Content fixes:** If you spot a factual error or outdated reference, open a PR
- **Bug fixes:** For UI or code bugs, please include reproduction steps
- **Community Lab:** If you're interested in helping build the contribution pipeline, open an issue

**Content rules:**
- No invented features or speculative claims about Claude or Anthropic products
- All references must link to official Anthropic or MCP documentation
- Experiments must include honest failure analysis — do not omit what didn't work
- No Anthropic branding, logos, or anything that implies official affiliation

## License

This project is source-available under the MIT License. See `LICENSE` for details.

Note: The experiments and notes content (in `src/lib/`) is factual documentation of independent experiments. It may be used and adapted with attribution. Official Anthropic documentation, trademarks, and product names belong to Anthropic and are referenced here for educational purposes only.

## Acknowledgments

Content is informed by official Anthropic documentation, the MCP specification, and Anthropic Engineering blog posts. All sources are cited within each experiment and note.

---

*Eggthropic is not affiliated with Anthropic. Claude, Claude Code, and Anthropic are trademarks of Anthropic PBC.*
