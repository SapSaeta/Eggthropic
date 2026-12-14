import Link from "next/link";
import { notFound } from "next/navigation";
import { routes, lessonUrl, courseId } from "@/lib/academy";
type Props = { params: Promise<{ ruta: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return routes.map((r) => ({ ruta: r.id }));
}
async function resolve({ params }: Props) {
  const { ruta } = await params;
  return routes.find((r) => r.id === ruta) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const r = await resolve(props);
  return {
    title: r.nombre,
    description: r.descripcion,
    alternates: { canonical: "/aprende/ruta/" + r.id },
  };
}
export default async function Page(props: Props) {
  const r = await resolve(props);
  return (
    <div className="mx-auto max-w-4xl px-5 py-10">
      <Link className="text-sm text-teja-dark font-semibold" href="/aprende">
        ← Todas las formaciones
      </Link>
      <p className="mt-9 uppercase tracking-wider font-mono text-sm text-teja">
        {r.items.length} de {r.total} lecciones · {r.minutos} min
      </p>
      <h1 className="text-4xl font-bold tracking-tight mt-3">{r.nombre}</h1>
      <p className="mt-4 text-ink-soft text-lg">{r.descripcion}</p>
      <div className="flex flex-wrap gap-5 mt-5 text-teja-dark font-semibold text-sm">
        <Link href={"/#egg-" + courseId(r.id)}>Ver mi EGG →</Link>
        {r.id === "cert-architect-f" && (
          <Link href="/architect">Ir al laboratorio de casos →</Link>
        )}
      </div>
      <ol className="grid gap-3 mt-9">
        {r.items.map((l) => (
          <li key={l.slug}>
            <Link
              className="group flex gap-4 bg-white p-5 rounded-xl border border-paper-line hover:border-teja"
              href={lessonUrl(l)}
            >
              <span className="font-mono text-teja-dark font-bold">
                {String(l.orden).padStart(2, "0")}
              </span>
              <span>
                <b className="group-hover:text-teja-dark">{l.titulo}</b>
                <span className="block mt-1 text-ink-soft text-sm">
                  {l.descripcion}
                </span>
                <small className="block mt-2 font-semibold">
                  {l.duracion} de lectura →
                </small>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
