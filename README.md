# Eggthropic

Espacio personal de formación continua con laboratorios técnicos sobre Claude, agentes de IA y SAP.

> **Disclaimer:** Eggthropic is an independent experimental project and is not affiliated with, endorsed by, or officially connected to Anthropic.

## Mi colección de EGGs

Cada EGG es una formación con un objetivo técnico y unidades que se pueden completar. Las bandejas agrupan temas relacionados en 6, 12, 24 o 32 huecos. En los cursos de SaetaIA cada lección tiene su propio huevo. En `src/lib/eggs.ts` se asocian los contenidos de la biblioteca con los doce EGGs iniciales. La ruta SAP conserva sus 29 lecciones y Claude Architect conserva sus 40 casos y su numeración.

- En la portada, usa **Nuevo EGG** para definir tu objetivo y tus prácticas. Puedes escribir una bandeja nueva o seleccionar una existente. Para ampliar una formación personal, abre el huevo y elige **Añadir otra práctica**.
- Los casos de Claude Architect se completan acertando la decisión y las lecciones de SAP mantienen su cuestionario. El resto de prácticas se marca manualmente. El huevo blanco cambia a crema al comenzar y a marrón con brillo al terminar.
- En **Historial** puedes exportar e importar una copia JSON de las formaciones personales, fechas de estudio, apuntes y unidades completadas. Se conservan las notas y los EGGs ya presentes en el navegador de destino. El archivo no incluye credenciales, audios, respuestas de los cuestionarios ni información del CV. Guarda la copia como información personal.
- En modo invitado, el progreso es local a cada perfil del navegador y origen. Exporta una copia al cambiar de dispositivo, de una vista previa a producción o de dominio. Los casos antiguos sin fecha aparecen agrupados por separado.

## Cuentas personales opcionales

Sin configuración, la aplicación funciona como invitado. El alumnado puede llevar sus avances a una cuenta exportando antes una copia desde **Mi cuenta** o **Historial** e importándola al entrar. Así se evita atribuir automáticamente los datos de un navegador compartido a la primera persona que se identifique.

1. En un proyecto Supabase de pruebas aplica `supabase/migrations/20261215121838_learning_progress.sql`. Comprueba que cada usuario solo pueda leer y modificar su fila y que un visitante anónimo no tenga acceso.
2. En Supabase Auth registra la URL exacta de retorno de cada entorno permitido, por ejemplo `https://<dominio-de-prueba>/cuenta`. Configura los proveedores elegidos y sus credenciales en el panel de autenticación. Para correo público configura antes el envío SMTP. Abre el enlace de acceso en el mismo navegador.
3. En Vercel establece `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `NEXT_PUBLIC_LOGIN_PROVIDERS` solo en la rama de prueba. Indica únicamente los proveedores habilitados, separados por comas (`email,google,github`). Usa la clave publicable. Las claves secretas y de servicio nunca se incluyen en el cliente. Vuelve a compilar.
4. Prueba en dos perfiles del navegador. Completa una lección en uno, abre la misma cuenta en el otro y verifica la lección. Con otra cuenta comprueba que la colección personal esté vacía. Cierra sesión y comprueba los datos del invitado.

La cuenta guarda bandejas, EGGs, apuntes, fechas, casos de Architect y ejercicios de la ruta SAP, incluidas las respuestas. El perfil del CV queda en la pestaña. La copia JSON manual también excluye las respuestas. La sesión dura mientras esté abierta la pestaña. Recarga para consultar cambios hechos desde otro dispositivo. Si hay dos ediciones simultáneas, la segunda se detiene. Exporta una copia antes de recuperar la versión remota o cerrar la pestaña con cambios pendientes.

Ejecuta `node --test tests/*.test.mjs` con Node 24, `npm run lint` y `npm run build` antes de publicar.

## Live Lab

`/live` permite comparar una petición con los datos ya incluidos y una consulta a una herramienta de lectura. La demo local usa las mismas funciones de orquestación con respuestas de ejemplo y omite las métricas. Para probarlo sin coste selecciona **Probar demo sin código de acceso**.

Para activar la ejecución real configura `LIVE_LAB_ACCESS` en el entorno de servidor correspondiente. Usa un valor aleatorio privado de al menos 20 caracteres. Este código autoriza el gasto de la ejecución y se introduce en la página, nunca en una URL. No lo compartas. En Vercel, la función usa la identidad OIDC del proyecto para AI Gateway. En desarrollo local admite `AI_GATEWAY_API_KEY` o `VERCEL_OIDC_TOKEN`. Mantén todas las credenciales fuera del repositorio y del código cliente. Vuelve a desplegar cuando cambie la configuración.

La comprobación de acceso consulta el estado de la cuenta sin invocar un modelo. El proveedor puede exigir una verificación adicional al solicitar una generación. Si aparece `customer_verification_required`, el titular debe completar la verificación en Vercel. El acceso a la página y la demo siguen disponibles.

La comparación solicita como máximo tres respuestas de Claude Haiku 4.5 con un límite individual de 160 tokens de salida. Los escenarios usan registros ficticios y un catálogo cerrado de herramientas. La aplicación valida cada nombre y referencia antes de responder con `tool_result`. Al primer fallo conserva las trazas disponibles y detiene la ejecución. Las métricas se obtienen de las respuestas reales del proveedor, sin reintentos automáticos. Ejecuta `node --test tests/*.test.mjs` en Node 24 para comprobar el temario, los límites del bucle y la suma de tokens con datos de prueba.

## What's inside

| Area | Description |
|------|-------------|
| `/` | Colección de EGGs |
| `/historial` | Actividad y copias de seguridad |
| `/live` | Comparación de arquitecturas y tokens |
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
- **Deployment:** Next.js and Vercel Functions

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
# See the Live Lab section for optional server configuration

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

See `.env.example` for all available variables. The local demos require no credentials.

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

The content pages use SSG. The Live Lab API and the SAP lesson selector require a Next.js server.

### Other platforms

```bash
npm run build
npm run start
```

The production build outputs to `.next/`.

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
