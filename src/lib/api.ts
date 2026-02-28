import type { PreviewResponse, ScanResponse, ExplainResponse } from "./types";

async function jsonFetch<T>(path: string, body: any): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // fallthrough
  }

  if (!res.ok) {
    const msg =
      (data && (data.error || data.message)) ||
      text ||
      `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data as T;
}

export function previewSkill(url: string) {
  return jsonFetch<PreviewResponse>("/api/skills/preview", { url });
}

export function scanSkillUrl(url: string) {
  return jsonFetch<ScanResponse>("/api/skills/scan-url", { url });
}

export function explainScan(scan: any) {
  return jsonFetch<ExplainResponse>("/api/codex/explain", { scan });
}


export async function compileSkill({
  url,
  spec
}: {
  url: string;
  spec: string;
}) {
  const res = await fetch("/api/codex/compile", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ url, spec })
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Compile failed: ${errText}`);
  }

  return res.json();
}