import { useId } from "react";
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
const designs: Record<string, [typeof Terminal, string, string]> = {
  architect: [Blocks, "#d85831", "#ffede0"],
  code: [Terminal, "#24694f", "#daf4dc"],
  skills: [Layers3, "#7655ae", "#efe6ff"],
  mcp: [Waypoints, "#206ab1", "#e0edff"],
  joule: [Blocks, "#146aa8", "#e2f5ff"],
  abap: [CodeXml, "#4f53a2", "#e4e6ff"],
  hcm: [Users, "#c64b67", "#ffe8eb"],
  lab: [FlaskConical, "#307871", "#def3e9"],
  agents: [Workflow, "#b56121", "#fff0ca"],
  trust: [ShieldCheck, "#27795d", "#e4f6db"],
  systems: [Network, "#2b65a8", "#ddebff"],
  ux: [PenTool, "#a34983", "#ffe4ee"],
};

export function Shell({ id, percent }: { id: string; percent: number }) {
  const uid = useId().replace(/:/g, "");
  const [Icon, ink, tint] = designs[id] ?? [BookOpen, "#386659", "#dcf4ea"];
  const finished = percent === 100;
  const [hi, mid, lo, base] = finished
    ? ["#ffd396", "#c07539", "#89401e", "#5c2c19"]
    : percent
      ? ["#fffef3", "#ffedbe", "#edb979", "#b97641"]
      : ["#fff", "#fffef8", "#e7dfd1", "#c4b8aa"];
  return (
    <svg viewBox="0 0 170 170" aria-hidden className="shell">
      <defs>
        <radialGradient id={uid + "skin"} cx=".35" cy=".26" r=".77">
          <stop stopColor={hi} />
          <stop offset=".47" stopColor={mid} />
          <stop offset=".83" stopColor={lo} />
          <stop offset=".98" stopColor={base} />
          <stop offset="1" stopColor={lo} />
        </radialGradient>
        <linearGradient id={uid + "rim"} x1="0" x2="0.35" y2="1">
          <stop stopColor="#fff" />
          <stop offset=".55" stopColor={finished ? "#efa85b" : "#e7d9c8"} />
          <stop offset="1" stopColor={finished ? "#663019" : "#b9a593"} />
        </linearGradient>
      </defs>
      <g className="bobbing">
        <path
          d="M85 9 C52 9 23 67 23 101 C23 137 48 160 85 160 C122 160 147 137 147 101 C147 67 118 9 85 9Z"
          fill={"url(#" + uid + "skin)"}
          stroke={"url(#" + uid + "rim)"}
          strokeWidth="2.4"
        />
        <path
          d="M41 78Q48 48 68 32"
          stroke="white"
          opacity=".8"
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <ellipse
          cx="76"
          cy="24"
          rx="8"
          ry="3"
          fill="white"
          opacity=".75"
          transform="rotate(-20 76 24)"
        />
        {[
          [48, 103],
          [56, 126],
          [116, 123],
          [124, 69],
          [113, 50],
          [131, 99],
          [76, 137],
          [95, 26],
          [88, 41],
          [53, 67],
          [42, 91],
          [119, 116],
          [58, 55],
          [117, 89],
          [66, 133],
          [123, 79],
          [113, 45],
          [55, 117],
        ].map(([x, y], i) => (
          <circle
            cx={x}
            cy={y}
            key={i}
            r={(i % 3) * 0.45 + 0.64}
            fill={finished ? "#63280b" : "#ac8966"}
            opacity={finished ? ".43" : ".24"}
          />
        ))}
        <circle
          cx="85"
          cy="88"
          r="31"
          fill={tint}
          stroke="#fffaf1"
          strokeWidth="3"
          style={{ filter: "drop-shadow(0 2px 2px #4e391623)" }}
        />
        {id === "architect" ? (
          <g
            transform="translate(85 88)"
            stroke={ink}
            strokeWidth="5.6"
            strokeLinecap="round"
          >
            {Array.from({ length: 12 }, (_, i) => (
              <path
                d={"M0 0 V-" + [19, 17, 20, 19][i % 4]}
                transform={"rotate(" + (i * 30 + 9) + ")"}
                key={i}
              />
            ))}
          </g>
        ) : (
          <Icon
            x={66}
            y={69}
            width={38}
            height={38}
            stroke={ink}
            strokeWidth={2.25}
          />
        )}
        {finished && (
          <g>
            <circle
              cx="124"
              cy="49"
              r="15"
              fill="#277051"
              stroke="white"
              strokeWidth="3"
            />
            <path
              d="m117 49 5 5 9-10"
              fill="none"
              stroke="white"
              strokeLinecap="round"
              strokeWidth="3"
            />
          </g>
        )}
      </g>
      {[
        [19, 52],
        [146, 34],
        [154, 89],
        [9, 115],
        [107, 6],
      ].map(([x, y], i) => (
        <path
          key={i}
          className="twinkle"
          style={{ animationDelay: -i * 0.45 + "s" }}
          fill={finished ? "#ffcf33" : "white"}
          stroke={finished ? "#db9216" : "#e4d3a9"}
          strokeWidth=".7"
          d={`M${x} ${y - 11} q1 10 9 11 q-8 1 -9 11 q-1 -10 -9 -11 q8 -1 9 -11`}
        />
      ))}
    </svg>
  );
}

