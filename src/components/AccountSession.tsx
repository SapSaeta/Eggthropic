"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import Link from "next/link";
import type { Identity } from "@/lib/account/cloud";
import { bindGuest, cloudEnabled, tokenKey } from "@/lib/account/storage";

type Status = Identity | { state: "loading"; email?: undefined };
const Context = createContext<Status>({ state: "guest" });
export const useIdentity = () => useContext(Context);
export function AccountSession({ children }: { children: ReactNode }) {
  const [identity, set] = useState<Status>({
    state: cloudEnabled ? "loading" : "guest",
  });
  useEffect(() => {
    if (!cloudEnabled) return;
    const params = new URLSearchParams(location.search);
    const callback =
      location.pathname === "/cuenta" &&
      (params.has("code") || params.has("error"));
    let session = false;
    try {
      session = !!sessionStorage.getItem(tokenKey);
    } catch {
      // Private browsing may disable storage altogether.
    }
    if (!session && !callback) {
      bindGuest();
      queueMicrotask(() => set({ state: "guest" }));
      return;
    }
    import("@/lib/account/cloud")
      .then((m) => m.connect(set))
      .catch(() => set({ state: "unavailable" }));
  }, []);
  if (identity.state === "unavailable")
    return (
      <main className="max-w-xl mx-auto px-6 py-24">
        <h1 className="font-bold text-3xl">No se ha podido abrir tu cuenta.</h1>
        <p className="mt-4">
          Tu colección de invitado sigue separada. Reintenta la conexión o
          vuelve al modo invitado.
        </p>
        <div className="flex flex-wrap gap-4 mt-6 text-teja font-bold">
          <button className="cursor-pointer" onClick={() => location.reload()}>
            Reintentar
          </button>
          <button
            className="cursor-pointer"
            onClick={() => {
              try {
                sessionStorage.removeItem(tokenKey);
              } catch {}
              location.replace("/cuenta");
            }}
          >
            Usar como invitado
          </button>
        </div>
      </main>
    );
  return (
    <Context.Provider value={identity}>
      {["conflict", "offline"].includes(identity.state) && (
        <div
          role="alert"
          className="text-center px-5 py-3 bg-teja-soft text-ink text-sm"
        >
          {identity.state === "conflict"
            ? "Hay otra versión de tus avances en la nube."
            : "No se han guardado todos los cambios. Mantén esta pestaña abierta."}{" "}
          <Link className="underline" href="/cuenta">
            Revisar mi cuenta
          </Link>
        </div>
      )}
      <div
        className="contents"
        inert={identity.state === "loading"}
        key={identity.state === "loading" ? "loading" : "active"}
      >
        {children}
      </div>
    </Context.Provider>
  );
}
