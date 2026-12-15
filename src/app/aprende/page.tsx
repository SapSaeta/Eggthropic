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
    <div className="max-w-[1200px] mx-auto px-5 md:px-[30px] py-9 md:py-12">
      <a
        href="https://www.saetaia.com/aprende"
        className="text-xs font-mono font-semibold uppercase tracking-widest text-teja hover:underline"
      >
        ← SaetaIA / Formación continua
      </a>
      <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mt-5">
        Aprende <span className="text-teja">Claude</span> y{" "}
        <span className="text-joule">SAP</span>.
      </h1>
      <p className="mt-4 text-ink-soft text-lg">
        Cada huevo abre una lección. Al marcarla como estudiada, el huevo se
        vuelve marrón en tu colección.
      </p>
      <nav className="flex flex-wrap gap-5 mt-6 text-sm font-semibold text-ink pb-6 border-b border-paper-line">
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
          <div className="grid gap-8 md:grid-cols-2">
            {routes
              .filter((r) => r.id.startsWith("cert-") === cert)
              .map((r) => (
                <article key={r.id} className="min-w-0">
                  <LessonTray items={lessonEggs(r)} />
                  <Link
                    className="block px-2 hover:text-teja-dark"
                    href={"/aprende/ruta/" + r.id}
                  >
                    <p
                      className={
                        "text-xs uppercase font-mono font-semibold " +
                        (cert
                          ? "text-ink-soft"
                          : r.id === "sap"
                            ? "text-joule"
                            : "text-teja")
                      }
                    >
                      {r.items.length} lecciones · {r.minutos} min
                    </p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight">
                      {r.nombre}{" "}
                      <ArrowUpRight aria-hidden className="inline" size={20} />
                    </h3>
                    <p className="text-ink-soft mt-2 leading-relaxed">
                      {r.descripcion}
                    </p>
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
              <p className="text-sm text-ink-soft mt-2 leading-relaxed">
                {r.descripcion}
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