export function Meadow() {
  return (
    <div className="meadow" aria-hidden>
      <svg preserveAspectRatio="none" className="land" viewBox="0 0 1440 270">
        <path
          d="M0 151Q85 115 189 181T456 200Q606 172 803 181T1087 142Q1260 44 1440 99V270H0"
          fill="#b9dac5"
        />
        <path
          d="M0 190Q180 134 346 206T710 213Q950 168 1042 189T1264 162Q1360 131 1440 151V270H0"
          fill="#a2c89b"
        />
        <path
          d="M0 187Q85 130 225 220L478 250H0M620 250Q1000 140 1187 215Q1332 140 1440 177V270H620"
          fill="#86b580"
        />
        <path
          d="M0 215 Q130 165 354 227Q588 300 905 218Q1125 169 1260 214Q1360 228 1440 190V270H0"
          fill="#d2e8a5"
        />
        <path
          d="M0 229 Q134 203 338 241 T823 241 Q985 209 1210 235T1440 222V270H0"
          fill="#eff3cb"
        />
        <path
          d="M0 250Q126 227 378 254T840 250Q1080 220 1247 247T1440 233V270H0"
          fill="#faf7ed"
        />
      </svg>
      <svg viewBox="0 0 480 252" className="chick">
        <g fill="#fffdf3" className="cloud">
          <path d="M21 75q-7-13 12-15 3-24 23-22 16 0 20 17 20-7 24 11 15-1 16 9z" />
          <path d="M345 56q-3-10 12-11 0-22 21-22 15 0 20 16 22-4 23 9 16-1 15 8z" />
        </g>
        <circle cx="325" cy="68" r="37" fill="#ffe280" />
        <circle
          cx="325"
          cy="68"
          r="44"
          stroke="#fff3ba"
          strokeWidth="5"
          fill="none"
        />
        <g
          stroke="#536f59"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          className="bird"
        >
          <path d="M119 52q7-3 12 4 3-8 10-9M154 29q5-2 9 4 2-6 7-6" />
        </g>
        <ellipse
          cx="238"
          cy="220"
          rx="175"
          ry="12"
          fill="#628850"
          opacity=".26"
        />
        <g fill="#619557">
          <path d="M70 216q-48-36-17-35-9-44 20-10 20-19 18 27l33 19M380 212q0-61 20-22 32-49 22-2 40-3-4 22Z" />
        </g>
        <g
          stroke="#593f2b"
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <g transform="translate(87 194)">
            <rect width="99" height="25" rx="6" fill="#498775" />
            <path d="M30 4H99Q93 13 99 21H30Z" fill="#fff2d6" strokeWidth="2" />
            <g transform="rotate(-7 40 0)">
              <rect
                x="-7"
                y="-25"
                width="93"
                height="23"
                rx="5"
                fill="#e7804c"
              />
              <path
                d="M17-21H85Q80-13 85-6H17Z"
                fill="#fff2d6"
                strokeWidth="2"
              />
            </g>
          </g>
          <g className="reader">
            <path
              d="M258 57Q230 21 222 34Q215 44 232 55Q183 55 171 105Q151 135 178 165L310 175Q338 131 312 103Q305 63 266 56Q292 24 267 37L255 46Z"
              fill="#ffce4d"
            />
            <path
              d="M180 110Q194 54 246 63"
              fill="none"
              stroke="#ffed95"
              strokeWidth="6"
            />
            <ellipse
              cx="244"
              cy="148"
              rx="57"
              ry="32"
              fill="#ffe890"
              stroke="none"
            />
            <g fill="#f49661" stroke="none">
              <ellipse cx="190" cy="130" rx="12" ry="6" />
              <ellipse cx="292" cy="130" rx="12" ry="6" />
            </g>
            <g
              fill="#fff5c3"
              fillOpacity=".42"
              stroke="#303b34"
              strokeWidth="5"
            >
              <circle cx="211" cy="108" r="23" />
              <circle cx="273" cy="108" r="23" />
              <path
                d="M234 107q7-6 16 0M188 104l-13-5M296 104l15-6"
                fill="none"
              />
            </g>
            <g className="eyes" fill="#282d26" stroke="none">
              <ellipse cx="215" cy="112" rx="5" ry="8" />
              <ellipse cx="269" cy="112" rx="5" ry="8" />
            </g>
            <path
              d="M236 124q8-11 16 0l-8 7z"
              fill="#f18f30"
              strokeWidth="2.8"
            />
            <path
              d="M164 146l29 18 18-11 24 14 29-19 26 16 31-20Q313 225 252 220Q178 225 164 146Z"
              fill="#fffdf4"
            />
          </g>
          <g className="book">
            <path
              d="M241 165Q212 144 168 146L176 204Q201 203 241 220Q271 203 306 205L315 146Q275 144 241 165"
              fill="#ffebba"
            />
            <path
              d="M241 173Q193 150 157 155L167 211Q201 206 241 224Q285 206 316 211L326 155Q282 151 241 173Z"
              fill="#328479"
            />
            <path d="M241 173V222M236 175L235 217" stroke="#235c53" />
            <path
              d="M184 171l28 6M186 179l19 4"
              stroke="#f8d77f"
              strokeWidth="3"
            />
            <path
              d="M167 167q-29 6-14 30q12 11 26-9q10-14-12-21M316 167q29 6 14 30q-12 11-26-9q-10-14 12-21"
              fill="#ffd44d"
            />
            <path
              d="M274 162l-3 24 8-7 6 4 3-24"
              fill="#f59463"
              strokeWidth="2"
            />
          </g>
          <g transform="translate(368 169) rotate(9)">
            <path d="M-9 13l-9-65 6-7 10 5 3 63" fill="#fda44e" />
            <path d="M5 10l10-53 9-6 6 9-13 55" fill="#577fbc" />
            <path d="M-24 0H27L20 42Q3 50-17 42Z" fill="#f69362" />
            <path d="M-21 10H24" stroke="#fff0bd" />
          </g>
        </g>
        {[
          [61, 204],
          [411, 196],
          [427, 211],
          [135, 223],
          [335, 220],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M0 0v12" stroke="#609451" strokeWidth="3" />
            <path
              d="M0 0h.1M-5 0H5M0-5V5"
              stroke="white"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle r="3" fill="#f6ad39" />
          </g>
        ))}
      </svg>
    </div>
  );
}
