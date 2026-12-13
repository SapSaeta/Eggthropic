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
  CircleCheck,
  ArrowUpRight,
  LayoutGrid,
  List,
  Search,
  Terminal,
  Layers3,
  CodeXml,
  Boxes,
} from "lucide-react";
import type { Course, Unit } from "@/lib/eggs";
import { type Egg, useCollection } from "./useCollection";
import { appendPractice, addCourse, record, saveNote } from "./store";
import { Wireframe, Shell } from "./Illustration";
import "./eggs.css";

const filters = ["Todos", "En curso", "Completados"];
const emblems = [Terminal, CodeXml, Boxes];
function listen(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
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

function Create({ trays }: { trays: string[] }) {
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
              "Escribe un título, una huevera, un objetivo y al menos una práctica.",
            );
            return;
          }
          addCourse({
            id,
            title: get("title"),
            tray: get("tray"),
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
          Huevera
          <input
            name="tray"
            placeholder="Elige o escribe una nueva"
            list="trays"
            required
            maxLength={55}
          />
        </label>
        <datalist id="trays">
          {trays.map((t) => (
            <option key={t} value={t} />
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
          Puedes incluir un enlace HTTPS después de |. El EGG se guarda en este
          navegador.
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
  egg,
  dates,
  note,
  temporary,
}: {
  egg: Egg;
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
          <Shell id={egg.id} percent={egg.percent} />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-emerald-800">{egg.tray}</p>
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
        Tus apuntes se guardan automáticamente en este navegador.
      </p>
    </Modal>
  );
}

function TrayRow({ group, all }: { group: Egg[]; all: Egg[] }) {
  return (
    <div className="nest">
      {group.map((egg) => {
        const unit = egg.units[0].kind;
        const name = egg.units.every((u) => u.kind === unit)
          ? unit.toLowerCase()
          : "unidad";
        const plural =
          name === "lección"
            ? "lecciones"
            : name === "unidad"
              ? "unidades"
              : name + "s";
        return (
          <a
            href={"#egg-" + egg.id}
            className="nest-item"
            data-finished={egg.percent === 100}
            key={egg.id}
          >
            <div className="serial">
              EGG-{String(all.indexOf(egg) + 1).padStart(2, "0")}
            </div>
            <ArrowUpRight className="open-egg" size={17} />
            <div className="nest-top">
              <div className="well" />
              <Shell id={egg.id} percent={egg.percent} />
            </div>
            <div className="plaque">
              <strong>{egg.title}</strong>
              <div className="meter">
                <span>
                  {egg.done} / {egg.units.length}{" "}
                  {egg.units.length === 1 ? name : plural}
                </span>
                <b>
                  {egg.percent === 100 && <CircleCheck size={14} />}
                  {egg.percent}%
                </b>
              </div>
              <div className="track">
                <i style={{ width: egg.percent + "%" }} />
              </div>
            </div>
          </a>
        );
      })}
    </div>
  );
}

export function Collection({ catalog }: { catalog: Course[] }) {
  const { eggs, dates, notes, temporary } = useCollection(catalog);
  const [list, setList] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.key !== "/" ||
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector("dialog[open]") ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      e.preventDefault();
      search.current?.focus();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const hash = useSyncExternalStore(
    listen,
    () => location.hash.slice(1),
    () => "",
  );
  const selected = eggs.find((e) => "egg-" + e.id === hash);
  const trays = Array.from(new Set(eggs.map((e) => e.tray)));
  const total = eggs.filter((e) => e.percent === 100).length;
  const active = eggs.filter((e) => e.percent > 0 && e.percent < 100);
  const found = eggs.filter(
    (e) =>
      (filter === 0 ||
        (filter === 1 ? active.includes(e) : e.percent === 100)) &&
      [e.title, e.tray, ...e.units.map((u) => u.title)]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="eggs-page" data-list={list}>
      <div className="egg-banner">
        <div className="egg-width">
          <Wireframe />
          <p className="egg-caption">
            <Terminal size={16} /> Formación continua
          </p>
          <h1>Mis EGGs</h1>
          <div className="counts">
            <span>
              <Layers3 />
              {trays.length} hueveras
            </span>
            <span>
              <BookOpen />
              {active.length} en curso
            </span>
            <span>
              <CircleCheck />
              {total} de {eggs.length} completados
            </span>
          </div>
        </div>
      </div>
      <div className="egg-width pb-14">
        <div className="shelf-tools">
          <div className="filters">
            {filters.map((name, i) => (
              <button
                key={name}
                onClick={() => setFilter(i)}
                aria-pressed={filter === i}
              >
                {name}
              </button>
            ))}
          </div>
          <label className="finder">
            <Search size={17} />
            <input
              ref={search}
              aria-label="Buscar EGG"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              placeholder="Buscar formación…"
            />
            <kbd>/</kbd>
          </label>
          <div className="layout-switch">
            <button
              aria-pressed={!list}
              aria-label="Vista de hueveras"
              onClick={() => setList(false)}
            >
              <LayoutGrid size={17} />
            </button>
            <button
              aria-pressed={list}
              aria-label="Vista de lista"
              onClick={() => setList(true)}
            >
              <List size={18} />
            </button>
          </div>
          <a className="go" href="#nuevo">
            <Plus size={18} />
            Nuevo EGG
          </a>
        </div>
        {temporary && (
          <p role="alert">
            Este navegador solo permite guardar el progreso durante la sesión.
          </p>
        )}
        {!found.length && (
          <div className="text-center py-16">
            <p>
              {query
                ? "No hay EGGs con esa búsqueda."
                : filter === 1
                  ? "Aún no tienes EGGs en curso."
                  : "Completa un EGG para verlo brillar aquí."}
            </p>
            <button
              className="mt-4 underline cursor-pointer"
              onClick={() => {
                setFilter(0);
                setQuery("");
              }}
            >
              Ver todos los EGGs
            </button>
          </div>
        )}
        {trays.map((tray, i) => {
          const group = found.filter((e) => e.tray === tray);
          if (!group.length) return null;
          const Icon = emblems[i] ?? BookOpen;
          return (
            <section className={"shelf tray-" + (i % 3)} key={tray + filter}>
              <h2>
                <span>
                  <Icon size={20} />
                </span>
                {tray}
                <small>
                  {group.length} {group.length === 1 ? "EGG" : "EGGs"}
                </small>
              </h2>
              {Array.from({ length: Math.ceil(group.length / 4) }, (_, j) => (
                <TrayRow
                  key={j}
                  all={eggs}
                  group={group.slice(j * 4, j * 4 + 4)}
                />
              ))}
            </section>
          );
        })}
        <p className="mt-9 text-sm text-stone-600 text-center">
          Tu colección y tu progreso se guardan en este navegador.{" "}
          <Link href="/historial" className="underline">
            Ver historial
          </Link>
        </p>
      </div>
      {selected && (
        <Details
          key={selected.id}
          egg={selected}
          dates={dates}
          note={notes[selected.id] ?? ""}
          temporary={temporary}
        />
      )}
      {hash === "nuevo" && <Create trays={trays} />}
    </div>
  );
}
