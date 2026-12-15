import Link from "next/link";
import { ArrowRight, ArrowDown, ArrowUpRight } from "lucide-react";
import { AnimatedEgg } from "./AnimatedEgg";
import { EggClickable } from "./EggClickable";
import { topics } from "@/lib/architect/course";

export function Hero() {
  const cases = topics.flatMap((t) => t.cases);
  return (
    <section className="relative overflow-hidden border-b border-paper-line">
      <div
        aria-hidden
        className="absolute inset-0 opacity-40 [background-image:radial-gradient(#baa98a_0.85px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_left,black,transparent_80%)]"
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid md:grid-cols-[1.25fr_1fr] items-center gap-8 py-10 md:py-16">
        <div>
          <p className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[.15em] text-teja-dark">
            <span className="w-6 h-px bg-teja" />
            Laboratorio personal de IA
          </p>
          <h1 className="text-[11.9vw] sm:text-[clamp(3rem,6.6vw,5.75rem)] font-semibold tracking-[-.065em] leading-[1.02] mt-5">
            Aprende Claude
            <br />
            <em className="font-serif font-normal tracking-[-.05em] text-teja-dark">
              caso a caso.
            </em>
          </h1>
          <p className="max-w-lg mt-5 text-ink-soft text-base sm:text-lg leading-relaxed">
            Aquí comparto mis experimentos con Claude y SAP. Si preparas Claude
            Certified Architect, puedes practicar cada tema y ver qué cambia con
            tus decisiones.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              className="inline-flex items-center gap-3 bg-egg-400 hover:bg-egg-300 rounded-lg px-5 py-3.5 text-sm font-semibold"
              href="/architect"
            >
              Practicar Claude Architect <ArrowRight size={17} />
            </Link>
            <a
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border rounded-lg border-[#c7bca9] hover:bg-paper-card"
              href="#laboratorio"
            >
              Explorar el lab <ArrowDown size={16} />
            </a>
          </div>
          <p className="mt-4 text-ink-soft text-sm">
            {topics.length} temas · {cases.length} casos ·{" "}
            {cases.filter((c) => c.simulator).length} simuladores
          </p>
        </div>
        <div className="relative flex justify-center items-center h-56 md:h-80">
          <div className="relative scale-[.63] md:scale-[.74] lg:scale-100 shrink-0">
            <EggClickable>
              <AnimatedEgg size={300} variant="hero" />
            </EggClickable>
            {[
              ["Agentes", "arquitectura-agentica", "top-4 -left-11 -rotate-6"],
              ["MCP", "diseno-herramientas-mcp", "top-6 -right-7 rotate-6"],
              [
                "Claude Code",
                "workflows-claude-code",
                "bottom-7 -left-14 rotate-3",
              ],
              [
                "JSON Schema",
                "prompt-engineering-prod#4.3",
                "bottom-5 -right-14 -rotate-3",
              ],
            ].map(([label, slug, position]) => (
              <Link
                className={
                  "absolute inline-flex items-center gap-1 z-10 rounded-lg bg-paper-card border border-[#d6c9b2] px-3 py-3 lg:py-2 font-mono text-ink text-lg lg:text-sm shadow-[0_3px_0_#e5dac6] hover:border-teja hover:text-teja-dark transition-colors " +
                  position
                }
                href={"/architect/" + slug}
                key={slug}
              >
                {label} <ArrowUpRight size={15} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
