import type { Metadata } from "next";
import { topics, saeta, guide } from "@/lib/architect/course";
import { Catalog } from "@/components/architect/Catalog";

const title = "Claude Certified Architect · Laboratorio Foundations";
const description =
  "Practica los cinco dominios de Claude Certified Architect – Foundations con casos de arquitectura, ejercicios de SAP y simuladores en español.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/architect" },
  openGraph: { title, description, url: "/architect" },
  twitter: { title, description },
};

export default function Architect() {
  const outline = topics.map(({ slug, title, summary, weight, cases }) => ({
    slug,
    title,
    summary,
    weight,
    cases: cases.map(({ id, title, simulator, scenario, example }) => ({
      id,
      title,
      simulator,
      keywords: [scenario, example?.label].join(" "),
    })),
  }));
  return (
    <div className="workbench max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <Catalog topics={outline} />
      <div className="mt-10 border-t border-paper-line pt-5 text-sm text-ink-soft leading-6">
        <p>
          Ejercicios originales de Eggthropic para estudiar la CCAR-F. Los
          porcentajes indican el peso de cada dominio en el examen. Las
          simulaciones se ejecutan en tu navegador, sin llamadas a Claude ni a
          SAP.
        </p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-teja-dark underline underline-offset-4">
          <a href={guide}>Guía de Anthropic v1.1 (PDF)</a>
          <a href={saeta}>Ver las lecciones del curso</a>
        </div>
      </div>
    </div>
  );
}
