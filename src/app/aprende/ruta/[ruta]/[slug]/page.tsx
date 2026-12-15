import Link from "next/link";
import { notFound } from "next/navigation";
import {
  routes,
  lessons,
  lessonUrl,
  lessonEggId,
  unitId,
  activity,
} from "@/lib/academy";
import Reading from "@/components/aprende/Reading";
import { ResourceCheck } from "@/components/eggs/ResourceCheck";
type Props = { params: Promise<{ ruta: string; slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return lessons.map(({ ruta, slug }) => ({ ruta, slug }));
}
async function resolve({ params }: Props) {
  const { ruta, slug } = await params;
  const route = routes.find((r) => r.id === ruta) ?? notFound();
  const index = route.items.findIndex((l) => l.slug === slug);
  if (index < 0) notFound();
  return { route, index, l: route.items[index] };
}
export async function generateMetadata(props: Props) {
  const { l } = await resolve(props);
  const title = l.titulo_seo ?? l.titulo,
    description = l.descripcion_seo ?? l.descripcion,
    url = lessonUrl(l);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article" },
  };
}
export default async function Page(props: Props) {
  const { route, index, l } = await resolve(props);
  const lab = activity(l);
  const next = route.items[index + 1],
    prev = route.items[index - 1];
  const course = "/aprende/ruta/" + route.id;
  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <Link className="text-teja-dark font-semibold text-sm" href={course}>
        ← {route.nombre}
      </Link>
      <header className="mt-7 border-b border-paper-line pb-6 mb-6">
        <p className="font-mono uppercase text-xs tracking-wide text-teja">
          Lección {l.orden} de {route.items.length} · {l.duracion} de lectura
        </p>
        <h1 className="font-bold text-3xl sm:text-5xl mt-3 tracking-tight">
          {l.titulo}
        </h1>
        <p className="text-lg text-ink-soft mt-4">{l.descripcion}</p>
        {lab && (
          <Link
            href={lab[1]}
            className="inline-block mt-5 rounded-xl bg-teja px-5 py-3 text-white font-semibold hover:bg-teja-dark"
          >
            {lab[0]} →
          </Link>
        )}
      </header>
      <ResourceCheck unit={unitId(l)} egg={lessonEggId(l)} />
      <Reading key={l.slug} text={l.contenido} />
      <footer className="mt-10 border-t border-paper-line pt-6">
        {lab && (
          <Link
            className="block rounded-xl mb-5 bg-egg-100 text-egg-800 p-5 font-bold"
            href={lab[1]}
          >
            Laboratorio · {lab[0]} →
          </Link>
        )}
        <ResourceCheck unit={unitId(l)} egg={lessonEggId(l)} />
        <nav className="flex flex-wrap gap-4 justify-between text-sm font-semibold text-teja-dark">
          <Link href={prev ? lessonUrl(prev) : course}>
            {prev ? "← Lección anterior" : "← Temario"}
          </Link>
          <Link href={next ? lessonUrl(next) : course}>
            {next ? "Siguiente lección →" : "Volver al temario →"}
          </Link>
        </nav>
      </footer>
    </div>
  );
}
