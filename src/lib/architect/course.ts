export type Simulator = "loop" | "mcp" | "paths" | "invoice" | "context";
type Decision = { label: string; output: string; why: string };

export type Practice = {
  id: string;
  title: string;
  scenario: string;
  choices: [Decision, Decision, ...Decision[]];
  solution: number;
  simulator?: Simulator;
  example?: { label: string; body: string; task: string };
  /** Inicio del fragmento del episodio, en segundos. */
  seconds?: number;
};

export type Topic = {
  slug: string;
  title: string;
  summary: string;
  weight?: number;
  reference: [string, string];
  related: [string, string];
  audio?: string;
  materials?: [label: string, url: string][];
  cases: Practice[];
};

export const guide =
  "https://cc.sj-cdn.net/instructor/6nizmqk8tpzpfjvt6qmmav7rh/public/1794946250/Claude_Certified_Architect_-_Foundations_Exam_Guide.pdf";
export const saeta = "https://www.saetaia.com/aprende/ruta/cert-architect-f";

export const topics: Topic[] = [
  {
    slug: "como-es-el-examen",
    title: "Cómo leer un escenario",
    summary:
      "Identifica el requisito que decide entre dos soluciones plausibles.",
    reference: ["Guía del examen", guide],
    related: ["Asistente SAP HR", "/artefactos/sap-hr-assistant-demo"],
    cases: [
      {
        id: "0.1",
        title: "La restricción decisiva",
        scenario:
          "Soporte quiere cerrar más incidencias de nómina sin intervención humana. Auditoría exige verificar la identidad antes de mostrar cualquier recibo. El agente olvida el paso en 2 de cada 100 conversaciones. ¿Qué cambio probarías?",
        choices: [
          {
            label: "Añadir al prompt diez ejemplos de verificación correcta",
            output: "Prueba sin verificar → recibo accesible",
            why: "Los ejemplos pueden mejorar la media, pero la herramienta sigue aceptando una consulta sin verificar. Prueba a llamarla directamente.",
          },
          {
            label:
              "Exigir una sesión verificada en la función que devuelve el recibo",
            output: "Sesión sin verificar → acceso denegado",
            why: "La palabra clave es «cualquier». El servidor comprueba identidad y titularidad en cada petición, incluso si el agente se salta un paso.",
          },
        ],
        solution: 1,
      },
    ],
  },
  {
    slug: "arquitectura-agentica",
    title: "Arquitectura de agentes",
    weight: 27,
    summary: "Controla el bucle, reparte tareas y decide cuándo intervenir.",
    reference: [
      "Agentes y flujos de trabajo",
      "https://www.anthropic.com/engineering/building-effective-agents",
    ],
    related: [
      "Asistente funcional de SAP HR",
      "/experiments/sap-hr-functional-ai-assistant",
    ],
    cases: [
      {
        id: "1.1",
        example: {
          label: "Mensaje de usuario",
          body: '{"role":"user","content":[\n  {"type":"tool_result","tool_use_id":"01","content":"pagado"},\n  {"type":"tool_result","tool_use_id":"02","content":"en reparto"}\n]}',
          task: "Quita el bloque 02 y busca en el simulador qué petición queda sin resolver.",
        },
        title: "El bucle y stop_reason",
        simulator: "loop",
        scenario:
          "Un agente responde «Voy a comprobar el pedido». El mensaje incluye dos solicitudes de herramienta y stop_reason = tool_use. ¿Cómo evitas que el cliente se quede esperando?",
        choices: [
          {
            label:
              "Ejecutar ambas consultas y devolver sus resultados en el siguiente turno",
            output: "tool_use × 2 → tool_result × 2 → end_turn",
            why: "Conserva el mensaje completo del asistente. Devuelve cada resultado con su tool_use_id en un mismo mensaje de usuario y vuelve a consultar el modelo.",
          },
          {
            label: "Cerrar el turno porque ya hay texto para el cliente",
            output: "Pedido 42 → estado desconocido",
            why: "El texto puede acompañar a una petición de herramientas. El controlador debe leer stop_reason antes de dar por terminada la tarea.",
          },
        ],
        solution: 0,
      },
      {
        id: "1.2",
        example: {
          label: "Instrucción para el coordinador",
          body: "Revisa tres frentes: código Z, procesos e interfaces. Para cada uno devuelve responsable, evidencia y cobertura. Si falta evidencia, crea una tarea acotada para conseguirla.\nInformes recibidos: 12 objetos Z, 3 procesos.",
          task: "Omite el informe de interfaces. Debe quedar una tarea abierta antes de estimar.",
        },
        title: "Coordinador y subagentes",
        scenario:
          "Para estimar una migración, un agente analiza código Z y otro revisa procesos. Ambos entregan informes, pero faltan las interfaces. ¿Dónde corriges el problema?",
        choices: [
          {
            label: "Aumentar el tiempo de ejecución de ambos agentes",
            output: "2 informes más largos · 0 interfaces",
            why: "Ningún encargo incluía interfaces. Dar más tiempo a los especialistas no cubre el trabajo sin asignar.",
          },
          {
            label:
              "Hacer que el coordinador contraste los informes con una lista de cobertura",
            output: "Código ✓ · procesos ✓ · interfaces → nueva tarea",
            why: "El coordinador conserva la petición original, detecta huecos, delega el trabajo pendiente y sintetiza las pruebas.",
          },
        ],
        solution: 1,
      },
      {
        id: "1.3",
        example: {
          label: "Encargo a un subagente",
          body: "Analiza en modo lectura los candidatos ZSD_01 y ZMM_02. Limita la revisión a los paquetes ZSD y ZMM. Excluye nómina, incluido ZPAY. Devuelve por objeto el paquete, la evidencia y el motivo de cualquier exclusión.",
          task: "Añade ZPAY a los candidatos. Debe quedar registrado como excluido.",
        },
        title: "Qué recibe cada subagente",
        scenario:
          "El usuario ha excluido los objetos de nómina. Un subagente recién creado propone modificar ZPAY. ¿Qué le envías al delegar?",
        choices: [
          {
            label:
              "Objetivo, exclusiones, objetos permitidos y formato de entrega",
            output: "ZPAY → fuera del alcance",
            why: "Una tarea aislada necesita contexto explícito. Para impedir escrituras, limita también sus herramientas y permisos.",
          },
          {
            label:
              "La orden «continúa según lo acordado» junto con el nombre del módulo",
            output: "Exclusiones recibidas → ninguna",
            why: "El subagente puede trabajar con un contexto independiente. No des por hecho que ve la conversación del coordinador.",
          },
        ],
        solution: 0,
      },
      {
        id: "1.4",
        example: {
          label: "Datos del traspaso",
          body: '{\n  "pedido": 42, "importeCentimos": 24000,\n  "identidadVerificada": true,\n  "umbralCentimos": 20000,\n  "aprobacionInterna": "pendiente",\n  "ejecutado": false\n}',
          task: "Compara un importe de 20000 céntimos con otro de 20001. Solo el segundo supera el umbral.",
        },
        title: "Orden obligatorio y traspaso",
        scenario:
          "Para devolver más de 200 € hace falta aprobación. El cliente solicita 240 € y ya ha acreditado su identidad. ¿Cómo evitas repetir la conversación al escalar?",
        choices: [
          {
            label: "Pedir otra confirmación al cliente y ejecutar el abono",
            output: "240 € · falta la aprobación interna",
            why: "El consentimiento del cliente y la autorización interna son requisitos distintos.",
          },
          {
            label:
              "Bloquear el abono y pasar a soporte pedido, importe y comprobaciones",
            output: "Pendiente de aprobación · pedido 42 · 240 €",
            why: "Valida el límite en el servicio de pagos. La persona recibe las evidencias y la decisión pendiente sin tener que reconstruirlas.",
          },
        ],
        solution: 1,
      },
      {
        id: "1.5",
        example: {
          label: "Pseudocódigo del control previo",
          body: "PreToolUse(herramienta, sesion):\n  si herramienta == 'activar_objeto':\n    si no autorizado(sesion): devolver DENEGAR\n  devolver CONTINUAR_CON_PERMISOS_NORMALES",
          task: "Prueba una lectura y una activación sin autorización. Solo la primera debe seguir adelante.",
        },
        title: "Hooks antes y después",
        scenario:
          "En desarrollo se permite leer objetos ABAP, pero la activación requiere autorización previa. ¿En qué momento interceptas la llamada del agente?",
        choices: [
          {
            label: "En PreToolUse, antes de enviar la activación",
            output: "PreToolUse → denegada · 0 activaciones",
            why: "El hook puede frenar la acción antes del efecto. Refuerza el control con permisos del sistema. Usa PostToolUse para normalizar o registrar resultados.",
          },
          {
            label: "En PostToolUse, ocultando la respuesta de activación",
            output: "1 activación · respuesta oculta",
            why: "Un filtro posterior solo transforma el resultado que recibe el agente. La operación ya se ejecutó.",
          },
        ],
        solution: 0,
      },
      {
        id: "1.6",
        example: {
          label: "Inventario inicial",
          body: "Z_A: CALL FUNCTION 'Z_VIEJA'.\nZ_B: CALL FUNCTION lv_func.\nZ_C: CALL FUNCTION 'Z_VIEJA' EXCEPTIONS OTHERS = 1.",
          task: "Separa las llamadas directas de las dinámicas. No cierres el análisis hasta resolver el nombre que contiene lv_func.",
        },
        title: "Descomponer una migración",
        scenario:
          "Hay que sustituir una función antigua. Conoces su nombre, pero desconoces cuántos programas la llaman y qué excepciones manejan. ¿Cómo divides el trabajo?",
        choices: [
          {
            label:
              "Repartir los tres programas más conocidos y dar por cerrado el alcance",
            output: "3 revisados · cobertura desconocida",
            why: "Una lista fija funciona si conoces el universo de trabajo. Aquí podrías omitir consumidores.",
          },
          {
            label:
              "Inventariar las referencias y agruparlas por tipo de llamada antes de delegar",
            output: "14 referencias → 3 grupos → 14 verificaciones",
            why: "La primera exploración determina las siguientes tareas. Al final, contrasta cada grupo con el inventario inicial.",
          },
        ],
        solution: 1,
      },
      {
        id: "1.7",
        example: {
          label: "Opciones del Agent SDK en Python",
          body: "from claude_agent_sdk import ClaudeAgentOptions\n\ndef rama(session_id, carpeta):\n    return ClaudeAgentOptions(\n        resume=session_id, fork_session=True, cwd=carpeta\n    )",
          task: "Crea dos opciones desde el mismo ID. Comprueba que cada ejecución genera una sesión distinta. Usa un directorio diferente en cada prueba.",
        },
        title: "Reanudar o bifurcar una sesión",
        scenario:
          "Quieres comparar una solución con CDS y otra con ABAP a partir del mismo diagnóstico, sin mezclar los argumentos de ambas. ¿Qué haces?",
        choices: [
          {
            label:
              "Crear dos ramas de conversación desde el diagnóstico y aislar también los ficheros",
            output: "Diagnóstico → sesión CDS / sesión ABAP",
            why: "Bifurcar conserva un punto de partida común. Las sesiones por sí solas no duplican el directorio de trabajo. Usa entornos separados si vas a editar.",
          },
          {
            label:
              "Reanudar la misma sesión dos veces seguidas, conservando las conclusiones de CDS",
            output: "Sesión ABAP → incluye ya la propuesta CDS",
            why: "Reanudar sirve para continuar el mismo trabajo. Aquí introduciría las conclusiones de una alternativa en la otra.",
          },
        ],
        solution: 0,
      },
    ],
  },
  {
    slug: "diseno-herramientas-mcp",
    title: "Herramientas y MCP",
    weight: 18,
    summary:
      "Define qué puede hacer cada agente y cómo responde ante un fallo.",
    reference: [
      "Herramientas del protocolo MCP",
      "https://modelcontextprotocol.io/specification/latest/server/tools",
    ],
    related: ["Explicador visual de MCP", "/experiments/mcp-visual-explainer"],
    cases: [
      {
        id: "2.1",
        example: {
          label: "Descripción de herramienta",
          body: "rastrear_envio(id_pedido)\nDevuelve transportista, estado de entrega y fecha estimada. Úsala para localizar un envío. Para cargos y abonos usa consultar_pago.",
          task: "¿Qué función elegirías para «¿ya me lo han cobrado?»? La descripción debe redirigirte al pago.",
        },
        title: "Descripciones sin solapamientos",
        scenario:
          "El cliente pregunta por el estado de su envío. El agente consulta el pedido y responde «pagado». ¿Qué cambio harías en el catálogo?",
        choices: [
          {
            label:
              "Separar consultar_pago(id_pedido) y rastrear_envio(id_pedido), indicando qué devuelve cada una",
            output: "rastrear_envio(42) → en reparto",
            why: "Describe entradas, límites y contraejemplos. Un pedido puede estar pagado y seguir en el almacén.",
          },
          {
            label:
              "Colocar consultar_pedido antes que consultar_estado y describir ambas como consultas generales",
            output: "consultar_pedido(42) → pagado",
            why: "Cambiar el orden deja sin resolver qué significa «estado» para cada herramienta.",
          },
        ],
        solution: 0,
      },
      {
        id: "2.2",
        example: {
          label: "Política de recuperación",
          body: "si resultado.isError es falso: devolver resultado\nsi lectura y resultado.structuredContent?.isRetryable y intentos < 2:\n  esperar y repetir la lectura\nen otro caso: informar del error y del último intento",
          task: "Simula un timeout seguido de una respuesta sin pedidos. Debe haber dos lecturas y un resultado vacío válido.",
        },
        title: "Errores y reintentos",
        simulator: "mcp",
        scenario:
          "Una consulta MCP al historial de pedidos falla por tiempo de espera. El asistente asegura que el cliente nunca compró. ¿Qué debe devolver la herramienta?",
        choices: [
          {
            label:
              "Una lista vacía con una advertencia en el registro del servidor",
            output: "[] → 0 pedidos",
            why: "Desde el agente, una lista vacía es indistinguible de una consulta correcta sin coincidencias.",
          },
          {
            label:
              "isError y detalles que permitan decidir si se puede reintentar",
            output: "transient → reintento limitado",
            why: "Distingue un fallo recuperable de una ausencia de resultados. La categoría y la política de reintento forman parte del contrato de tu aplicación.",
          },
        ],
        solution: 1,
      },
      {
        id: "2.3",
        example: {
          label: "Fragmento de petición",
          body: '{\n  "tool_choice": {\n    "type": "tool",\n    "name": "registrar_factura_borrador"\n  }\n}',
          task: "Sustituye tool por any y añade una segunda herramienta de lectura al catálogo. Comprueba qué llamadas permite cada configuración.",
        },
        title: "Permisos y tool_choice",
        scenario:
          "Un extractor debe llamar a registrar_factura_borrador en cada ejecución normal. El catálogo incluye también pagar_factura. ¿Qué configuración usarías?",
        choices: [
          {
            label: "Exponer todo el catálogo y fijar tool_choice en any",
            output: "Cualquier herramienta disponible es elegible",
            why: "any exige usar alguna herramienta, pero permite elegir la equivocada. El extractor tampoco necesita permisos de pago.",
          },
          {
            label:
              "Exponer solo el registro de borradores y elegir esa herramienta por nombre",
            output: "tool_choice → tool · registrar_factura_borrador",
            why: "En un modelo compatible, la selección forzada dirige la llamada. Valida sus argumentos y restringe los permisos del servicio por separado.",
          },
        ],
        solution: 1,
      },
      {
        id: "2.4",
        example: {
          label: ".mcp.json de ejemplo",
          body: '{\n  "mcpServers": {\n    "desarrollo": {\n      "type": "http",\n      "url": "https://dev.example.org/mcp",\n      "headers": {"Authorization": "Bearer ${DEV_MCP_TOKEN}"}\n    }\n  }\n}',
          task: "El dominio es ficticio. Localiza qué valor debe proporcionar cada usuario fuera de Git.",
        },
        title: "Compartir un servidor MCP",
        scenario:
          "Todo el equipo necesita la misma configuración MCP de desarrollo. Cada persona usa una credencial distinta. ¿Qué guardas en Git?",
        choices: [
          {
            label:
              "Un .mcp.json de proyecto con referencias a variables de entorno",
            output: "Proyecto compartido · credencial local",
            why: "El repositorio describe la conexión común. Cada usuario configura sus valores de forma privada y revisa el servidor antes de aprobarlo.",
          },
          {
            label:
              "Las instrucciones para copiar tu configuración personal completa",
            output: "Nuevos equipos → configuración divergente",
            why: "Duplicar configuraciones personales dificulta versionar el servidor del proyecto y puede arrastrar credenciales ajenas.",
          },
        ],
        solution: 0,
      },
      {
        id: "2.5",
        example: {
          label: "Instrucción para Claude Code",
          body: "Busca Z_CALC en el contenido de los archivos *.abap. Lee cinco líneas a cada lado de cada resultado. Separa llamadas de comentarios y propón un diff mínimo para la primera llamada. No edites nada.",
          task: "Prueba primero sin editar. El resultado debe incluir fichero y línea de cada llamada candidata.",
        },
        title: "Glob, Grep, Read y Edit",
        scenario:
          "Buscas el literal Z_CALC en cientos de ficheros .abap para ajustar una sola llamada. ¿Cómo reduces las lecturas innecesarias?",
        choices: [
          {
            label: "Usar Glob con el nombre *Z_CALC* y abrir los resultados",
            output: "report_pago.abap → omitido",
            why: "Glob filtra rutas. El texto que buscas puede aparecer dentro de un fichero con otro nombre.",
          },
          {
            label:
              "Usar Grep sobre *.abap, leer el contexto y aplicar Edit a la coincidencia concreta",
            output: "Grep → Read → Edit · 1 cambio",
            why: "Filtra por contenido antes de leer. Comprueba que el fragmento identifica una única llamada y revisa el diff.",
          },
        ],
        solution: 1,
      },
    ],
  },
  {
    slug: "workflows-claude-code",
    title: "Claude Code en equipo",
    weight: 20,
    summary:
      "Prueba reglas por ruta, sesiones de planificación y revisiones en CI.",
    reference: [
      "Memoria y reglas de Claude Code",
      "https://code.claude.com/docs/en/memory",
    ],
    related: ["Anatomía de una skill", "/artefactos/agent-skill-anatomy"],
    cases: [
      {
        id: "3.1",
        example: {
          label: "CLAUDE.md de un proyecto de ejemplo",
          body: "## Comprobaciones antes de entregar\n- Ejecuta npm run lint y npm run build.\n- Informa del primer error reproducible con su fichero.\n- Si no has podido ejecutar una prueba, indica cuál.",
          task: "Contrasta las órdenes con los scripts del package.json antes de usarlo en otro repositorio.",
        },
        title: "El alcance de CLAUDE.md",
        scenario:
          "Solo en tu portátil Claude recuerda cómo ejecutar las pruebas de este repositorio. La instrucción está en ~/.claude/CLAUDE.md. ¿Cómo la compartes?",
        choices: [
          {
            label: "Llevar el comando común al CLAUDE.md versionado en la raíz",
            output: "Clon limpio → comando disponible",
            why: "La guía del proyecto viaja con el código. Reserva las preferencias personales para tu configuración de usuario.",
          },
          {
            label: "Mover el comando al CLAUDE.local.md ignorado por Git",
            output: "Clon limpio → comando ausente",
            why: "Las instrucciones locales siguen fuera del repositorio. Comprueba el resultado en un clon nuevo.",
          },
        ],
        solution: 0,
      },
      {
        id: "3.2",
        example: {
          label: ".claude/skills/revisar-orden/SKILL.md",
          body: "---\nname: revisar-orden\ndescription: Revisa una orden de transporte sin liberarla.\ndisable-model-invocation: true\n---\nRevisa $ARGUMENTS en modo lectura. Si falta la lista de objetos, pídela. Enumera dependencias, pruebas pendientes y bloqueos.",
          task: "Invoca /revisar-orden DEVK900001 con una orden de prueba. Si faltan los objetos, debe pedir la lista.",
        },
        title: "Una skill para el equipo",
        scenario:
          "Cada revisión de transporte sigue una lista de doce pasos. Quieres que el equipo pueda invocarla como /revisar-orden bajo demanda. ¿Dónde la defines?",
        choices: [
          {
            label:
              "Pegar la lista en el CLAUDE.md raíz con el título /revisar-orden",
            output: "12 pasos en todas las sesiones",
            why: "Una cabecera de Markdown no registra un comando. Los pasos se cargarían incluso al trabajar en otra tarea.",
          },
          {
            label:
              "Versionar .claude/skills/revisar-orden/SKILL.md con sus instrucciones",
            output: "/revisar-orden → lista de revisión",
            why: "Una skill del proyecto encapsula el procedimiento. Si solo debe iniciarla la persona, usa disable-model-invocation en los metadatos.",
          },
        ],
        solution: 1,
      },
      {
        id: "3.3",
        example: {
          label: ".claude/rules/pruebas.md",
          body: '---\npaths: ["**/*.test.ts"]\n---\nPara cada cálculo monetario, cubre cero, importe negativo y redondeo a dos decimales.',
          task: "Cambia el patrón en el simulador para ver qué archivos reciben esta instrucción.",
        },
        title: "Reglas por ruta",
        simulator: "paths",
        scenario:
          "Los tests de nómina y de compras están repartidos por varios paquetes. Solo los ficheros .test.ts deben recibir las normas de pruebas. ¿Qué regla usarías?",
        choices: [
          {
            label: "Un CLAUDE.md en la carpeta tests de la raíz",
            output: "src/payroll/net.test.ts → sin regla",
            why: "Las pruebas que viven junto al código se quedan fuera de ese árbol.",
          },
          {
            label: "Una regla en .claude/rules/ con paths para **/*.test.ts",
            output: "src/payroll/net.test.ts → regla activa",
            why: "El patrón selecciona por extensión en cualquier nivel. Las instrucciones se añaden al trabajar con archivos coincidentes.",
          },
        ],
        solution: 1,
      },
      {
        id: "3.4",
        example: {
          label: "Encargo en modo plan",
          body: "Actualmente orderId llega como número. Debe pasar a cadena para conservar ceros iniciales. Sin editar, inventaría productores, consumidores y pruebas. Propón una transición compatible y un criterio de reversión.",
          task: "Busca un consumidor que todavía espere un número. El plan debe explicar cómo seguirá funcionando.",
        },
        title: "Planificar antes de editar",
        scenario:
          "Vas a cambiar el formato de un identificador compartido por tres servicios. Hay consumidores externos sin inventariar. ¿Cómo empiezas?",
        choices: [
          {
            label:
              "Explorar en modo plan, localizar consumidores y acordar una transición compatible",
            output: "3 servicios + 2 integraciones → plan de transición",
            why: "La incertidumbre afecta al diseño de la migración. Conviene revisar contratos y pruebas antes de cambiar el primer fichero.",
          },
          {
            label:
              "Aplicar el cambio directamente y confiar en las pruebas de un servicio",
            output: "Pruebas locales ✓ · integraciones sin verificar",
            why: "La ejecución directa encaja en cambios acotados. Aquí el contrato sale del servicio que estás probando.",
          },
        ],
        solution: 0,
      },
      {
        id: "3.5",
        example: {
          label: "Casos de prueba",
          body: "2024-02-29 → válida\n2023-02-29 → inválida\n1900-02-29 → inválida\n2000-02-29 → válida",
          task: "Reproduce el defecto y verifica también el cambio de siglo. El año 1900 no fue bisiesto.",
        },
        title: "Refinar con un caso que falla",
        scenario:
          "Un conversor de fechas funciona salvo el último día de febrero de un año bisiesto. ¿Qué aportas en la siguiente iteración?",
        choices: [
          {
            label:
              "Solicitar una reescritura completa para hacer el código más robusto",
            output: "Nueva implementación · fallo sin reproducir",
            why: "Una orden amplia dificulta saber si el cambio resuelve exactamente el defecto observado.",
          },
          {
            label:
              "Añadir un test para 2024-02-29 con el resultado esperado y otro para 2023",
            output: "Caso válido ✓ · fecha inválida rechazada ✓",
            why: "Ejecuta primero la prueba que reproduce el fallo y después la batería completa. Así detectas regresiones al corregirlo.",
          },
        ],
        solution: 1,
      },
      {
        id: "3.6",
        example: {
          label: "Revisión en una terminal de prueba",
          body: 'git diff --cached | claude -p "Resume los cambios recibidos por stdin" --output-format json --tools ""',
          task: "El ejemplo envía el diff a Claude Code si lo ejecutas. Usa solo datos sintéticos y comprueba el código de salida antes de procesar la respuesta.",
        },
        title: "Claude Code en CI/CD",
        scenario:
          "Una revisión en CI queda esperando entrada interactiva. El siguiente paso necesita leer el resultado como JSON. ¿Cómo lanzas la revisión?",
        choices: [
          {
            label: 'claude -p "Revisa el diff" --output-format json',
            output: "Proceso no interactivo → respuesta JSON",
            why: "Entrega el diff al proceso, limita las herramientas y comprueba su código de salida. Si necesitas campos concretos en el resultado, añade --json-schema.",
          },
          {
            label: 'claude "Revisa el diff y responde en JSON"',
            output: "Sesión interactiva → espera de entrada",
            why: "Pedir JSON en el texto no cambia el modo de ejecución del cliente ni define el formato de transporte.",
          },
        ],
        solution: 0,
      },
    ],
  },
  {
    slug: "prompt-engineering-prod",
    title: "Prompts y datos estructurados",
    weight: 20,
    summary:
      "Reduce falsos positivos y detecta facturas válidas en forma pero erróneas en importe.",
    reference: [
      "Salidas estructuradas",
      "https://platform.claude.com/docs/en/build-with-claude/structured-outputs",
    ],
    related: ["Validador de cargas IT2010", "/artefactos/validador-it2010"],
    cases: [
      {
        id: "4.1",
        example: {
          label: "Prompt de evaluación",
          body: "Revisa este cambio. Marca un defecto solo si puedes aportar una entrada concreta, el resultado esperado y el observado. Omite preferencias de estilo. Si falta evidencia, devuelve una lista vacía.\nCambio: precio / unidades sin verificar unidades.",
          task: "Prueba con un cambio de nombre y con una división por cero. Solo el segundo debe generar un bloqueo.",
        },
        title: "Criterios de revisión",
        scenario:
          "El revisor bloquea cambios por preferencias de estilo aun cuando el equipo solo quiere errores que afecten al resultado. ¿Qué instrucción pruebas?",
        choices: [
          {
            label: "«Revisa con máximo rigor y marca todo lo mejorable»",
            output: "Bloqueo · nombre de variable corto",
            why: "La orden incluye mejoras estéticas. Un ejemplo de lo que debe ignorarse ayudaría a fijar el límite.",
          },
          {
            label:
              "«Bloquea solo si puedes mostrar entrada, valor esperado y valor incorrecto. Omite estilo»",
            output: "Entrada 0 → esperado 0 · obtenido null",
            why: "Un criterio observable permite auditar cada hallazgo. Comprueba también cuántos defectos reales se pierden con el nuevo filtro.",
          },
        ],
        solution: 1,
      },
      {
        id: "4.2",
        example: {
          label: "Ejemplos de clasificación",
          body: "«No ha llegado ningún ingreso» → AUSENTE (no hay pago)\n«Me han pagado la mitad» → PARCIAL (hay pago)\n«Esperaba 900 € y llegaron 800 €» → ¿?",
          task: "La tercera frase debería clasificarse como pago parcial. Prueba después con «no recibí nada».",
        },
        title: "Few-shot con casos frontera",
        scenario:
          "«No he cobrado» y «He cobrado menos» acaban en la misma cola de soporte. Solo puedes añadir dos ejemplos al prompt. ¿Cuáles eliges?",
        choices: [
          {
            label:
              "Un pago ausente y otro parcial, con su etiqueta y la pista que los separa",
            output: "«Me faltan 50 €» → importe parcial",
            why: "Los ejemplos contrastan la frontera entre clases. Evalúa con frases distintas de las usadas para enseñar la distinción.",
          },
          {
            label:
              "Dos versiones de «No he cobrado» etiquetadas como pago ausente",
            output: "Categoría parcial → sin ejemplo",
            why: "Las paráfrasis ilustran una sola categoría. Sigue faltando la señal que permite reconocer una diferencia de importe.",
          },
        ],
        solution: 0,
      },
      {
        id: "4.3",
        example: {
          label: "JSON Schema",
          body: '{\n  "type": "object",\n  "properties": {"pedido": {"type": ["string", "null"]}},\n  "required": ["pedido"],\n  "additionalProperties": false\n}',
          task: "Contrasta un objeto con pedido nulo y otro vacío. El segundo incumple required.",
        },
        title: "JSON Schema y campos ausentes",
        scenario:
          "El consumidor exige la clave pedido en todas las facturas, pero algunos proveedores no incluyen esa referencia. ¿Qué contrato defines?",
        choices: [
          {
            label:
              'Clave obligatoria con tipo ["string","null"] e instrucción de usar null si falta',
            output: '{"pedido":null}',
            why: "Mantienes la forma estable y representas la ausencia. Comprueba aparte que cualquier referencia extraída exista en la fuente.",
          },
          {
            label:
              "Clave obligatoria de tipo string con una referencia inventada como valor de ejemplo",
            output: '{"pedido":"PED-000"}',
            why: "Exigir siempre texto puede inducir un identificador ficticio que el consumidor confunda con un pedido real.",
          },
        ],
        solution: 0,
      },
      {
        id: "4.4",
        example: {
          label: "Mensaje para una segunda lectura",
          body: "El documento indica base 100 €, IVA 21 € y total 120 €. La suma difiere en 1 €. Relee las tres cifras y busca descuentos. Devuelve el fragmento que justifica cada importe. Si persiste el descuadre, marca revisión.",
          task: "Si el original también dice 120 €, conserva la discrepancia para revisión humana.",
        },
        title: "Validar y reintentar",
        simulator: "invoice",
        scenario:
          "El extractor devuelve base 100 €, IVA 21 € y total 120 €. Los tres campos cumplen el esquema y no hay otros conceptos. ¿Qué haces antes de contabilizar?",
        choices: [
          {
            label: "Aceptar los valores si el JSON cumple el esquema",
            output: "Descuadre contable → 1,00 €",
            why: "Tres números válidos pueden ser incoherentes. Un esquema de tipos no comprueba esta suma.",
          },
          {
            label:
              "Calcular el descuadre, pedir una relectura de la fuente y escalar si persiste",
            output: "100 + 21 ≠ 120 → revisar original",
            why: "Devuelve la regla incumplida y la evidencia al extractor. Limita los intentos y evita sobrescribir la cifra del documento por cálculo.",
          },
        ],
        solution: 1,
      },
      {
        id: "4.5",
        example: {
          label: "Reconciliación de un lote",
          body: "Enviados por custom_id: F-17, F-18, F-19\nResultados: F-19 succeeded, F-17 succeeded, F-18 expired",
          task: "Identifica el documento pendiente aunque los resultados estén desordenados. Debe quedar F-18.",
        },
        title: "Procesamiento por lotes",
        scenario:
          "Hay 8000 facturas para mañana por la tarde y una consulta de caja que necesita respuesta inmediata. ¿Cómo separas las cargas?",
        choices: [
          {
            label:
              "Enviar las facturas a Message Batches con custom_id y resolver caja en línea",
            output: "Caja → petición directa · facturas → lote",
            why: "El lote admite trabajo diferido. Usa identificadores para reconciliar resultados aunque cambie el orden y recupera solo los fallidos.",
          },
          {
            label: "Meter caja al principio del lote para recibirla antes",
            output: "Caja → espera sin plazo inmediato",
            why: "La posición en la lista no garantiza una latencia interactiva ni el orden de los resultados.",
          },
        ],
        solution: 0,
      },
      {
        id: "4.6",
        example: {
          label: "Instrucción para una revisión transversal",
          body: 'Comprueba cada campo consumido contra la interfaz publicada. Para cada incompatibilidad indica productor, consumidor y una prueba de integración.\nAPI: { "order_id": 42 }\nCliente: mostrar(respuesta.id)',
          task: "Contrasta los dos lados del contrato. La propiedad que lee el cliente quedará indefinida.",
        },
        title: "Revisión independiente",
        scenario:
          "Un cambio de API parece correcto en cada fichero aislado, pero un consumidor sigue usando el contrato antiguo. ¿Qué falta en la revisión?",
        choices: [
          {
            label: "Repetir la misma revisión por fichero tres veces",
            output: "Contrato y consumidor siguen separados",
            why: "Varias pasadas con la misma evidencia parcial conservan el punto ciego.",
          },
          {
            label:
              "Añadir una pasada independiente que compare contratos y consumidores del diff completo",
            output: "Cliente espera id · API devuelve order_id",
            why: "Separa el análisis local de la compatibilidad transversal. Da al segundo revisor el cambio y el contrato sin adelantarle el veredicto anterior.",
          },
        ],
        solution: 1,
      },
    ],
  },
  {
    slug: "gestion-contexto",
    title: "Contexto y fiabilidad",
    weight: 15,
    summary:
      "Conserva las pruebas, mide la incertidumbre y decide cuándo escalar.",
    reference: [
      "Ingeniería de contexto",
      "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
    ],
    related: [
      "Asistente de consultas HCM",
      "/artefactos/sap-hr-assistant-demo",
    ],
    cases: [
      {
        id: "5.1",
        example: {
          label: "Memoria de trabajo",
          body: '{\n  "ticket": 82,\n  "entorno": {"valor":"DEV","origen":"mensaje 1"},\n  "fallo": "Z_PAY, línea 84",\n  "pendiente": "reproducir con importe cero"\n}',
          task: "Elimina el historial detallado y comprueba si otra persona podría retomar el diagnóstico.",
        },
        title: "Memoria de trabajo",
        simulator: "context",
        scenario:
          "Tras 60 mensajes se pierde la condición «solo entorno de pruebas». El agente propone ejecutar en producción. ¿Qué información conservas al compactar?",
        choices: [
          {
            label: "Los últimos diez mensajes y el resultado más largo",
            output: "Entorno → desconocido",
            why: "La recencia no mide la importancia. La restricción apareció en el primer mensaje.",
          },
          {
            label:
              "Un registro de hechos verificados, restricciones y decisiones con su origen",
            output: "Entorno DEV · origen mensaje 1",
            why: "Reinyecta los hechos en cada nueva fase. Para garantizar la restricción, limita además los permisos de ejecución.",
          },
        ],
        solution: 1,
      },
      {
        id: "5.2",
        example: {
          label: "Nota para el operador",
          body: "Motivo: el cliente pide atención personal.\nCargo: 45 €. Posibles pedidos: 17 y 38.\nFalta: fecha del cargo.\nAcción efectuada: ninguna devolución.",
          task: "Verifica que se pueda continuar sin pedir de nuevo el importe ni confirmar un pedido equivocado.",
        },
        title: "Ambigüedad y escalado",
        scenario:
          "Dos pedidos coinciden con el importe del cargo. La persona pide expresamente hablar con un operador. ¿Cuál es la siguiente acción?",
        choices: [
          {
            label:
              "Transferir a una persona con los dos candidatos y la comprobación pendiente",
            output: "Operador → 2 candidatos · 0 abonos",
            why: "Respeta la solicitud explícita. Si solo hubiera ambigüedad, podrías pedir una fecha u otro dato que separe los pedidos.",
          },
          {
            label:
              "Elegir el pedido más reciente y seguir preguntando hasta confirmar",
            output: "Se retrasa la transferencia solicitada",
            why: "La fecha es una pista, pero aquí la persona ya ha decidido cómo quiere continuar.",
          },
        ],
        solution: 0,
      },
      {
        id: "5.3",
        example: {
          label: "Resultado parcial del investigador",
          body: '{\n  "internas": ["A","B","C","D"],\n  "externa": {"estado":"timeout","intentos":2},\n  "cobertura": "parcial",\n  "pendiente": "contrastar la cifra publicada"\n}',
          task: "Simula que la segunda fuente devuelve cero coincidencias. Diferencia esa respuesta de la falta de acceso.",
        },
        title: "Propagar un fallo parcial",
        scenario:
          "El agente de investigación encuentra cuatro referencias internas. La fuente externa no responde tras dos intentos. ¿Qué recibe el coordinador?",
        choices: [
          {
            label:
              "Las cuatro referencias, la fuente pendiente, los intentos y el alcance afectado",
            output: "4 pruebas · cobertura externa incompleta",
            why: "Conserva el progreso útil y permite decidir entre otra fuente, un nuevo intento o una conclusión limitada.",
          },
          {
            label: "Solo las cuatro referencias, porque son correctas",
            output: "Informe presentado como exhaustivo",
            why: "Una fuente inaccesible deja una laguna de cobertura. Omitirla impide que el coordinador la trate.",
          },
        ],
        solution: 0,
      },
      {
        id: "5.4",
        example: {
          label: "Registro de exploración",
          body: "Revisión: abc123 (ejemplo)\nRuta: Z_TOTAL → Z_ROUND\nEvidencia: src/z_round.abap, línea 84\nHipótesis: redondeo antes de sumar\nSiguiente prueba: comparar 3 importes de 0,005",
          task: "Retoma la investigación con este registro. Relee la línea citada antes de dar la hipótesis por buena.",
        },
        title: "Explorar un repositorio grande",
        scenario:
          "Una investigación recorre cientos de clases y llena la ventana de contexto antes de localizar el origen de un redondeo. ¿Cómo replanteas la búsqueda?",
        choices: [
          {
            label: "Cargar las clases completas en orden de modificación",
            output: "Ventana llena · ruta del cálculo pendiente",
            why: "La fecha de edición no indica por dónde circula el importe. La mayor parte de los fragmentos puede ser irrelevante.",
          },
          {
            label:
              "Seguir las llamadas y registrar rutas, líneas e hipótesis para releer bajo demanda",
            output: "Z_TOTAL → Z_ROUND · línea 84",
            why: "Mantén un mapa de referencias y decisiones. Recupera el fragmento original cuando tengas que verificarlo, sobre todo después de compactar.",
          },
        ],
        solution: 1,
      },
      {
        id: "5.5",
        example: {
          label: "Conjunto de evaluación",
          body: "tipo,total,aciertos\nfactura,960,960\nabono,40,20",
          task: "Calcula los aciertos por grupo y en conjunto. Verás 100 %, 50 % y 98 %, respectivamente.",
        },
        title: "Calibrar la revisión humana",
        scenario:
          "El sistema acierta 980 de 1000 facturas. Los 20 fallos se concentran en 40 abonos. ¿Qué criterio usarías para decidir qué revisar?",
        choices: [
          {
            label:
              "Medir por tipo y campo, revisar los abonos y auditar una muestra del resto",
            output: "Abonos → 20/40 correctos · 50 %",
            why: "Contrasta la confianza con resultados reales de cada grupo. Una muestra de los casos aceptados ayuda a detectar errores silenciosos.",
          },
          {
            label:
              "Aceptar automáticamente todos los documentos con una confianza declarada superior al 98 %",
            output: "98 % global · riesgo por tipo oculto",
            why: "La exactitud agregada y la confianza de una predicción son medidas distintas. Hace falta validación por segmento.",
          },
        ],
        solution: 0,
      },
      {
        id: "5.6",
        example: {
          label: "Contexto recuperado",
          body: "[A · política v2 · enero] Dieta nacional de 35 €.\n[B · borrador sin fecha] Dieta nacional de 45 €.\nPregunta: ¿qué importe corresponde este mes?",
          task: "Incluye la referencia en cada afirmación. Sin vigencia confirmada de B, pide la fecha antes de elegir una cifra.",
        },
        title: "RAG y procedencia",
        scenario:
          "El buscador recupera dos políticas de dietas, una de 35 € y otra de 45 €. Falta la fecha de vigencia de la segunda. ¿Qué comunicas?",
        choices: [
          {
            label:
              "Usar 45 € porque su fragmento aparece primero en la búsqueda",
            output: "45 € · vigencia desconocida",
            why: "La relevancia en la recuperación no acredita que una política esté vigente.",
          },
          {
            label:
              "Citar ambas versiones con su origen y pedir confirmación de vigencia",
            output: "Doc. A → 35 € · Doc. B → 45 € · pendiente",
            why: "Vincula cada cifra a su fuente, conserva la discrepancia y aclara qué dato resolvería el conflicto antes de autorizar un importe.",
          },
        ],
        solution: 1,
      },
    ],
  },
  {
    slug: "patrones-produccion",
    title: "Patrones de producción",
    summary:
      "Combina varios objetivos en soporte, extracción, investigación y revisión de código.",
    reference: [
      "Herramientas de Claude",
      "https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools",
    ],
    related: ["Laboratorio SAP", "/sap"],
    cases: [
      {
        id: "P1",
        title: "Soporte · abono incierto",
        scenario:
          "La conexión se corta justo después de pedir un abono. El agente desconoce si el banco lo registró. ¿Cómo evitas pagar dos veces?",
        choices: [
          {
            label: "Repetir la petición como una operación nueva",
            output: "Posibles abonos → 2",
            why: "Un timeout describe la conexión. La primera operación podría haberse completado.",
          },
          {
            label:
              "Consultar la operación original y reutilizar su clave de idempotencia si el servicio lo permite",
            output: "Referencia 817 → ya contabilizada",
            why: "Reconcilia antes de repetir una escritura. Si el servicio no permite comprobar el estado o garantizar idempotencia, deriva la incidencia.",
          },
        ],
        solution: 1,
      },
      {
        id: "P2",
        title: "Extracción · una página ilegible",
        scenario:
          "Tras un lote de cien facturas, una llega sin total. El escaneo termina antes del pie y una segunda lectura devuelve lo mismo. ¿Qué entregas?",
        choices: [
          {
            label:
              "99 resultados validados y una incidencia con identificador y página incompleta",
            output: "99 disponibles · 1 pendiente de nuevo escaneo",
            why: "La fuente está incompleta. El reintento ya no aporta información. Conserva los resultados válidos y solicita una copia completa.",
          },
          {
            label: "Reprocesar las cien con un prompt más largo",
            output: "100 nuevas extracciones · misma página truncada",
            why: "Aumentar las instrucciones no recupera los píxeles ausentes y vuelve a gastar recursos en trabajo terminado.",
          },
        ],
        solution: 0,
      },
      {
        id: "P3",
        title: "Investigación · fuentes duplicadas",
        scenario:
          "Tres agentes respaldan la misma cifra. Al seguir los enlaces descubres que dos artículos citan el mismo informe del tercero. ¿Qué hace el coordinador?",
        choices: [
          {
            label: "Asignar confianza alta por tres votos coincidentes",
            output: "3 votos · 1 observación independiente",
            why: "El número de agentes no indica cuántas evidencias distintas existen.",
          },
          {
            label:
              "Agrupar por fuente primaria y buscar otra medición independiente",
            output: "1 fuente primaria · corroboración pendiente",
            why: "Pide origen, fecha y fragmento a cada agente. Así puedes deduplicar antes de valorar la solidez del hallazgo.",
          },
        ],
        solution: 1,
      },
      {
        id: "P4",
        title: "CI · comentarios repetidos",
        scenario:
          "Un segundo commit arregla dos de cinco defectos. El revisor automático publica de nuevo los cinco comentarios anteriores. ¿Qué cambias?",
        choices: [
          {
            label:
              "Comparar el diff actual con hallazgos previos por regla y ubicación y actualizar los hilos",
            output: "2 resueltos · 3 abiertos · 0 duplicados",
            why: "Usa una identidad estable por hallazgo y comprueba su vigencia en el nuevo código antes de publicar.",
          },
          {
            label: "Omitir todos los ficheros que ya se revisaron",
            output: "Archivos modificados sin revisar",
            why: "Evitar todos los archivos conocidos oculta tanto las correcciones como cualquier regresión nueva.",
          },
        ],
        solution: 0,
      },
    ],
  },
  {
    slug: "repaso-simulacro",
    title: "Repaso por escenarios",
    summary:
      "Pon a prueba tu criterio con cinco decisiones nuevas, una por dominio.",
    reference: ["Guía del examen", guide],
    related: ["Tablón de experimentos", "/experiments?view=board"],
    cases: [
      {
        id: "R1",
        title: "Un agente que se detiene",
        scenario:
          "Una respuesta termina con max_tokens en mitad de los argumentos de una herramienta. ¿Qué debería hacer el controlador?",
        choices: [
          {
            label:
              "Ejecutar los argumentos disponibles y completar lo que falta con valores por defecto",
            output: "Llamada incompleta → efecto imprevisible",
            why: "Un argumento cortado puede cambiar el destinatario o el alcance.",
          },
          {
            label:
              "Descartar la llamada incompleta y recuperar la respuesta con un límite suficiente antes de ejecutar",
            output: "0 ejecuciones parciales",
            why: "Distingue truncamiento de fin de turno. Valida la respuesta completa y evita repetir operaciones ya realizadas.",
          },
          {
            label: "Tratar el corte como end_turn",
            output: "Trabajo pendiente → cerrado",
            why: "El límite de salida interrumpió la generación. No indica que el modelo terminase la tarea.",
          },
        ],
        solution: 1,
      },
      {
        id: "R2",
        title: "El agente solo debe consultar",
        scenario:
          "Un auditor necesita consultar movimientos, pero jamás debe contabilizar. ¿Qué medida soporta una petición de escritura inesperada?",
        choices: [
          {
            label:
              "Exponer solo consultas y conectar con un usuario de lectura",
            output: "Escrituras disponibles → 0",
            why: "Alinea el catálogo y los permisos reales con el trabajo autorizado.",
          },
          {
            label: "Usar tool_choice auto con todas las operaciones",
            output: "Escritura elegible",
            why: "La selección automática permite al modelo escoger una operación habilitada.",
          },
          {
            label: "Describir la escritura como «evitar salvo urgencia»",
            output: "Excepción sin control",
            why: "La descripción orienta al modelo pero deja accesible la operación.",
          },
        ],
        solution: 0,
      },
      {
        id: "R3",
        title: "Una preferencia personal",
        scenario:
          "Quieres respuestas breves en castellano en todos tus proyectos locales sin cambiar las preferencias del equipo. ¿Dónde lo indicas?",
        choices: [
          {
            label: "En el CLAUDE.md compartido de cada repositorio",
            output: "Cambio visible para el equipo",
            why: "Una preferencia personal acabaría en el control de versiones de todos.",
          },
          {
            label: "En .claude/rules de un solo proyecto",
            output: "Otros proyectos sin instrucción",
            why: "El alcance queda limitado a ese repositorio.",
          },
          {
            label: "En ~/.claude/CLAUDE.md",
            output: "Preferencia del usuario en sus proyectos",
            why: "El alcance de usuario permite mantener preferencias comunes sin tocar los repositorios.",
          },
        ],
        solution: 2,
      },
      {
        id: "R4",
        title: "Un lote desordenado",
        scenario:
          "Enviaste tres documentos. Los resultados llegan en el orden C, A, B y solo B falló por un error temporal. ¿Qué reenvías?",
        choices: [
          {
            label: "El tercero del envío original",
            output: "Reenvío de C · B sigue pendiente",
            why: "La posición de llegada no identifica el documento original.",
          },
          {
            label: "Solo B, tras cruzar cada resultado con su custom_id",
            output: "A y C conservados · B en reintento",
            why: "El identificador reconcilia lotes fuera de orden. Aplica límites al reintento de errores temporales.",
          },
          {
            label: "Los tres documentos con identificadores nuevos",
            output: "2 trabajos duplicados",
            why: "Reejecutas los éxitos y dificultas rastrear la petición inicial.",
          },
        ],
        solution: 1,
      },
      {
        id: "R5",
        title: "Una conclusión sin respaldo",
        scenario:
          "La política menciona dietas nacionales. El usuario viaja a Lisboa desde Madrid. No hay otras fuentes disponibles. ¿Qué respondes?",
        choices: [
          {
            label:
              "Indicar el alcance nacional de la fuente y solicitar la política internacional",
            output: "Importe pendiente · falta normativa internacional",
            why: "La respuesta distingue lo documentado de lo desconocido y señala qué evidencia falta.",
          },
          {
            label: "Aplicar la dieta nacional porque es la única recuperada",
            output: "Importe fuera del alcance documentado",
            why: "Disponibilidad y aplicabilidad son cuestiones distintas.",
          },
          {
            label: "Confirmar que no hay derecho a dieta",
            output: "Ausencia de datos → denegación",
            why: "Que la búsqueda no aporte esa política no demuestra que no exista.",
          },
        ],
        solution: 0,
      },
    ],
  },
];
