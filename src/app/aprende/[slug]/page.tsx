import Link from "next/link";
import { notFound } from "next/navigation";
import { guides, guideUrl, guideId } from "@/lib/academy";
import Reading from "@/components/aprende/Reading";
import { ResourceCheck } from "@/components/eggs/ResourceCheck";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}
async function resolve({ params }: Props) {
  const { slug } = await params;
  return guides.find((g) => g.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const g = await resolve(props);
  const title = g.titulo_seo ?? g.titulo,
    description = g.descripcion_seo ?? g.subtitulo,
    url = guideUrl(g);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article" },
  };
}
export default async function Page(props: Props) {
  const g = await resolve(props);
  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <Link className="text-teja-dark font-bold text-sm" href="/aprende#guias">
        ← Guías rápidas
      </Link>
      <p className="mt-9 font-mono text-xs text-teja uppercase">
        {g.nivel} · {g.duracion} · Revisada el {g.actualizado}
      </p>
      <h1 className="font-bold text-3xl sm:text-5xl mt-3 tracking-tight">
        {g.titulo}
      </h1>
      <p className="my-5 text-lg text-ink-soft">{g.subtitulo}</p>
      <ResourceCheck unit={guideId(g)} egg="learn-guides" />
      <Reading key={g.slug} text={g.contenido} />
      <h2 className="my-6 text-xl font-bold">Fuentes</h2>
      <ul className="space-y-3 mb-8">
        {g.fuentes.map((f) => (
          <li key={f.url}>
            <a
              href={f.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teja-dark underline"
            >
              {f.titulo} ↗
            </a>
          </li>
        ))}
      </ul>
      <ResourceCheck unit={guideId(g)} egg="learn-guides" />
    </div>
  );
}
