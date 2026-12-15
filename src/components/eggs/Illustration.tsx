"use client";
import { useState, type CSSProperties, type PointerEvent } from "react";
import type { Egg } from "./useCollection";
import { capacity } from "./trays";
import { Plus } from "lucide-react";
import {
  Terminal,
  Blocks,
  Waypoints,
  Workflow,
  ShieldCheck,
  Network,
  Layers3,
  CodeXml,
  Users,
  FlaskConical,
  BookOpen,
  PenTool,
} from "lucide-react";

const designs: Record<string, [typeof Terminal, string]> = {
  architect: [Blocks, "#c14c25"],
  code: [Terminal, "#2c173f"],
  skills: [Layers3, "#6047a6"],
  mcp: [Waypoints, "#185ea3"],
  joule: [Blocks, "#136299"],
  abap: [CodeXml, "#404699"],
  hcm: [Users, "#963553"],
  lab: [FlaskConical, "#16625c"],
  agents: [Workflow, "#95501f"],
  trust: [ShieldCheck, "#21694e"],
  systems: [Network, "#1d4e8d"],
  ux: [PenTool, "#91336f"],
};

export function Shell({
  id,
  percent,
  lesson,
}: Pick<Egg, "id" | "percent" | "lesson">) {
  const [Icon, ink] = designs[id] ?? [BookOpen, "#25364a"];
  const finished = percent === 100;

  return (
    <span
      aria-hidden
      className="shell"
      data-done={finished}
      style={{
        color: finished ? "#fff7e0" : lesson ? "var(--stamp, #532292)" : ink,
      }}
    >
      {lesson ? (
        <b className="lesson-number">{String(lesson.order).padStart(2, "0")}</b>
      ) : id === "architect" ? (
        <svg
          viewBox="-22 -22 44 44"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={"M0 0 V-" + [18, 16, 19, 17][i % 4]}
              transform={"rotate(" + (i * 30 + 9) + ")"}
            />
          ))}
        </svg>
      ) : (
        <Icon strokeWidth={2.2} />
      )}
      {finished && <i />}
    </span>
  );
}

export const colors = ["lavender", "yellow", "mint", "rose", "sky", "orange"];
const tones: Record<string, number> = {
  claude: 5,
  sap: 4,
  "cert-associate": 1,
  "cert-developer": 2,
  "cert-architect-f": 0,
  "cert-architect-pro": 3,
};

export function trayColor(eggs: Egg[], index: number) {
  const route = eggs[0]?.lesson?.route;
  const tone =
    route && eggs.every((egg) => egg.lesson?.route === route)
      ? (tones[route] ?? index)
      : index;
  return colors[tone % colors.length];
}

type Controls = {
  open: (egg: Egg) => void;
  add: () => void;
  start: (e: PointerEvent, egg: Egg) => void;
};
export function Carton({
  eggs,
  index,
  controls,
  mini = false,
  lessonLinks = false,
}: {
  eggs: Egg[];
  index: number;
  controls?: Controls;
  mini?: boolean;
  lessonLinks?: boolean;
}) {
  const [previewId, preview] = useState<string>();
  const numbered =
    controls &&
    eggs.length > 0 &&
    eggs.every(
      (egg) => egg.lesson && egg.lesson.route === eggs[0].lesson?.route,
    );
  const next = eggs.find((egg) => egg.percent < 100);
  const selected = eggs.find((egg) => egg.id === previewId) ?? next ?? eggs[0];
  const size = capacity(eggs.length);
  const cols = size === 6 ? 3 : size === 32 ? 8 : 6;
  const rows = size / cols;
  // Same orthographic projection and margins as scripts/cartons.py.
  const w = cols + 0.36,
    h = rows * 0.68 + 1.68;
  return (
    <div
      className={"carton " + trayColor(eggs, index)}
      data-size={size}
      style={{
        aspectRatio: w / h,
        viewTransitionName: mini || lessonLinks ? "none" : "carton-" + index,
      }}
    >
      <div
        className="pulp"
        style={{ backgroundImage: "url(/cartons/" + size + ".webp)" }}
      />
      {numbered && (
        <button
          type="button"
          className="lid-lesson"
          onClick={() => controls.open(selected)}
        >
          <span key={selected.id}>
            <strong>
              {selected.percent === 100
                ? "Repasar"
                : selected === next
                  ? "Siguiente"
                  : "Lección"}{" "}
              {String(selected.lesson!.order).padStart(2, "0")}
            </strong>
            <span>{selected.title}</span>
            <span aria-hidden="true">→</span>
          </span>
        </button>
      )}
      {Array.from({ length: size }, (_, i) => {
        const egg = eggs[i];
        const point = {
          left: (((i % cols) + 0.255) * 100) / w + "%",
          top: ((1.028 + Math.floor(i / cols) * 0.68) * 100) / h + "%",
          width: 85 / w + "%",
          "--shift": ((i % cols) / (cols - 1)) * 100 + "%",
          "--delay": Math.min(11, i) * 30 + "ms",
        } as CSSProperties;
        if (!egg) {
          if (!controls || i !== eggs.length) return null;
          return (
            <button
              key="add"
              className="pocket add-pocket"
              style={point}
              aria-label="Añadir EGG en este hueco"
              onClick={controls.add}
            >
              <Plus />
            </button>
          );
        }
        const shell = (
          <span className="settle">
            <Shell id={egg.id} percent={egg.percent} lesson={egg.lesson} />
          </span>
        );
        const label =
          (egg.lesson ? "Lección " + egg.lesson.order + ". " : "") + egg.title;
        if (lessonLinks && egg.lesson) {
          return (
            <a
              key={egg.id}
              href={egg.units[0].href}
              className="pocket filled"
              style={point}
              data-id={egg.id}
              data-label={label}
              aria-label={label + (egg.percent === 100 ? ", estudiada" : "")}
            >
              {shell}
            </a>
          );
        }
        return controls ? (
          <button
            key={egg.id}
            className="pocket filled"
            data-id={egg.id}
            style={point}
            aria-label={label + ", " + egg.percent + " %"}
            title={numbered ? undefined : label}
            onMouseEnter={() => numbered && preview(egg.id)}
            onMouseLeave={() => preview(undefined)}
            onFocus={() => numbered && preview(egg.id)}
            onBlur={() => preview(undefined)}
            onPointerDown={(e) => controls.start(e, egg)}
            onClick={() => controls.open(egg)}
          >
            {shell}
            {!numbered && <span className="egg-tag">{egg.title}</span>}
          </button>
        ) : (
          <span
            className="pocket filled"
            key={egg.id}
            style={point}
            data-label={egg.title}
            data-id={egg.id}
          >
            {shell}
          </span>
        );
      })}
    </div>
  );
}
