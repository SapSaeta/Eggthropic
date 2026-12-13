import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FlaskConical,
  BookOpen,
  Route,
  CodeXml,
} from "lucide-react";
import { Hero } from "@/components/Hero";
import { ArtefactosHomePreview } from "@/components/ArtefactosHomePreview";
import { experiments } from "@/lib/experiments";
import { notes } from "@/lib/notes";
import { artefactos } from "@/lib/artifacts";

export const metadata: Metadata = {
  title: "Eggthropic — Laboratorio de Claude",
  description:
    "Practica Claude Certified Architect en español y explora experimentos con Claude Code, MCP y SAP, simuladores y artefactos interactivos.",
  alternates: { canonical: "https://www.eggthropic.com" },
  openGraph: {
    title: "Eggthropic — Laboratorio de Claude",
    description:
      "Practica Claude Certified Architect en español y explora experimentos con Claude Code, MCP y SAP, simuladores y artefactos interactivos.",
    url: "https://www.eggthropic.com",
    siteName: "Eggthropic",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Eggthropic — Laboratorio de Claude",
    description:
      "Practica Claude Certified Architect en español y explora experimentos con Claude Code, MCP y SAP, simuladores y artefactos interactivos.",
  },
};

export default function HomePage() {
  const links = [
    {
      title: "Experimentos",
      text: experiments.length + " pruebas documentadas",
      href: "/experiments",
      Icon: FlaskConical,
    },
    {
      title: "Notas",
      text: notes.length + " lecturas sobre Claude",
      href: "/experiments?view=notes",
      Icon: BookOpen,
    },
    {
      title: "SAP Lab",
      text: "Casos de ABAP y HCM",
      href: "/sap",
      Icon: CodeXml,
    },
    {
      title: "Mi ruta SAP",
      text: "Aprendizaje y progreso",
      href: "/ruta",
      Icon: Route,
    },
  ];
  return (
    <>
      <Hero />
      <div
        className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-12 scroll-mt-14"
        id="laboratorio"
      >
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mb-5">
          Explora el laboratorio
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 rounded-2xl glass overflow-hidden">
          {links.map(({ title, text, href, Icon }) => (
            <Link
              href={href}
              key={href}
              className="flex items-center gap-3 p-5 hover:bg-egg-50 group border-paper-line border-b last:border-b-0 sm:odd:border-r sm:nth-[3]:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <Icon
                className="text-teja-dark shrink-0"
                size={23}
                strokeWidth={1.7}
              />
              <div className="flex-1">
                <h3 className="font-semibold group-hover:text-teja-dark">
                  {title}
                </h3>
                <p className="text-sm text-ink-soft mt-1">{text}</p>
              </div>
              <ArrowUpRight size={17} className="text-ink-soft" />
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 items-center justify-between mb-5 mt-12">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Artefactos interactivos
          </h2>
          <Link
            href="/artefactos"
            className="text-teja-dark hover:underline flex items-center gap-2 text-sm font-medium"
          >
            Ver los {artefactos.length} artefactos <ArrowRight size={16} />
          </Link>
        </div>
        <ArtefactosHomePreview />
      </div>
    </>
  );
}
