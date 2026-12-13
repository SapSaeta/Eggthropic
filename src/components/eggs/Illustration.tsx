"use client";
import { useEffect, useId, useRef } from "react";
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
  code: [Terminal, "#11604d"],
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
  const uid = useId().replace(/:/g, "");
  const [Icon, ink] = designs[id] ?? [BookOpen, "#25364a"];
  const finished = percent === 100;
  const [hi, mid, lo, edge, reflex] = finished
    ? ["#f2c08f", "#b96c38", "#64321e", "#341c10", "#e49452"]
    : percent
      ? ["#fffff8", "#f2ddb5", "#aa8663", "#49392e", "#e8cca8"]
      : ["#fff", "#e7edf4", "#a0abbc", "#35415b", "#a9c5e0"];
  const body =
    "M80 9C54 9 29 62 29 91C29 124 50 144 80 144C110 144 131 124 131 91C131 62 106 9 80 9Z";
  return (
    <svg viewBox="0 0 160 160" aria-hidden className="shell">
      <defs>
        <radialGradient
          id={uid + "skin"}
          cx=".37"
          cy=".29"
          r=".75"
          fx=".33"
          fy=".26"
        >
          <stop stopColor={hi} />
          <stop offset=".39" stopColor={mid} />
          <stop offset=".72" stopColor={lo} />
          <stop offset=".9" stopColor={edge} />
          <stop offset="1" stopColor={reflex} />
        </radialGradient>
        <linearGradient id={uid + "rim"} x1="0" x2="0.35" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".63" stopColor={lo} />
          <stop offset="1" stopColor={reflex} />
        </linearGradient>
        <clipPath id={uid + "clip"}>
          <path d={body} />
        </clipPath>
      </defs>
      <g className="capsule">
        <path
          d={body}
          fill={"url(#" + uid + "skin)"}
          stroke={"url(#" + uid + "rim)"}
          strokeWidth="1.15"
        />
        <g clipPath={"url(#" + uid + "clip)"}>
          <path
            d="M25 92Q80 125 135 92 M32 48Q80 31 130 48"
            fill="none"
            stroke="#142035"
            strokeOpacity=".44"
            strokeWidth=".85"
          />
          <path
            d="M25 93Q80 126 135 93 M32 49Q80 32 130 49"
            fill="none"
            stroke="white"
            opacity=".63"
            strokeWidth=".85"
          />
          <path
            d="M24 99Q80 135 136 99"
            stroke="#101822"
            strokeOpacity=".53"
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M24 99Q80 135 136 99"
            stroke={finished ? "#ffd291" : percent ? "#51f8c5" : "#e7f8ff"}
            strokeWidth="1.25"
            fill="none"
            className="led"
          />
          {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M${80 + i * 4} ${126 - i * i * 0.12}v3`}
              stroke="#101a2d"
              opacity=".7"
              strokeWidth="1.5"
            />
          ))}
          <path
            d="M42 66Q48 38 66 21"
            fill="none"
            stroke="white"
            strokeOpacity=".43"
            strokeLinecap="round"
            strokeWidth="2"
          />
          <path
            d="M95 13Q116 43 118 68"
            fill="none"
            stroke="white"
            strokeOpacity=".23"
            strokeWidth="5"
          />
        </g>
        {id === "architect" ? (
          <g
            transform="translate(80 75)"
            stroke={finished ? "#fff1d4" : ink}
            strokeWidth="5.2"
            strokeLinecap="round"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <path
                d={"M0 0 V-" + [17, 15, 18, 16][i % 4]}
                transform={"rotate(" + (i * 30 + 9) + ")"}
                key={i}
              />
            ))}
          </g>
        ) : (
          <Icon
            x={61}
            y={56}
            width={38}
            height={38}
            stroke={finished ? "#ffe9c9" : ink}
            strokeWidth={2}
          />
        )}
      </g>
    </svg>
  );
}

// Orthographic projection of a rotating surface of revolution. The rear
// meridians fade into the grid, and the scan follows each ring's radius.
export function Wireframe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const scale = Math.min(2, window.devicePixelRatio || 1);
    el.width = 540 * scale;
    el.height = 220 * scale;
    ctx.scale(scale, scale);
    const tau = Math.PI * 2;
    let frame = 0,
      last = -100,
      visible = true;
    const lines = Array.from({ length: 18 }, (_, i) => {
      const y = 26 + i * 10;
      const corner = 115 + ((i * 31) % 78);
      return [
        [0, y],
        [corner - 43, y],
        [corner, y + (i < 9 ? 31 : -31)],
        [221 + (i % 5) * 7, y + (i < 9 ? 31 : -31)],
      ];
    });
    const rings = Array.from({ length: 33 }, (_, i) => {
      const angle = (Math.PI * i) / 32;
      return {
        r: 67 * Math.sin(angle) * (1 - 0.18 * Math.cos(angle)),
        y: -93 * Math.cos(angle),
      };
    });
    const draw = (time: number) => {
      const t = reduce.matches ? 0 : time / 1000;
      ctx.clearRect(0, 0, 540, 220);
      ctx.lineWidth = 0.75;
      for (const side of [-1, 1]) {
        ctx.save();
        if (side === -1) {
          ctx.translate(540, 0);
          ctx.scale(-1, 1);
        }
        lines.forEach((path, i) => {
          if (i % 3 === 0) return;
          ctx.beginPath();
          path.forEach(([x, y]) => ctx.lineTo(x, y));
          ctx.strokeStyle = i % 2 ? "#429ea777" : "#41678e88";
          ctx.stroke();
          const [x, y] = path[3];
          ctx.fillStyle = "#62dae9aa";
          ctx.fillRect(x - 1.6, y - 1.6, 3.2, 3.2);
          if (i % 2) {
            ctx.setLineDash([6, 480]);
            ctx.lineDashOffset = -(t * 44 + i * 39) % 486;
            ctx.strokeStyle = "#71f6dc";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.lineWidth = 0.75;
            ctx.setLineDash([]);
          }
        });
        ctx.restore();
      }
      ctx.save();
      ctx.translate(270, 110);
      ctx.strokeStyle = "#4a9ea955";
      for (const radius of [92, 101]) {
        ctx.beginPath();
        ctx.setLineDash([2, radius === 92 ? 5 : 3]);
        ctx.arc(0, 0, radius, 0, tau);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.rotate(0.26);
      const scan = (t * 0.19 + 0.35) % 1;
      const tracks = Array.from({ length: 36 }, (_, j) => {
        const a = t * 0.22 + (tau * j) / 36;
        return rings.map(({ r, y }) => ({
          x: r * Math.cos(a),
          y: y * 0.977 + r * Math.sin(a) * 0.214,
          z: Math.sin(a),
        }));
      });
      for (const line of tracks) {
        ctx.beginPath();
        line.forEach(({ x, y }) => ctx.lineTo(x, y));
        ctx.strokeStyle = line[0].z > 0 ? "#57f2d293" : "#557cd845";
        ctx.stroke();
      }
      rings.forEach(({ r, y }, i) => {
        const light = Math.max(0, 1 - Math.abs(i / 32 - scan) * 14);
        ctx.lineWidth = 0.65 + light * 1.35;
        ctx.strokeStyle = `rgba(79,152,232,${0.23 + light * 0.5})`;
        ctx.beginPath();
        ctx.ellipse(0, y * 0.977, r, r * 0.214, 0, Math.PI, tau);
        ctx.stroke();
        ctx.strokeStyle = `rgba(81,245,219,${0.65 + light * 0.35})`;
        ctx.beginPath();
        ctx.ellipse(0, y * 0.977, r, r * 0.214, 0, 0, Math.PI);
        ctx.stroke();
        ctx.fillStyle = "#c6fffa";
        tracks.forEach((line, j) => {
          if (line[i].z > 0 && (i + j) % 4 === 0)
            ctx.fillRect(line[i].x - 0.75, line[i].y - 0.75, 1.5, 1.5);
        });
      });
      ctx.restore();
    };
    function tick(time: number) {
      if (time - last > 40) {
        draw(time);
        last = time;
      }
      if (visible && !reduce.matches) frame = requestAnimationFrame(tick);
    }
    function restart() {
      cancelAnimationFrame(frame);
      if (visible) {
        last = -100;
        tick(performance.now());
      }
    }
    const observer = new IntersectionObserver(([item]) => {
      visible = item.isIntersecting;
      restart();
    });
    observer.observe(el);
    reduce.addEventListener("change", restart);
    restart();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduce.removeEventListener("change", restart);
    };
  }, []);
  return (
    <div className="wireframe" aria-hidden>
      <canvas width="540" height="220" ref={canvas} />
    </div>
  );
}
