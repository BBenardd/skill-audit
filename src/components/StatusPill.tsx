import React from "react";

export function StatusPill({
  label,
  tone
}: {
  label: string;
  tone: "neutral" | "good" | "warn" | "bad";
}) {
  const bg =
    tone === "good"
      ? "#0b2b1b"
      : tone === "warn"
      ? "#2b220b"
      : tone === "bad"
      ? "#2b0b10"
      : "#141a2e";

  const border =
    tone === "good"
      ? "#1c7a4d"
      : tone === "warn"
      ? "#b47b1e"
      : tone === "bad"
      ? "#c23a4b"
      : "#2a335a";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        borderRadius: 999,
        background: bg,
        border: `1px solid ${border}`,
        fontSize: 12
      }}
    >
      {label}
    </span>
  );
}