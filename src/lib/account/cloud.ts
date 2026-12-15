import { createClient } from "@supabase/supabase-js";
import {
  bindGuest,
  bindAccount,
  tokenKey,
  draftKey,
  type Draft,
} from "./storage";
import { validatePayload } from "./validate";

export type CloudState =
  "guest" | "ready" | "saving" | "offline" | "conflict" | "unavailable";
export type Identity = { state: CloudState; email?: string };

const client = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
    auth: {
      flowType: "pkce",
      storage: {
        getItem: (key) =>
          (key.endsWith("-code-verifier")
            ? localStorage
            : sessionStorage
          ).getItem(key),
        setItem: (key, value) =>
          (key.endsWith("-code-verifier")
            ? localStorage
            : sessionStorage
          ).setItem(key, value),
        removeItem: (key) =>
          (key.endsWith("-code-verifier")
            ? localStorage
            : sessionStorage
          ).removeItem(key),
      },
      storageKey: tokenKey,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  },
);
export async function login(provider: "github" | "google") {
  const { error } = await client.auth.signInWithOAuth({
    provider,
    options: { redirectTo: location.origin + "/cuenta" },
  });
  if (error) throw error;
}

export async function emailLink(email: string) {
  const { error } = await client.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: location.origin + "/cuenta" },
  });
  if (error) throw error;
}
let activeId: string | undefined;
let draft: Draft | undefined;
let timer: number | undefined;
let running = false;
let dirty = false;
let conflict = false;
let publish: (value: Identity) => void;
let email: string | undefined;
let starting: Promise<void> | undefined;
const report = (state: CloudState) => publish({ state, email });
const table = () => client.from("learning_progress");
const persist = () =>
  sessionStorage.setItem(draftKey(activeId!), JSON.stringify(draft));
async function remote(id: string) {
  const { data, error } = await table()
    .select("revision,payload")
    .eq("user_id", id)
    .maybeSingle();
  if (error) throw error;
  return {
    revision: data?.revision ?? null,
    payload: validatePayload(data?.payload ?? {}),
  };
}
function warnBeforeLeaving(event: BeforeUnloadEvent) {
  if (!dirty) return;
  event.preventDefault();
  event.returnValue = true;
}
function setDirty(value: boolean) {
  dirty = value;
  if (value) window.addEventListener("beforeunload", warnBeforeLeaving);
  else window.removeEventListener("beforeunload", warnBeforeLeaving);
}
function schedule() {
  setDirty(true);
  if (!draft) return;
  draft.pending = crypto.randomUUID();
  try {
    persist();
  } catch {
    report("offline");
  }
  if (conflict) {
    report("conflict");
    return;
  }
  report("saving");
  clearTimeout(timer);
  timer = window.setTimeout(flush, 450);
}
export async function flush() {
  if (running || !dirty || !draft?.pending || !activeId || conflict) return;
  running = true;
  const id = activeId,
    revision = draft.pending,
    payload = { ...draft.payload };
  try {
    report("saving");
    const old = draft.revision;
    const mutation = old
      ? table()
          .update({ revision, payload })
          .eq("user_id", id)
          .eq("revision", old)
      : table().insert({ user_id: id, revision, payload });
    const { data, error } = await mutation.select("revision").maybeSingle();
    if (error && error.code !== "23505") throw error;
    if (!data) {
      const latest = await remote(id);
      if (latest.revision !== revision) {
        conflict = true;
        report("conflict");
        return;
      }
    }
    draft.revision = revision;
    if (draft.pending === revision) delete draft.pending;
    setDirty(!!draft.pending);
    if (dirty) persist();
    else sessionStorage.removeItem(draftKey(id));
    report(dirty ? "saving" : "ready");
    if (dirty) timer = window.setTimeout(flush, 100);
  } catch {
    report("offline");
  } finally {
    running = false;
  }
}
function clearPrivate(id: string) {
  sessionStorage.removeItem(draftKey(id));
  sessionStorage.removeItem("eggthropic:cv:" + id);
}
export async function logout() {
  if (
    dirty &&
    !window.confirm(
      "Hay cambios sin guardar. Exporta una copia desde Historial antes de salir. ¿Descartar los cambios locales y salir?",
    )
  )
    return;
  setDirty(false);
  clearTimeout(timer);
  if (activeId) clearPrivate(activeId);
  const { error } = await client.auth.signOut({ scope: "local" });
  if (error) sessionStorage.removeItem(tokenKey);
  location.replace("/cuenta");
}
export function reloadRemote() {
  if (
    !activeId ||
    !window.confirm(
      "Se sustituirán los cambios de esta pestaña por la versión guardada en tu cuenta. ¿Continuar?",
    )
  )
    return;
  setDirty(false);
  clearTimeout(timer);
  sessionStorage.removeItem(draftKey(activeId));
  location.reload();
}
async function initialize() {
  const params = new URLSearchParams(location.search);
  const callback = location.pathname === "/cuenta";
  const code = callback ? params.get("code") : null;
  if (callback && (code || params.has("error"))) {
    history.replaceState(null, "", "/cuenta");
    if (!code) throw Error();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (error) throw error;
  }
  const result = await client.auth.getSession();
  if (result.error) throw result.error;
  if (!result.data.session) {
    bindGuest();
    report("guest");
    return;
  }
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) throw Error();
  const id = data.user.id;
  email = data.user.email;
  const saved = await remote(id);
  const raw = sessionStorage.getItem(draftKey(id));
  const local: Draft | undefined = raw ? JSON.parse(raw) : undefined;
  if (local?.pending && local.pending !== saved.revision) {
    validatePayload(local.payload);
    draft = local;
    conflict = local.revision !== saved.revision;
    setDirty(true);
  } else {
    draft = saved;
    sessionStorage.removeItem(draftKey(id));
  }
  activeId = id;
  bindAccount(id, draft, schedule);
  client.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || (session && session.user.id !== id)) {
      clearTimeout(timer);
      setDirty(false);
      clearPrivate(id);
      location.replace("/cuenta");
    }
  });
  window.addEventListener("online", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void flush();
  });
  report(conflict ? "conflict" : dirty ? "saving" : "ready");
  if (dirty) void flush();
}
export function connect(update: (value: Identity) => void) {
  publish = update;
  starting ??= initialize().catch(() => report("unavailable"));
  return starting;
}
