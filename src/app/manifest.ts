import type { MetadataRoute } from "next";

// Permite "Añadir a pantalla de inicio" y abrir la colección como una app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Eggthropic · Mis EGGs",
    short_name: "Eggthropic",
    description: "Formación continua en Claude, agentes de IA y SAP.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0a0f16",
    theme_color: "#0a0f16",
    lang: "es",
    icons: [{ src: "/icon", sizes: "32x32", type: "image/png" }],
  };
}
