import { LiveLab } from "./LiveLab";
export const metadata = {
  title: "Live Lab · Claude Architect",
  description:
    "Compara el uso de herramientas con una petición directa a Claude. Inspecciona los mensajes JSON y los tokens de cada turno.",
  alternates: { canonical: "/live" },
};
export default function Page() {
  return <LiveLab />;
}
