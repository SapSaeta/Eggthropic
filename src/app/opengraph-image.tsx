import { BrandMark } from "@/components/BrandMark";
import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Eggthropic — Formación continua en IA y SAP";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        background: "#fafaf8",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
        position: "relative",
      }}
    >
      {/* Subtle radial glow */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -60%)",
          width: 600,
          height: 400,
          background:
            "radial-gradient(ellipse, rgba(181,56,10,0.08) 0%, transparent 70%)",
          borderRadius: "50%",
        }}
      />

      {/* Egg icon */}
      <div
        style={{
          width: 88,
          height: 88,
          borderRadius: 18,
          background: "rgba(181,56,10,0.12)",
          border: "1.5px solid rgba(181,56,10,0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 28,
        }}
      >
        <BrandMark height={56} />
      </div>

      {/* Title */}
      <div
        style={{
          fontSize: 72,
          fontWeight: 800,
          color: "#1a1816",
          letterSpacing: "-2.5px",
          lineHeight: 1,
          marginBottom: 16,
        }}
      >
        Eggthropic
      </div>

      {/* Tagline */}
      <div
        style={{
          fontSize: 26,
          color: "#56504c",
          marginBottom: 36,
          letterSpacing: "-0.3px",
        }}
      >
        Formación continua en IA y SAP
      </div>

      {/* Pills */}
      <div style={{ display: "flex", gap: 12 }}>
        {["Claude Architect", "Claude Code", "MCP", "SAP", "ABAP"].map(
          (label) => (
            <div
              key={label}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                background: "#ffffff",
                border: "1px solid #dedbd6",
                color: "#56504c",
                fontSize: 16,
                fontFamily: "monospace",
              }}
            >
              {label}
            </div>
          ),
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          position: "absolute",
          bottom: 28,
          fontSize: 14,
          color: "#56504c",
          letterSpacing: "0.5px",
        }}
      >
        www.eggthropic.com · Independent — not affiliated with Anthropic
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
