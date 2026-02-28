import React, { useMemo, useState } from "react";
import { previewSkill, scanSkillUrl, explainScan, compileSkill } from "./lib/api";
import type { PreviewResponse, ScanResponse } from "./lib/types";
import { JsonBlock } from "./components/JsonBlock";
import { StatusPill } from "./components/StatusPill";

const DEFAULT_URL = "https://www.moltbook.com/skill.md";

function extractTopline(scan: any): {
  is_safe?: boolean;
  max_severity?: string;
  duration_ms?: number;
  findings_count?: number;
} {
  if (!scan || typeof scan !== "object") return {};
  const is_safe = scan.is_safe;
  const max_severity = scan.max_severity;
  const duration_ms = scan.duration_ms || scan.duration || scan.elapsed_ms;
  const findings_count =
    Array.isArray(scan.findings) ? scan.findings.length : scan.findings_count;
  return { is_safe, max_severity, duration_ms, findings_count };
}

const PRESETS = [
  {
    label: "TypeScript (Node)",
    language: "typescript",
    framework: "node"
  }
  ,
  {
    label: "Python (FastAPI)",
    language: "python",
    framework: "fastapi"
  },
  {
    label: "Solidity (Foundry)",
    language: "solidity",
    framework: "foundry"
  },
  {
    label: "Solidity (Hardhat)",
    language: "solidity",
    framework: "hardhat"
  }
];

