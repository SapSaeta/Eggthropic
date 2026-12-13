import { courses } from "@/lib/eggs";
import { Logbook } from "@/components/eggs/Logbook";
export const metadata = {
  title: "Historial de estudio",
  alternates: { canonical: "/historial" },
  robots: { index: false },
};
export default function History() {
  return <Logbook catalog={courses} />;
}
