// Guest data retains the original localStorage keys. A signed-in session has
// its own snapshot and can never fall back to another person's guest data.
export const tokenKey = "eggthropic:auth:v1";
export const keys = {
  eggs: "eggthropic:eggs:v1",
  architect: "eggthropic:architect:foundations:v1",
  ruta: "eggthropic-ruta-v1",
} as const;
export type Field = keyof typeof keys;
export type Payload = Partial<Record<Field, string>>;
export type Draft = {
  revision: string | null;
  payload: Payload;
  pending?: string;
};
export const draftKey = (id: string) => "eggthropic:draft:" + id;
export const cloudEnabled = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_LOGIN_PROVIDERS?.split(",").some((p) =>
    ["google", "github", "email"].includes(p.trim()),
  ),
);
let initializing = cloudEnabled;
export function bindGuest() {
  account = undefined;
  initializing = false;
}
export function waiting() {
  return initializing && !account;
}
let account: { id: string; draft: Draft; save: () => void } | undefined;
export function bindAccount(id: string, draft: Draft, save: () => void) {
  account = { id, draft, save };
}
export function readProgress(field: Field) {
  if (waiting()) return null;
  if (!account) return localStorage.getItem(keys[field]);
  const raw = account.draft.payload[field];
  if (field !== "ruta") return raw ?? null;
  const cv = sessionStorage.getItem("eggthropic:cv:" + account.id);
  if (!cv) return raw ?? null;
  return JSON.stringify({ ...JSON.parse(raw || "{}"), ...JSON.parse(cv) });
}
export function writeProgress(field: Field, value: string) {
  if (waiting()) throw Error("Pending identity");
  if (!account) return localStorage.setItem(keys[field], value);
  if (field === "ruta") {
    const { nombre, contacto, hechas, quiz, pasos, base } = JSON.parse(value);
    sessionStorage.setItem(
      "eggthropic:cv:" + account.id,
      JSON.stringify({ nombre, contacto }),
    );
    value = JSON.stringify({ hechas, quiz, pasos, base });
  }
  account.draft.payload[field] = value;
  account.save();
}
