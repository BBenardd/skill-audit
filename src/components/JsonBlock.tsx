import React from "react";

export function JsonBlock({ value }: { value: any }) {
  return (
    <pre
      style={{
        margin: 0,
        padding: 12,
        borderRadius: 12,
        background: "#0b1020",
        color: "#e8eefc",
        overflowX: "auto",
        fontSize: 12,
        lineHeight: 1.4
      }}
    >
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}