export default function App() {
  const [url, setUrl] = useState(DEFAULT_URL);

  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [scanResp, setScanResp] = useState<ScanResponse | null>(null);
  const [explanation, setExplanation] = useState<string>("");
  const [compileResp, setCompileResp] = useState<any>(null);
  const [busy, setBusy] = useState<
    "idle" | "preview" | "scan" | "explain" | "compile"
  >("idle");
  const [error, setError] = useState<string>("");
  const [selectedPreset, setSelectedPreset] = useState(PRESETS[0]);
  const topline = useMemo(() => extractTopline(scanResp?.scan), [scanResp]);

  async function onPreview() {
    setError("");
    setExplanation("");
    setScanResp(null);
    setBusy("preview");
    try {
      const p = await previewSkill(url.trim());
      // Backward compat if your API returns {meta, files} directly:
      const normalized: PreviewResponse =
        (p as any).meta && (p as any).files ? (p as any) : (p as any);
      setPreview(normalized);
    } catch (e: any) {
      setError(e?.message || "Preview failed");
      setPreview(null);
    } finally {
      setBusy("idle");
    }
  }

  function buildSpec({
    name,
    language,
    framework
  }: {
    name: string;
    language: string;
    framework: string;
  }) {
    return `
Generate a minimal working implementation for the provided SKILL.md.

Project name: ${name}
Language: ${language}
Framework: ${framework}

Requirements:
- Include all necessary files.
- Ensure the project compiles.
- Do not nest SKILL.md.
- Output a clean project structure.
`.trim();
  }

  async function onCompile() {
    setError("");
    setCompileResp(null);
    setBusy("compile");

    try {
      const spec = buildSpec({
        name: preview?.meta?.name || "GeneratedProject",
        language: selectedPreset.language,
        framework: selectedPreset.framework
      });

      const result = await compileSkill({
        url,
        spec
      });

      setCompileResp(result);
    } catch (e: any) {
      setError(e?.message || "Compile failed");
    } finally {
      setBusy("idle");
    }
  }

  async function onScan() {
    setError("");
    setExplanation("");
    setBusy("scan");
    try {
      const s = await scanSkillUrl(url.trim());
      setScanResp(s);
      // keep preview if present; otherwise best-effort populate from scan manifest
      if (!preview) {
        setPreview({ meta: s.manifest, files: [], warnings: [] });
      }
    } catch (e: any) {
      setError(e?.message || "Scan failed");
      setScanResp(null);
    } finally {
      setBusy("idle");
    }
  }

  async function onExplain() {
    if (!scanResp?.scan) return;
    setError("");
    setBusy("explain");
    try {
      const x = await explainScan(scanResp.scan);
      setExplanation(x.explanation || "");
    } catch (e: any) {
      setError(e?.message || "Explain failed");
      setExplanation("");
    } finally {
      setBusy("idle");
    }
  }
  function downloadZip(base64: string) {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const blob = new Blob(
      [new Uint8Array(byteNumbers)],
      { type: "application/zip" }
    );

    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "project.zip";
    link.click();
  }

  const disableActions = busy !== "idle";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#070a14",
        color: "#e8eefc",
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, "Helvetica Neue", Arial'
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>Skill Audit Demo</h1>
            <div style={{ opacity: 0.75, marginTop: 6, fontSize: 13 }}>
              URL → bundle → Skill Scanner → Codex explanation  → Codex generator
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {scanResp?.scan ? (
              <StatusPill
                label={
                  topline.is_safe === true
                    ? "SAFE"
                    : topline.is_safe === false
                      ? "NOT SAFE"
                      : "SCANNED"
                }
                tone={
                  topline.is_safe === true
                    ? "good"
                    : topline.is_safe === false
                      ? "bad"
                      : "neutral"
                }
              />
            ) : (
              <StatusPill label="READY" tone="neutral" />
            )}
            {topline.max_severity ? (
              <StatusPill label={`Max: ${topline.max_severity}`} tone="warn" />
            ) : null}
            {typeof topline.findings_count === "number" ? (
              <StatusPill label={`Findings: ${topline.findings_count}`} tone="neutral" />
            ) : null}
            {typeof topline.duration_ms === "number" ? (
              <StatusPill label={`${topline.duration_ms}ms`} tone="neutral" />
            ) : null}
          </div>
        </div>

        <div
          style={{
            marginTop: 18,
            padding: 16,
            borderRadius: 16,
            border: "1px solid #1f2750",
            background: "#0a0f22",
            minWidth: 0   // ✅ ADD THIS

          }}
        >
          <div
            style={{
              display: "flex",
              gap: 10,
              alignItems: "center",
              flexWrap: "wrap",
              maxWidth: "60%"
            }}
          >            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.moltbook.com/skill.md"
              style={{
                flex: 1,
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #2a335a",
                background: "#060913",
                color: "#e8eefc",
                outline: "none"
              }}
            />

            <select
              value={selectedPreset.label}
              onChange={(e) => {
                const preset = PRESETS.find(p => p.label === e.target.value);
                if (preset) setSelectedPreset(preset);
              }}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #2a335a",
                background: "#060913",
                color: "#e8eefc"
              }}
            >
              {PRESETS.map(p => (
                <option key={p.label} value={p.label}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              disabled={disableActions}
              onClick={onPreview}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #2a335a",
                background: disableActions ? "#101735" : "#0f1a44",
                color: "#e8eefc",
                cursor: disableActions ? "not-allowed" : "pointer"
              }}
            >
              {busy === "preview" ? "Previewing…" : "Preview"}
            </button>
            <button
              disabled={disableActions}
              onClick={onScan}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #2a335a",
                background: disableActions ? "#101735" : "#13235f",
                color: "#e8eefc",
                cursor: disableActions ? "not-allowed" : "pointer",
                fontWeight: 600
              }}
            >
              {busy === "scan" ? "Scanning…" : "Scan"}
            </button>
            <button
              disabled={disableActions || !scanResp?.scan}
              onClick={onExplain}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #2a335a",
                background:
                  disableActions || !scanResp?.scan ? "#101735" : "#1b2f78",
                color: "#e8eefc",
                cursor:
                  disableActions || !scanResp?.scan ? "not-allowed" : "pointer"
              }}
            >
              {busy === "explain" ? "Explaining…" : "Explain (Codex)"}
            </button>

            <button
              disabled={disableActions}
              onClick={onCompile}
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #2a335a",
                background: disableActions ? "#101735" : "#21408f",
                color: "#e8eefc",
                cursor: disableActions ? "not-allowed" : "pointer",
                fontWeight: 600
              }}
            >
              {busy === "compile" ? "Compiling…" : "Compile + Scan"}
            </button>
          </div>

          {error ? (
            <div
              style={{
                marginTop: 12,
                padding: 12,
                borderRadius: 12,
                border: "1px solid #c23a4b",
                background: "#2b0b10",
                color: "#ffd7dc",
                fontSize: 13
              }}
            >
              {error}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
            gap: 16,
            marginTop: 16
          }}
        >
          <div
            style={{
              padding: 16,
              borderRadius: 16,
              border: "1px solid #1f2750",
              background: "#0a0f22",
              minWidth: 0   // ✅ ADD THIS

            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 10 }}>Preview</div>

            {!preview ? (
              <div style={{ opacity: 0.7, fontSize: 13 }}>
                Click Preview to parse the manifest and list files.
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {preview?.meta?.name ? (
                    <StatusPill label={`name: ${preview.meta.name}`} tone="neutral" />
                  ) : null}
                  {preview?.meta?.version ? (
                    <StatusPill
                      label={`version: ${preview.meta.version}`}
                      tone="neutral"
                    />
                  ) : null}
                </div>

                <div style={{ marginTop: 12, fontSize: 13, opacity: 0.9 }}>
                  Files ({preview.files?.length ?? 0})
                </div>
                <div style={{ marginTop: 8 }}>
                  {(preview.files || []).map((f) => (
                    <div
                      key={f.path}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "8px 10px",
                        borderRadius: 12,
                        border: "1px solid #1f2750",
                        background: "#060913",
                        marginBottom: 8,
                        fontSize: 12
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{f.path}</div>
                      <div style={{ opacity: 0.75, overflow: "hidden" }}>
                        {f.url}
                      </div>
                    </div>
                  ))}
                </div>

                {(preview.warnings || []).length ? (
                  <>
                    <div style={{ marginTop: 10, fontSize: 13, opacity: 0.9 }}>
                      Warnings
                    </div>
                    <ul style={{ marginTop: 6, paddingLeft: 18, opacity: 0.9 }}>
                      {preview.warnings!.map((w, i) => (
                        <li key={i} style={{ fontSize: 13 }}>
                          {w}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}

                <div style={{ marginTop: 12, fontSize: 13, opacity: 0.9 }}>
                  Meta
                </div>
                <div style={{ marginTop: 8 }}>
                  <JsonBlock value={preview.meta} />
                </div>
              </>
            )}
          </div>

          <div
            style={{
              padding: 16,
              borderRadius: 16,
              border: "1px solid #1f2750",
              background: "#0a0f22",
              minWidth: 0   // ✅ ADD THIS

            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 10 }}>
              Scan Result
            </div>

            {!scanResp?.scan ? (
              <div style={{ opacity: 0.7, fontSize: 13 }}>
                Click Scan to bundle files and run Skill Scanner.
              </div>
            ) : (
              <JsonBlock value={scanResp.scan} />
            )}
          </div>
        </div>

        <div
          style={{
            marginTop: 16,
            padding: 16,
            borderRadius: 16,
            border: "1px solid #1f2750",
            background: "#0a0f22",
            minWidth: 0   // ✅ ADD THIS

          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 10 }}>
            Codex Explanation
          </div>
          {!explanation ? (
            <div style={{ opacity: 0.7, fontSize: 13 }}>
              Click Explain (Codex) after a scan.
            </div>
          ) : (
            <pre
              style={{
                margin: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                padding: 12,
                borderRadius: 12,
                background: "#060913",
                border: "1px solid #1f2750",
                lineHeight: 1.5,
                fontSize: 13
              }}
            >
              {explanation}
            </pre>
          )}
        </div>

        {compileResp && (
          <div
            style={{
              marginTop: 16,
              padding: 16,
              borderRadius: 16,
              border: "1px solid #1f2750",
              background: "#0a0f22"
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 10 }}>
              Compile Result
            </div>

            <div style={{ marginBottom: 10 }}>
              <StatusPill
                label={
                  compileResp.summary?.isSafe ? "SAFE BUILD" : "UNSAFE BUILD"
                }
                tone={
                  compileResp.summary?.isSafe ? "good" : "bad"
                }
              />
              {compileResp.summary?.severity && (
                <StatusPill
                  label={`Max: ${compileResp.summary.severity}`}
                  tone="warn"
                />
              )}
            </div>

            {compileResp.findings?.length ? (
              <JsonBlock value={compileResp.findings} />
            ) : null}

            {compileResp.zip && (
              <button
                onClick={() => downloadZip(compileResp.zip)}
                style={{
                  marginTop: 12,
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: "1px solid #2a335a",
                  background: "#1b7f5f",
                  color: "#e8eefc",
                  cursor: "pointer",
                  fontWeight: 600
                }}
              >
                Download Project
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}