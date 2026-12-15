import Link from "next/link";

const footerLinks = {
  Laboratorio: [
    { href: "/", label: "Mi colección" },
    { href: "/aprende", label: "Cursos" },
    { href: "/cuenta", label: "Mi cuenta" },
    { href: "/live", label: "Live Lab" },
    { href: "/historial", label: "Historial" },
    { href: "/architect", label: "Claude Architect" },
    { href: "/ruta", label: "Mi ruta SAP" },
    { href: "/artefactos", label: "Artefactos" },
    { href: "/experiments", label: "Experimentos" },
    { href: "/experiments?view=notes", label: "Notas" },
    { href: "/sap", label: "SAP x Claude Lab" },
    { href: "/about", label: "Sobre el lab" },
  ],
  Recursos: [
    {
      href: "https://docs.anthropic.com/en/docs/claude-code/overview",
      label: "Docs de Claude Code",
      external: true,
    },
    {
      href: "https://docs.anthropic.com/en/docs/agents-and-tools/mcp",
      label: "Docs de MCP",
      external: true,
    },
    {
      href: "https://www.anthropic.com/news/skills",
      label: "Agent Skills",
      external: true,
    },
    {
      href: "https://modelcontextprotocol.io",
      label: "Especificación MCP",
      external: true,
    },
    {
      href: "https://www.saetaia.com",
      label: "SaetaIA — Claude × SAP en español",
      external: true,
    },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-[#413d39] bg-[#1a1816] text-[#f8f6f1] mt-auto">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-lg font-semibold">
                <span className="text-[#f2a477]">Egg</span>
                <span className="text-white">thropic</span>
              </span>
            </div>
            <p className="text-sm text-[#d3cfc8] leading-relaxed max-w-xs">
              Un espacio de formación continua con laboratorios técnicos de
              Claude, IA y SAP.
            </p>
            <p className="mt-4 text-xs text-[#d3cfc8] leading-relaxed max-w-xs">
              Sin afiliación, respaldo ni conexión oficial con Anthropic.
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-xs font-mono tracking-widest text-[#d3cfc8] uppercase mb-4">
                {section}
              </h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-[#d3cfc8] hover:text-white transition-colors"
                      >
                        {link.label} ↗
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm text-[#d3cfc8] hover:text-white transition-colors"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-[#413d39] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[#d3cfc8]">
            © {new Date().getFullYear()} Eggthropic. Formación de SaetaIA.
          </p>
          <a
            href="https://github.com/sapsaeta/eggthropic"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#d3cfc8] hover:text-white transition-colors font-mono"
          >
            Ver el código en GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
