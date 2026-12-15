import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LessonTray } from "@/components/eggs/LessonTray";
import { lessonEggs, routes, guides, guideUrl, resources } from "@/lib/academy";
export const metadata = {
  title: "Aprende Claude y SAP",
  description:
    "Formación de SaetaIA en Eggthropic. Cursos, certificaciones, guías rápidas y laboratorios.",
  alternates: { canonical: "/aprende" },
};
export default function Page() {
  return (
    <div className="max-w-6xl mx-auto px-5 py-10 md:py-16">
      <a
        href="https://www.saetaia.com/aprende"
        className="text-sm font-bold text-teja-dark hover:underline"
      >
        ← SaetaIA
      </a>
      <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mt-5">
        Aprende Claude y SAP.
      </h1>
      <p className="mt-4 text-ink-soft text-lg">
        Cada huevo abre una lección. Al marcarla como estudiada, el huevo se
        vuelve marrón. Tu progreso se guarda en este navegador.
      </p>
      <nav className="flex flex-wrap gap-5 mt-6 text-sm font-semibold text-teja-dark">
        <a href="#certificaciones">Certificaciones ↓</a>
        <a href="#guias">Guías rápidas ↓</a>
        <a href="#recursos">Recursos oficiales ↓</a>
        <Link href="/architect">Laboratorio de Claude Architect →</Link>
      </nav>
      {[false, true].map((cert) => (
        <section
          className="scroll-mt-24 mt-10"
          key={String(cert)}
          id={cert ? "certificaciones" : "cursos"}
        >
          <h2 className="text-2xl font-bold tracking-tight mb-4">
            {cert ? "Certificaciones de Claude" : "Desde cero"}
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {routes
              .filter((r) => r.id.startsWith("cert-") === cert)
              .map((r) => (
                <article
                  key={r.id}
                  className="min-w-0 bg-white rounded-2xl border border-paper-line p-4 sm:p-6"
                >
                  <LessonTray items={lessonEggs(r)} />
                  <Link
                    className="block rounded-lg hover:text-teja-dark"
                    href={"/aprende/ruta/" + r.id}
                  >
                    <p
                      className={
                        "text-xs uppercase font-mono font-semibold " +
                        (cert ? "text-violet-700" : "text-teja-dark")
                      }
                    >
                      {r.items.length} lecciones · {r.minutos} min
                    </p>
                    <h3 className="mt-2 text-xl font-bold tracking-tight">
                      {r.nombre}{" "}
                      <ArrowUpRight aria-hidden className="inline" size={20} />
                    </h3>
                    <p className="text-ink-soft mt-2">{r.descripcion}</p>
                  </Link>
                </article>
              ))}
          </div>
        </section>
      ))}
      <section id="guias" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-bold mb-4">Guías rápidas</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {guides.map((g) => (
            <Link
              className="p-5 bg-white border border-paper-line rounded-xl hover:border-teja"
              key={g.slug}
              href={guideUrl(g)}
            >
              <small className="block font-mono text-teja-dark mb-1">
                {g.nivel} · {g.duracion}
              </small>
              <b>{g.titulo} →</b>
            </Link>
          ))}
        </div>
      </section>
      <section id="recursos" className="mt-12 scroll-mt-24">
        <h2 className="text-2xl font-bold">Recursos oficiales</h2>
        <div className="grid md:grid-cols-2 gap-x-8 mt-3">
          {resources.map((r) => (
            <a
              id={r.slug}
              key={r.slug}
              className="py-5 border-b border-paper-line scroll-mt-20 hover:text-teja"
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <small className="block mb-1 font-mono text-teja-dark">
                {r.brand} · {r.tipo} · {r.duracion}
              </small>
              <b>{r.titulo} ↗</b>
              <p className="text-sm text-ink-soft mt-2">{r.descripcion}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
