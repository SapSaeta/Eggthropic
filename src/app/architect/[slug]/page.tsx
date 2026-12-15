import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { topics, saeta } from "@/lib/architect/course";
import { Workshop } from "@/components/architect/Workshop";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return topics.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = topics.find((t) => t.slug === slug);
  if (!topic) return {};
  const title = topic.title + " · Claude Architect";
  const url = "/architect/" + slug;
  const description = topic.summary;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url },
    twitter: { title, description },
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const index = topics.findIndex((t) => t.slug === slug);
  if (index < 0) notFound();
  return (
    <Workshop
      key={slug}
      topic={topics[index]}
      number={index + 1}
      reading={saeta + "/" + slug}
      nextSlug={topics[index + 1]?.slug}
    />
  );
}
