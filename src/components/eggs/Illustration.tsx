"use client";
import type { CSSProperties, PointerEvent } from "react";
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

export function Shell({ id, percent }: { id: string; percent: number }) {
  const [Icon, ink] = designs[id] ?? [BookOpen, "#25364a"];
  const finished = percent === 100;

  return (
    <span
      aria-hidden
      className="shell"
      data-done={finished}
      style={{ color: finished ? "#fff7e0" : ink }}
    >
      {id === "architect" ? (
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
}: {
  eggs: Egg[];
  index: number;
  controls?: Controls;
  mini?: boolean;
}) {
  const size = capacity(eggs.length);
  const cols = size === 6 ? 3 : size === 32 ? 8 : 6;
  const rows = size / cols;
  // Same orthographic projection and margins as scripts/cartons.py.
  const w = cols + 0.36,
    h = rows * 0.68 + 1.68;
  return (
    <div
      className={"carton " + colors[index % colors.length]}
      data-size={size}
      style={{
        aspectRatio: w / h,
        viewTransitionName: mini ? "none" : "carton-" + index,
      }}
    >
      <div
        className="pulp"
        style={{ backgroundImage: "url(/cartons/" + size + ".webp)" }}
      />
      {Array.from({ length: size }, (_, i) => {
        const egg = eggs[i];
        const point = {
          left: (((i % cols) + 0.255) * 100) / w + "%",
          top: ((1.028 + Math.floor(i / cols) * 0.68) * 100) / h + "%",
          width: 85 / w + "%",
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
            <Shell id={egg.id} percent={egg.percent} />
          </span>
        );
        return controls ? (
          <button
            key={egg.id}
            className="pocket filled"
            data-id={egg.id}
            style={point}
            aria-label={egg.title + ", " + egg.percent + " %"}
            title={egg.title}
            onPointerDown={(e) => controls.start(e, egg)}
            onClick={() => controls.open(egg)}
          >
            {shell}
            <span className="egg-tag">{egg.title}</span>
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
