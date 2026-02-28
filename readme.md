 
# 🛡️ Skill Audit – Secure AI Skill Scanner (Hackathon Demo)

A full-stack web application that securely audits AI Agent Skills using Cisco’s Skill Scanner.

Demo : https://www.canva.com/design/DAHCl-tROWs/skbzzF4sNbTXKtaPpyyg7A/edit


Users can:

* Input a `skill.md` URL (e.g., Moltbook or any public HTTPS host)
* Preview skill metadata
* Run a full security scan
* View findings, severity, and remediation advice

Built with:

* **Frontend:** React + Vite + TypeScript
* **Backend:** Fastify (Node 18+)
* **Scanner Engine:** Cisco AI Skill Scanner API
* **Security Layer:** SSRF-hardened strict fetch

---

# 🏗 Architecture

```
React (Vite)
   ↓
Fastify API (Node)
   ↓
Secure Fetch (HTTPS + public-IP only)
   ↓
Cisco Skill Scanner API (FastAPI)
   ↓
Analyzers (static, behavioral, LLM, etc.)
```

---

# ✨ Features

## 🔍 Skill Preview

* Fetch remote `skill.md`
* Extract frontmatter (name, version, description)
* Validate structure

## 🛡 Full Security Scan

* Upload skill bundle as ZIP
* Run Cisco analyzers
* Return structured JSON findings

## 🔐 Secure URL Fetching

* HTTPS only
* Blocks private/internal IP ranges
* Manual redirect pinning
* Size limit enforcement
* Timeout enforcement
* SSRF resistant

## 📊 Scan Results

* `is_safe`
* `max_severity`
* Findings count
* Detailed per-rule metadata
* Remediation guidance

---

# 🚀 Quick Start

## 1️⃣ Requirements

* Node 18+
* Python 3.10+
* uv (recommended) or pip
* Git

---

# 🧠 Option A — Run Scanner from PyPI (Simplest)

```bash
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install cisco-ai-skill-scanner
```

Start scanner API:

```bash
skill-scanner-api
```

Runs at:

```
http://localhost:8000
```

Test:

```bash
curl http://localhost:8000/health
```

---

# 🧠 Option B — Build Scanner from Source

```bash
git clone https://github.com/cisco-ai-defense/skill-scanner.git
cd skill-scanner
uv sync
uv run skill-scanner-api
```

---

# 🖥 Backend Setup (Fastify)

```bash
cd apps/api
npm install
```

Create `.env`:

```env
PORT=3001
SKILL_SCANNER_URL=http://localhost:8000
FETCH_TIMEOUT_MS=20000
FETCH_MAX_BYTES=1000000
FETCH_MAX_REDIRECTS=3
FETCH_UA=skill-audit-demo/1.0.0
```

Start backend:

```bash
npm run dev
```

Runs at:

```
http://localhost:3001
```

---

# 🌐 Frontend Setup (React + Vite)

```bash
cd apps/web
npm install
npm run dev
```

Runs at:

```
http://localhost:5173
```

---

# 🔐 Security Model

The backend enforces:

## HTTPS Only

```ts
if (u.protocol !== "https:")
  throw new Error("Only https:// URLs allowed")
```

## Public IP Enforcement

Blocks:

* 127.0.0.1
* 10.x.x.x
* 192.168.x.x
* 172.16–31.x.x
* 169.254.x.x
* ::1
* Metadata endpoints

## Redirect Pinning

Every redirect re-validated:

```ts
await assertSafeUrl(next)
```

## Size Limits

* Max file size: 1MB (configurable)
* Max scanner upload: 50MB (scanner guardrail)

## Timeout Protection

```env
FETCH_TIMEOUT_MS=20000
```

Prevents resource exhaustion.

---

# 📦 API Endpoints

## POST `/api/skills/preview`

Input:

```json
{
  "url": "https://example.com/skill.md"
}
```

Output:

```json
{
  "name": "moltbook",
  "version": "1.12.0",
  "description": "...",
  "files": [...]
}
```

---

## POST `/api/skills/scan-url`

Input:

```json
{
  "url": "https://example.com/skill.md"
}
```

Output:

```json
{
  "summary": {
    "isSafe": true,
    "severity": "INFO",
    "findingsCount": 1,
    "duration": 1.04
  },
  "findings": [...]
}
```

---

# 🧪 Example Successful Scan

```json
{
  "is_safe": true,
  "max_severity": "INFO",
  "findings_count": 1,
  "findings": [
    {
      "rule_id": "MANIFEST_MISSING_LICENSE",
      "severity": "INFO",
      "title": "Skill does not specify a license",
      "remediation": "Add 'license' field to SKILL.md"
    }
  ]
}
```

---

# 🛠 Configuration

Environment variables:

| Variable              | Description          |
| --------------------- | -------------------- |
| `SKILL_SCANNER_URL`   | Scanner API base URL |
| `FETCH_TIMEOUT_MS`    | HTTP timeout (ms)    |
| `FETCH_MAX_BYTES`     | Max fetch size       |
| `FETCH_MAX_REDIRECTS` | Max redirect hops    |
| `FETCH_UA`            | Custom user agent    |

---

# 🧠 Analyzer Options (Scanner Side)

Available analyzers:

* static_analyzer
* bytecode_analyzer
* pipeline_analyzer
* behavioral_analyzer
* llm_analyzer
* virustotal_analyzer
* aidefense_analyzer
* trigger_analyzer
* meta_analyzer

LLM support:

```bash
export SKILL_SCANNER_LLM_API_KEY=your_key
export SKILL_SCANNER_LLM_MODEL=anthropic/claude-sonnet-4-20250514
```

---

# ⚠️ Security Warning

The Cisco Skill Scanner API server is **unauthenticated by default**.

Do NOT expose:

```
localhost:8000
```

to public internet without:

* Reverse proxy
* Authentication
* Rate limiting

---

# 🧩 Production Hardening Ideas

* Add per-IP rate limiting in Fastify
* Add Redis-based request throttling
* Add auth layer (JWT / API keys)
* Add scan queue (BullMQ)
* Enable strict policy mode
* Enable LLM consensus mode

---

# 🏁 Hackathon Demo Flow

1. User pastes skill URL
2. Preview metadata
3. Click Scan
4. See findings
5. Show severity color coding
6. Show remediation suggestions

---

# 📜 License

Apache 2.0 (Cisco Skill Scanner)
Demo application: MIT

---

# 👨‍💻 Built For

AI Agent security, Skill auditing, and hackathon rapid prototyping.

---
 

 