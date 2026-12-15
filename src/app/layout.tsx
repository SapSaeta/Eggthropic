import type { Metadata } from "next";
import { DM_Sans, Sora, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AccountSession } from "@/components/AccountSession";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

import { WebsiteJsonLd } from "@/components/JsonLd";

const sora = Sora({ variable: "--font-sora", subsets: ["latin"] });
const sans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.eggthropic.com"),
  title: {
    default: "Eggthropic · Formación continua",
    template: "%s | Eggthropic",
  },
  description:
    "Laboratorio experimental independiente para aprender Claude construyendo experimentos reales con Claude Code, Agent Skills, MCP y la API de Anthropic. En español.",
  keywords: [
    "Claude",
    "Claude Code",
    "Anthropic",
    "MCP",
    "Model Context Protocol",
    "Agent Skills",
    "experimentos IA",
    "laboratorio IA",
    "herramientas de desarrollo",
  ],
  authors: [{ name: "Eggthropic" }],
  alternates: {
    canonical: "https://www.eggthropic.com",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "https://www.eggthropic.com",
    siteName: "Eggthropic",
    title: "Eggthropic · Formación continua",
    description:
      "Formaciones de Claude y SAP con prácticas técnicas, simuladores y ejemplos en español.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Eggthropic — laboratorio independiente de Claude",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Eggthropic · Formación continua",
    description:
      "Formaciones de Claude y SAP con prácticas técnicas, simuladores y ejemplos en español.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${sora.variable} ${sans.variable} ${geistMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col antialiased">
        <WebsiteJsonLd />
        <AccountSession>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AccountSession>
      </body>
    </html>
  );
}
