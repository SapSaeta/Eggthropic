"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Plus,
  X,
  CheckCircle2,
  Circle,
  ChevronRight,
  BookOpen,
  FlaskConical,
  FolderOpen,
  Ellipsis,
  FolderInput,
  ArrowLeft,
  LayoutGrid,
  List,
  Search,
  FolderPlus,
  Pencil,
  Layers,
  Check,
  Trash2,
} from "lucide-react";
import type { Course, Unit } from "@/lib/eggs";
import { type Egg, useCollection } from "./useCollection";
import { appendPractice, saveTrays, record, saveNote } from "./store";
import { Carton, Shell, trayColor } from "./Illustration";
import "./eggs.css";

import { flushSync } from "react-dom";
import { lift, reduced } from "./drag";
import {
  type Tray,
  findTray,
  capacity,
  LIMIT,
  place,
  fullMessage,
  normalize,
} from "./trays";
import type { PointerEvent } from "react";
const filters = ["Todos", "En curso", "Completados"];
const completed = (n: number) =>
  n === 1 ? "1 completado" : n + " completados";
function transition(fn: () => void) {
  if (!document.startViewTransition || reduced()) {
    fn();
    return;
  }
  document.startViewTransition(() => flushSync(fn));
}
function show(hash: string) {
  history.replaceState(
    null,
    "",
    location.pathname + location.search + "#" + hash,
  );
  window.dispatchEvent(new Event("hashchange"));
}

function listen(cb: () => void) {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
}
function close() {
  history.replaceState(null, "", location.pathname + location.search);
  window.dispatchEvent(new Event("hashchange"));
}
function Modal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      className="egg-window"
      aria-labelledby="modal-title"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="relative p-5 sm:p-8">
        <button
          className="absolute right-4 top-4 p-2 cursor-pointer rounded-full hover:bg-paper-deep"
          aria-label="Cerrar"
          onClick={close}
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}

function Create({
  trays,
  initial,
  onCreate,
}: {
  trays: Tray[];
  initial: string;
  onCreate: (course: Course) => void;
}) {
  const [error, setError] = useState("");
  return (
    <Modal>
      <h2 className="font-bold text-2xl mb-5" id="modal-title">
        Crear un EGG
      </h2>
      <form
        className="egg-form"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const get = (k: string) => String(data.get(k) ?? "").trim();
          const id = "my-" + crypto.randomUUID();
          const units: Unit[] = [];
          for (const line of get("units")
            .split("\n")
            .filter((l) => l.trim())) {
            const [title, href, ...extra] = line
              .split("|")
              .map((part) => part.trim());
            if (
              !title ||
              extra.length ||
              (href &&
                (!URL.canParse(href) || new URL(href).protocol !== "https:"))
            ) {
              setError(
                "Revisa las líneas. Usa un título y, si añades un enlace, una URL https válida separada por |.",
              );
              return;
            }
            units.push({
              id: id + "-" + units.length,
              title,
              href: href || undefined,
              kind: "Práctica",
            });
          }
          if (!get("title") || !get("tray") || !get("goal") || !units.length) {
            setError(
              "Escribe un título, una bandeja, un objetivo y al menos una práctica.",
            );
            return;
          }
          const dest = findTray(trays, get("tray"));
          if (dest?.ids.length === LIMIT) {
            setError(fullMessage);
            return;
          }
          onCreate({
            id,
            title: get("title"),
            tray: dest?.name ?? get("tray"),
            goal: get("goal"),
            units,
          });
          history.replaceState(null, "", "#egg-" + id);
          window.dispatchEvent(new Event("hashchange"));
        }}
      >
        <label>
          Título del EGG
          <input
            name="title"
            placeholder="Ej. Modelos de datos en CDS"
            required
            maxLength={70}
          />
        </label>
        <label>
          Bandeja
          {findTray(trays, initial)?.ids.length === LIMIT && (
            <span className="block text-xs text-orange-800">
              La bandeja actual está llena. Elige otra o escribe un nombre
              nuevo.
            </span>
          )}
          <input
            name="tray"
            defaultValue={initial}
            onChange={() => setError("")}
            onFocus={(e) => e.currentTarget.select()}
            placeholder="Elige o escribe una nueva"
            list="trays"
            required
            maxLength={55}
          />
        </label>
        <datalist id="trays">
          {trays.map((t) => (
            <option key={t.name} value={t.name}>
              {t.ids.length} / {capacity(t.ids.length)}
            </option>
          ))}
        </datalist>
        <label>
          Objetivo técnico
          <textarea
            name="goal"
            rows={2}
            placeholder="¿Qué podrás demostrar al terminar?"
            maxLength={700}
            required
          />
        </label>
        <label>
          Prácticas, una por línea
          <textarea
            name="units"
            rows={4}
            maxLength={8000}
            placeholder={
              "Modelar una asociación\nConsultar la documentación | https://help.sap.com\nVerificar la cardinalidad con datos de prueba"
            }
            required
          />
        </label>
        <p className="text-sm">
          Puedes incluir un enlace HTTPS después de |. El EGG se añadirá a tu
          colección.
        </p>
        {error && (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        )}
        <button className="go">
          Crear EGG <Plus size={16} />
        </button>
      </form>
    </Modal>
  );
}

