"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Monitor, CloudCheck, Mail } from "lucide-react";
import { useIdentity } from "@/components/AccountSession";
import { useCollection } from "@/components/eggs/useCollection";
import { Backup } from "@/components/eggs/Backup";
import type { Course } from "@/lib/eggs";
import { cloudEnabled } from "@/lib/account/storage";
import "@/components/eggs/eggs.css";

const providers =
  process.env.NEXT_PUBLIC_LOGIN_PROVIDERS?.split(",").map((p) => p.trim()) ??
  [];
export default function AccountView({ catalog }: { catalog: Course[] }) {
  const identity = useIdentity();
  const { eggs, dates, notes, temporary } = useCollection(catalog);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const guest = identity.state === "guest" || identity.state === "loading";
  async function start(provider: "github" | "google" | "email", email = "") {
    setPending(true);
    setMessage("");
    try {
      const cloud = await import("@/lib/account/cloud");
      if (provider === "email") {
        await cloud.emailLink(email);
        setMessage(
          "Si la dirección está habilitada, recibirás un enlace para entrar. Ábrelo en este navegador.",
        );
        setPending(false);
      } else await cloud.login(provider);
    } catch {
      setMessage(
        "No se pudo iniciar sesión. Revisa la dirección o inténtalo más tarde.",
      );
      setPending(false);
    }
  }
  return (
    <div className="logbook max-w-5xl mx-auto px-5 py-10 md:py-16">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-teja">
        Eggthropic / SaetaIA
      </p>
      <h1 className="mt-3 text-4xl sm:text-6xl font-bold tracking-tighter">
        Mi cuenta<span className="text-teja">.</span>
      </h1>
      <div className="mt-8 grid md:grid-cols-2 gap-10 border-t border-paper-line pt-8">
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            {guest ? (
              <Monitor className="text-joule" />
            ) : (
              <CloudCheck className="text-joule" />
            )}
            {guest ? "Modo invitado" : "Mi espacio personal"}
          </h2>
          {guest ? (
            <>
              <p className="mt-3 text-ink-soft">
                {temporary
                  ? "Este navegador solo permite guardar tus cambios durante esta sesión."
                  : "Tu progreso se guarda en este navegador. Si compartes el mismo perfil del navegador, otras personas podrán verlo."}
              </p>
              {cloudEnabled ? (
                <div className="grid grid-cols-1 gap-3 mt-5">
                  <p className="text-sm text-ink-soft">
                    Al entrar, tu progreso, tus bandejas y tus apuntes se
                    guardarán en tu cuenta. Para llevarte lo que ya tienes,
                    exporta una copia e impórtala después de iniciar sesión.
                  </p>
                  {providers.includes("email") && (
                    <form
                      className="grid gap-2 min-w-0"
                      onSubmit={(e) => {
                        e.preventDefault();
                        void start(
                          "email",
                          String(
                            new FormData(e.currentTarget).get("email"),
                          ).trim(),
                        );
                      }}
                    >
                      {process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" && (
                        <p className="rounded-lg border border-joule/20 bg-joule-soft p-3 text-sm text-ink">
                          El acceso por correo está en pruebas y se limita a las
                          direcciones del equipo de Supabase de Eggthropic.
                        </p>
                      )}
                      <label htmlFor="correo" className="font-semibold text-sm">
                        Correo electrónico
                      </label>
                      <input
                        id="correo"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="tu@correo.com"
                        className="min-w-0 w-full border border-paper-line bg-white rounded-lg p-3"
                      />
                      <button className="go" disabled={pending}>
                        <Mail size={18} />
                        Recibir enlace de acceso
                      </button>
                    </form>
                  )}
                  {(["google", "github"] as const)
                    .filter((p) => providers.includes(p))
                    .map((provider) => (
                      <button
                        key={provider}
                        disabled={pending}
                        className="go"
                        onClick={() => start(provider)}
                      >
                        Continuar con{" "}
                        {provider === "google" ? "Google" : "GitHub"}
                      </button>
                    ))}
                  <p role="status" className="text-sm">
                    {message}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-ink-soft">
                  Las cuentas aún no están activadas. Para cambiar de
                  dispositivo, exporta una copia e impórtala en el nuevo
                  navegador.
                </p>
              )}
            </>
          ) : (
            <>
              <p className="mt-2 break-all">{identity.email}</p>
              <p role="status" className="my-4">
                {identity.state === "saving"
                  ? "Guardando cambios…"
                  : identity.state === "offline"
                    ? "Sin sincronizar. Exporta una copia antes de salir."
                    : identity.state === "conflict"
                      ? "Otro dispositivo ha guardado cambios. Exporta primero una copia de esta pestaña y recupera la versión de tu cuenta."
                      : "Progreso guardado en tu cuenta. Abre o recarga la página para ver cambios de otro dispositivo."}
              </p>
              <p className="text-sm text-ink-soft mb-4">
                Los audios y el perfil del CV quedan fuera de la sincronización.
                La sesión se mantiene en esta pestaña.
              </p>
              <div className="flex flex-wrap gap-3">
                {identity.state === "offline" && (
                  <button
                    className="go"
                    onClick={async () =>
                      (await import("@/lib/account/cloud")).flush()
                    }
                  >
                    Reintentar
                  </button>
                )}
                {identity.state === "conflict" && (
                  <button
                    className="go"
                    onClick={async () =>
                      (await import("@/lib/account/cloud")).reloadRemote()
                    }
                  >
                    Recuperar versión de la cuenta
                  </button>
                )}
                <button
                  className="go alt"
                  onClick={async () =>
                    (await import("@/lib/account/cloud")).logout()
                  }
                >
                  Cerrar sesión
                </button>
              </div>
            </>
          )}
        </section>
        <section>
          <h2 className="font-bold text-xl tracking-tight">Mi aprendizaje</h2>
          <dl className="my-3">
            {[
              [
                "EGGs completados",
                eggs.filter((e) => e.percent === 100).length,
              ],
              ["Actividades realizadas", Object.keys(dates).length],
              ["EGGs con apuntes", Object.values(notes).filter(Boolean).length],
            ].map(([k, v]) => (
              <div
                className="flex justify-between border-b border-paper-line py-3"
                key={k}
              >
                <dt>{k}</dt>
                <dd className="font-mono text-joule font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-teja font-bold hover:underline"
          >
            Abrir mi colección <ArrowRight size={17} />
          </Link>
        </section>
      </div>
      <div className="mt-5">
        <Backup catalog={catalog} dates={dates} />
      </div>
    </div>
  );
}
