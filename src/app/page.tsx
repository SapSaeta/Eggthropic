import type { Metadata } from "next";
import { courses } from "@/lib/eggs";
import { Collection } from "@/components/eggs/Collection";
const title = "Mi colección · Formación continua";
const description =
  "Colección personal de formaciones técnicas, laboratorios y prácticas de Claude, agentes de IA y SAP.";
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/" },
  twitter: { title, description },
};
export default function HomePage() {
  return <Collection catalog={courses} />;
}