function Details({
  onMove,
  egg,
  dates,
  note,
  temporary,
}: {
  egg: Egg;
  onMove: () => void;
  dates: Record<string, string>;
  note: string;
  temporary: boolean;
}) {
  const next =
    egg.units.find((u) => !Object.hasOwn(dates, u.id)) ?? egg.units[0];
  return (
    <Modal>
      <div className="flex items-center gap-3 pr-7">
        <div className="w-24 shrink-0" data-finished={egg.percent === 100}>
          <Shell id={egg.id} percent={egg.percent} lesson={egg.lesson} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-800">
            {egg.tray}
            {egg.lesson && " · Lección " + egg.lesson.order}
          </p>
          <h2
            id="modal-title"
            className="text-xl sm:text-2xl font-bold tracking-tight"
          >
            {egg.title}
          </h2>
          <p className="text-sm mt-1" role="status">
            {egg.percent === 100
              ? "¡EGG completado!"
              : egg.done + " de " + egg.units.length + " completados"}{" "}
            · {egg.percent} %
          </p>
        </div>
      </div>
      <button className="move-link" onClick={onMove}>
        <FolderInput size={16} /> Mover a otra bandeja
      </button>
      <p className="my-4 text-ink-soft leading-6">{egg.goal}</p>
      {egg.id === "architect" ? (
        <div className="flex flex-wrap gap-3 my-4">
          <Link className="go" href="/architect">
            <BookOpen size={16} />
            Ver temario
          </Link>
          <Link href="/live" className="go alt">
            <FlaskConical size={16} />
            Live Lab
          </Link>
        </div>
      ) : (
        next.href?.startsWith("/") && (
          <Link className="go mb-4" href={next.href}>
            {egg.percent === 100
              ? "Repasar"
              : egg.done
                ? "Continuar"
                : "Empezar"}
            <ArrowRight size={16} />
          </Link>
        )
      )}
      {egg.lesson && (
        <Link
          className="ml-3 text-sm font-semibold text-teja-dark hover:underline"
          href={"/aprende/ruta/" + egg.lesson.route}
        >
          Ver temario
        </Link>
      )}
      {temporary && <p role="status">Almacenamiento limitado a esta sesión.</p>}
      <div className="divide-y divide-stone-200 border-y border-stone-200 max-h-[34vh] overflow-y-auto">
        {egg.units.map((u) => {
          const done = Object.hasOwn(dates, u.id);
          const icon = done ? (
            <CheckCircle2 className="text-emerald-700" size={20} />
          ) : (
            <Circle className="text-stone-400" size={20} />
          );
          const title = (
            <span className="flex-1 text-[15px] leading-5">
              <span className="block text-xs text-stone-600">
                {u.kind}
                {dates[u.id] ? " · " + dates[u.id] : ""}
              </span>
              {u.title}
            </span>
          );
          const manual = !["Caso", "Lección"].includes(u.kind);
          return (
            <div className="flex items-center gap-1" key={u.id}>
              {manual ? (
                <button
                  className="cursor-pointer p-2 rounded-full hover:bg-stone-100"
                  aria-label={"Marcar práctica " + u.title}
                  aria-pressed={done}
                  onClick={() => record(u.id, !done)}
                >
                  {icon}
                </button>
              ) : (
                <span
                  className="p-2"
                  aria-label={done ? "Resuelto" : "Pendiente"}
                >
                  {icon}
                </span>
              )}
              {u.href ? (
                <a
                  href={u.href}
                  {...(u.href.startsWith("https:")
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className="flex-1 py-3 hover:text-emerald-800 flex items-center gap-2"
                >
                  {title}
                  <ChevronRight size={17} />
                </a>
              ) : (
                <button
                  className="flex-1 text-left py-3 cursor-pointer"
                  onClick={() => record(u.id, !done)}
                >
                  {title}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {egg.id.startsWith("my-") && (
        <details className="mt-4">
          <summary className="cursor-pointer font-semibold text-sm text-emerald-800">
            Añadir otra práctica
          </summary>
          <form
            className="egg-form mt-3"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              const title = String(data.get("title")).trim();
              const href = String(data.get("href")).trim();
              if (
                !title ||
                (href &&
                  (!URL.canParse(href) || new URL(href).protocol !== "https:"))
              )
                return;
              appendPractice(egg.id, title, href);
              form.reset();
              form.closest("details")?.removeAttribute("open");
            }}
          >
            <label>
              Práctica
              <input name="title" required pattern=".*\S.*" maxLength={300} />
            </label>
            <label>
              Enlace opcional
              <input
                name="href"
                type="url"
                pattern="https://.+"
                placeholder="https://"
              />
            </label>
            <button className="go">Añadir práctica</button>
          </form>
        </details>
      )}
      <label className="block text-sm mt-5 font-semibold">
        Mis apuntes
        <textarea
          defaultValue={note}
          onChange={(e) => saveNote(egg.id, e.currentTarget.value)}
          className="w-full font-normal border border-stone-300 bg-white rounded-xl p-3 mt-2"
          placeholder="Anota lo aprendido o pega un enlace a tus evidencias."
          rows={3}
        />
      </label>
      <p className="text-xs text-stone-600">
        Tus apuntes se guardan automáticamente.
      </p>
    </Modal>
  );
}

function FolderForm({
  trays,
  editing,
  onSave,
  remove,
}: {
  trays: Tray[];
  editing?: Tray;
  onSave: (name: string) => void;
  remove: () => void;
}) {
  const [error, setError] = useState("");
  return (
    <Modal>
      <h2 className="font-bold text-2xl mb-5" id="modal-title">
        {editing ? "Editar bandeja" : "Nueva bandeja"}
      </h2>
      <form
        className="egg-form"
        onSubmit={(e) => {
          e.preventDefault();
          const name = String(
            new FormData(e.currentTarget).get("folder"),
          ).trim();
          const existing = findTray(trays, name);
          if (!name || (existing && existing !== editing)) {
            setError("Elige un nombre distinto para la bandeja.");
            return;
          }
          onSave(name);
        }}
      >
        <label>
          Nombre de la bandeja
          <input
            name="folder"
            required
            maxLength={55}
            defaultValue={editing?.name}
            placeholder="Ej. Desarrollo en SAP BTP"
          />
        </label>
        <p className="text-sm text-ink-soft">
          La bandeja se ajusta al número de EGGs. Tiene 6, 12, 24 o 32 huecos.
        </p>
        {error && <p role="alert">{error}</p>}
        <button className="go">
          {editing ? "Guardar cambios" : "Crear bandeja"}
        </button>
        {editing?.ids.length === 0 && trays.length > 1 && (
          <button
            type="button"
            className="move-link text-red-700"
            onClick={remove}
          >
            <Trash2 size={16} />
            Eliminar bandeja vacía
          </button>
        )}
      </form>
    </Modal>
  );
}

function readTray() {
  const query = new URLSearchParams(location.search);
  return query.get("curso") ?? Number(query.get("huevera")) - 1;
}

export function Collection({ catalog }: { catalog: Course[] }) {
  const { eggs, trays, dates, notes, temporary } = useCollection(catalog);
  const hash = useSyncExternalStore(
    listen,
    () => location.hash.slice(1),
    () => "",
  );
  const folderIndex = useSyncExternalStore<string | number>(
    listen,
    readTray,
    () => -1,
  );
  const active =
    typeof folderIndex === "string"
      ? trays.findIndex((t) => t.ids.includes(folderIndex))
      : folderIndex;
  const tray = trays[active];
  const selected = eggs.find((e) => "egg-" + e.id === hash);
  const [filter, setFilter] = useState(0),
    [list, setList] = useState(false),
    [query, setQuery] = useState("");
  const [edit, setEdit] = useState<number>();
  const [moving, setMoving] = useState<string>();
  const current = eggs.find((e) => e.id === moving);
  const [destination, setDestination] = useState("");
  const [message, setMessage] = useState("");
  const timer = useRef(0);
  const search = useRef<HTMLInputElement>(null);
  const lookup = new Map(eggs.map((e) => [e.id, e]));
  const groups = trays.map((t) => t.ids.map((id) => lookup.get(id)!));
  const total = eggs.filter((e) => e.percent === 100).length;
  const visible = groups.map((group, i) =>
    group.filter(
      (e) =>
        (!tray || active === i) &&
        (filter === 0 ||
          (filter === 1
            ? e.percent > 0 && e.percent < 100
            : e.percent === 100)) &&
        normalize(
          [e.title, e.tray, ...e.units.map((u) => u.title)].join(" "),
        ).includes(normalize(query)),
    ),
  );
  function announce(text: string) {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 4200);
  }
  function reset() {
    setFilter(0);
    setQuery("");
  }
  function visit(index: number, replace = false) {
    const url = new URL(location.href);
    url.searchParams.delete("curso");
    if (index < 0) url.searchParams.delete("huevera");
    else url.searchParams.set("huevera", String(index + 1));
    url.hash = "";
    history[replace ? "replaceState" : "pushState"](null, "", url);
    window.dispatchEvent(new Event("hashchange"));
    reset();
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function navigate(index: number) {
    transition(() => visit(index));
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector("dialog[open]") ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.key === "/") {
        e.preventDefault();
        search.current?.focus();
      }
      if (
        e.key === "Escape" &&
        active >= 0 &&
        !document.body.classList.contains("carrying")
      )
        navigate(-1);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
    // Navigation reads the live URL and only uses stable state setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  function manage(index?: number) {
    setEdit(index);
    show("huevera");
  }
  function add(name = "") {
    setDestination(name);
    show("nuevo");
  }
  function choose(egg: Egg) {
    setMoving(egg.id);
    show("mover");
  }
  function move(egg: Egg, index: number) {
    const dest = trays[index];
    if (!dest || dest.name === egg.tray) return;
    if (dest.ids.length === LIMIT) {
      choose(egg);
      return;
    }
    const updated = place(trays, egg.id, dest.name);
    const grew = capacity(dest.ids.length) < capacity(dest.ids.length + 1);
    transition(() => {
      saveTrays(updated);
      close();
      announce(
        egg.title +
          " → " +
          dest.name +
          (grew
            ? " · Ampliada a " + capacity(dest.ids.length + 1) + " huecos"
            : ""),
      );
    });
  }
  function start(e: PointerEvent, egg: Egg) {
    lift(e, egg, move);
  }
  function open(egg: Egg) {
    show("egg-" + egg.id);
  }
  function create(course: Course) {
    const updated = place(trays, course.id, course.tray);
    saveTrays(updated, course);
    reset();
    if (tray && course.tray !== tray.name)
      visit(
        updated.findIndex((t) => t.name === course.tray),
        true,
      );
  }
  const editTray = edit === undefined ? undefined : trays[edit];
  function saveFolder(name: string) {
    const updated = editTray
      ? trays.map((t) => (t === editTray ? { ...t, name } : t))
      : [...trays, { name, ids: [] }];
    const withEgg =
      moving && current && !editTray
        ? place(updated, current.id, name)
        : updated;
    saveTrays(withEgg);
    setMoving(undefined);
    close();
    if (!editTray) {
      visit(withEgg.length - 1);
      announce("Bandeja creada · " + name);
    }
  }
  function other(i: number) {
    const t = trays[i];
    return (
      <button
        key={i}
        className="other"
        data-drop={i}
        data-full={t.ids.length === LIMIT}
        onClick={() => navigate(i)}
      >
        <Carton index={i} eggs={groups[i]} mini />
        <span>
          {t.name}
          <small>
            {t.ids.length} / {capacity(t.ids.length)}
          </small>
        </span>
      </button>
    );
  }
  const newTray = (
    <button
      className="action"
      onClick={() => {
        setMoving(undefined);
        manage();
      }}
    >
      <FolderPlus size={18} />
      Nueva bandeja
    </button>
  );
  const newEgg = (
    <button className="action primary" onClick={() => add(tray?.name)}>
      <Plus size={20} />
      Nuevo EGG
    </button>
  );
  const folderButton = (index: number) => (
    <button
      className="icon-btn"
      aria-label={"Editar " + trays[index].name}
      onClick={() => manage(index)}
    >
      {tray ? <Pencil size={17} /> : <Ellipsis size={23} />}
    </button>
  );
  return (
    <div className="eggs-page" data-inside={!!tray}>
      <div className="egg-width">
        {!tray ? (
          <>
            <header className="collection-title">
              <div>
                <a className="egg-caption" href="https://www.saetaia.com/">
                  SaetaIA
                </a>
                <span className="egg-caption"> / Formación continua</span>
                <h1 className="mt-2">
                  Mi colección<span className="text-teja">.</span>
                </h1>
                <p>
                  {trays.length === 1
                    ? "1 bandeja"
                    : trays.length + " bandejas"}{" "}
                  <b>·</b> {eggs.length} EGGs <b>·</b> {completed(total)}
                </p>
              </div>
              <div className="actions">
                {newTray}
                {newEgg}
              </div>
            </header>
            <div className="folders">
              {trays.map((t, i) => (
                <div
                  key={i}
                  className="folder"
                  data-drop={i}
                  data-full={t.ids.length === LIMIT}
                  style={{ animationDelay: Math.min(5, i) * 55 + "ms" }}
                >
                  <button
                    aria-label={"Abrir " + t.name}
                    className="folder-art"
                    onPointerDown={(e) => {
                      const id = (e.target as HTMLElement).closest<HTMLElement>(
                        "[data-id]",
                      )?.dataset.id;
                      const egg = id ? lookup.get(id) : undefined;
                      if (egg) start(e, egg);
                    }}
                    onClick={() => navigate(i)}
                  >
                    <Carton eggs={groups[i]} index={i} />
                  </button>
                  <div className="folder-info">
                    <button onClick={() => navigate(i)}>{t.name}</button>
                    <span>
                      {t.ids.length}/{capacity(t.ids.length)}
                    </span>
                    {folderButton(i)}
                  </div>
                </div>
              ))}
            </div>
            <p className="hint">
              Abre una bandeja para estudiar o arrastra un EGG a otra para
              moverlo.
            </p>
          </>
        ) : (
          <div className="inventory">
            <aside>
              <button className="back" onClick={() => navigate(-1)}>
                <ArrowLeft size={17} /> Mi colección
              </button>
              <div className="side-heading">
                Bandejas
                <button
                  aria-label="Nueva bandeja"
                  onClick={() => {
                    setMoving(undefined);
                    manage();
                  }}
                >
                  <Plus size={18} />
                </button>
              </div>
              {trays.map((t, i) => (
                <button
                  key={i}
                  className="side-option"
                  onClick={() => navigate(i)}
                  aria-current={i === active}
                  data-drop={i}
                  data-full={t.ids.length === LIMIT}
                >
                  <i className={trayColor(groups[i], i)} />
                  {t.name}
                  <small>{t.ids.length}</small>
                </button>
              ))}
            </aside>
            <div className="room">
              <button className="back mobile-back" onClick={() => navigate(-1)}>
                <ArrowLeft size={17} />
                Mi colección
              </button>
              <header className="collection-title">
                <div>
                  <h1>
                    {tray.name} {folderButton(active)}
                  </h1>
                  <p>
                    {tray.ids.length} de {capacity(tray.ids.length)} huecos{" "}
                    <b>·</b>{" "}
                    {completed(
                      groups[active].filter((e) => e.percent === 100).length,
                    )}
                  </p>
                </div>
                {newEgg}
              </header>
              <div
                className="stage"
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || e.buttons || reduced())
                    return;
                  const box = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty(
                    "--x",
                    8 + ((e.clientY - box.top) / box.height - 0.5) * -6 + "deg",
                  );
                  e.currentTarget.style.setProperty(
                    "--y",
                    ((e.clientX - box.left) / box.width - 0.5) * 9 + "deg",
                  );
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.removeProperty("--x");
                  e.currentTarget.style.removeProperty("--y");
                }}
                key={active + "-" + capacity(tray.ids.length)}
                data-size={capacity(tray.ids.length)}
              >
                <Carton
                  index={active}
                  eggs={groups[active]}
                  controls={{ open, start, add: () => add(tray.name) }}
                />
              </div>
              <h2>Otras bandejas</h2>
              <div className="dock">
                {trays.map((_, i) => i !== active && other(i))}
                {newTray}
              </div>
            </div>
          </div>
        )}
        <div className="catalog" data-list={list}>
          <div className="shelf-tools">
            <h2>
              <Layers size={21} />
              {tray ? "En esta bandeja" : "Mis EGGs"}
            </h2>
            <div className="filters">
              {filters.map((label, i) => (
                <button
                  key={label}
                  aria-pressed={i === filter}
                  onClick={() => setFilter(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="finder">
              <Search size={17} />
              <input
                ref={search}
                type="search"
                aria-label="Buscar formación"
                placeholder="Buscar formación…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>/</kbd>
            </label>
            <div className="layout-switch">
              <button
                aria-label="Vista de bandejas"
                aria-pressed={!list}
                onClick={() => setList(false)}
              >
                <LayoutGrid size={17} />
              </button>
              <button
                aria-label="Vista de lista"
                aria-pressed={list}
                onClick={() => setList(true)}
              >
                <List size={18} />
              </button>
            </div>
          </div>
          {visible.map(
            (group, i) =>
              group.length > 0 && (
                <section key={i} className="shelf">
                  {!tray && (
                    <button
                      className="folder-label"
                      onClick={() => navigate(i)}
                    >
                      <FolderOpen size={19} />
                      {trays[i].name}
                      <ChevronRight size={17} />
                    </button>
                  )}
                  <div className="nest">
                    {group.map((egg) => (
                      <div
                        key={egg.id}
                        className="nest-item"
                        data-finished={egg.percent === 100}
                      >
                        <a
                          href={"#egg-" + egg.id}
                          draggable={false}
                          onPointerDown={(e) => {
                            if (
                              e.pointerType === "mouse" ||
                              (e.target as HTMLElement).closest(".shell")
                            )
                              start(e, egg);
                          }}
                        >
                          <Shell
                            id={egg.id}
                            percent={egg.percent}
                            lesson={egg.lesson}
                          />
                          <span className="plaque">
                            <strong>{egg.title}</strong>
                            <span className="meter">
                              <span className="track">
                                <i style={{ width: egg.percent + "%" }} />
                              </span>
                              {egg.percent}%
                            </span>
                          </span>
                        </a>
                        <button
                          className="icon-btn"
                          aria-label={"Mover " + egg.title}
                          title="Mover a otra bandeja"
                          onClick={() => choose(egg)}
                        >
                          <FolderInput size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              ),
          )}
          {!visible.some((g) => g.length > 0) && (
            <div className="empty">
              {tray && !tray.ids.length ? (
                <>
                  <p>Tu bandeja tiene seis huecos libres.</p>
                  {newEgg}
                </>
              ) : (
                <>
                  <p>No hay EGGs con estos filtros.</p>
                  <button onClick={reset}>Ver todos los EGGs</button>
                </>
              )}
            </div>
          )}
        </div>
        <p className="local-note">
          {temporary
            ? "Progreso temporal en esta pestaña."
            : "Consulta tus avances y tus apuntes en el historial."}{" "}
          <Link href="/historial">Ver historial</Link>
        </p>
      </div>
      {message && (
        <div role="status" className="toast">
          <Check size={18} />
          {message}
        </div>
      )}
      {selected && (
        <Details
          key={selected.id}
          egg={selected}
          dates={dates}
          note={notes[selected.id] ?? ""}
          temporary={temporary}
          onMove={() => choose(selected)}
        />
      )}
      {hash === "nuevo" && (
        <Create trays={trays} initial={destination} onCreate={create} />
      )}
      {hash === "huevera" && (
        <FolderForm
          trays={trays}
          editing={editTray}
          onSave={saveFolder}
          remove={() => {
            saveTrays(trays.filter((t) => t !== editTray));
            visit(-1, true);
          }}
        />
      )}
      {hash === "mover" && current && (
        <Modal>
          <h2 className="text-2xl font-bold mb-4" id="modal-title">
            Mover {current.title}
          </h2>
          <p className="mb-4 text-sm">
            Elige una bandeja de destino. Cada una admite hasta 32 EGGs.
          </p>
          {trays.map(
            (t, i) =>
              t.name !== current.tray && (
                <button
                  key={i}
                  className="pick"
                  disabled={t.ids.length === LIMIT}
                  onClick={() => move(current, i)}
                >
                  <i className={trayColor(groups[i], i)} />
                  {t.name}
                  <small>
                    {t.ids.length === LIMIT
                      ? "Llena · 32/32"
                      : t.ids.length + " / " + capacity(t.ids.length)}
                  </small>
                </button>
              ),
          )}
          <button className="go mt-4" onClick={() => manage()}>
            <Plus size={16} />
            Nueva bandeja
          </button>
        </Modal>
      )}
    </div>
  );
}
