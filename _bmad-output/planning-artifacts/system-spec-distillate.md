---
type: bmad-distillate
sources:
  - "bmad-openclaw-system-spec.docx"
downstream_consumer: "Product brief and PRD creation"
created: "2026-03-21"
token_estimate: 2800
parts: 1
---

## Core Concept
- Unified system merging BMAD Method (35.4K stars, MIT, V6) + OpenClaw (60K+ stars, MIT) into autonomous spec-driven software factory
- Input: folder of Markdown business specs (vision, legal, financial, compliance); Output: fully developed, tested, deployable software project with all intermediate artifacts auto-generated
- Real-time admin dashboard showing active agents, reasoning, inter-agent comms, doc state
- Two modes: Supervised (human approval gates) + YOLO (fully autonomous, no human intervention)
- Key innovation: persistent structured /specs/ folder replaces lossy verbal explanation to Analyst; dedicated Source of Truth agent continuously feeds BMAD with faithful spec interpretations
- Live specs: humans add/modify files anytime during execution; system detects changes, propagates impact, generates/obsoletes stories automatically

## Three-Layer Architecture

### Layer 1: Source of Truth Agent
- Always-on OpenClaw instance with heartbeat (60s recommended), watching /specs/
- Role: specification interpreter, not creative/discovery — closer to legal counsel than Analyst
- Upstream: human maintains /specs/; downstream: structured instructions to BMad Master
- Two competencies: (1) comprehension with exact file/section citations; (2) change detection + impact propagation
- YOLO mode: best-effort decisions from context when specs silent, logged to yolo-decisions.json with confidence level
- Spec indexing via .system/spec-index.json (SHA-256 hashes, heading-level search); full-text injection for <50 files, heading-based retrieval for larger corpora

### Layer 2: BMAD Planning & Orchestration
- OpenClaw sessions running BMAD personas (BMad Master, Analyst, PM, Architect, SM)
- Receives translated instructions from Source of Truth agent; does NOT read /specs/ directly
- Generates BMAD artifacts (PRD, architecture, stories, epics) in /docs/
- Standard BMAD methodology unchanged; delta stories/epics on mid-flight spec changes

### Layer 3: Execution Workers
- Task-scoped OpenClaw Docker containers managed by Lobster pipelines
- Stateless per-story: container spins up, implements, commits, terminates; fresh context per worker
- BMAD personas (Dev, QA, DevOps) injected via SOUL.md
- Ambiguity routes to Source of Truth agent, never directly to human

## Data Flow
- Authority (top-down): Human → /specs/ → Source of Truth → BMad Master → BMAD agents → /docs/ → Lobster → Workers → Code/Tests
- Query (bottom-up): Worker → Source of Truth → search /specs/ → cited answer; or → Human (supervised only)
- Change propagation: spec edit → Source of Truth detects → impact analysis → BMad Master re-plans → Lobster adjusts → affected workers notified
- Status: Workers → Lobster step events → bmm-workflow-status.yaml → Admin dashboard via WebSocket

## Integration Layer (~1,500-2,000 LOC total)
- **BMAD-to-Lobster Translator** (Node.js, 300-500 LOC): converts story Markdown+frontmatter → .lobster pipeline YAML; deterministic, no LLM
- **Persona Mapper** (Node.js, 200-300 LOC): converts .agent.yaml → SOUL.md + AGENTS.md for OpenClaw
- **Status Sync Hook** (100-200 LOC): Lobster post-step hook → updates bmm-workflow-status.yaml → WebSocket event
- **Container Config Generator**: part of translator; generates openclaw.json per ready-for-dev story with persona, workspace, sandbox, model selection (Opus=architecture, Sonnet=routine dev, Haiku=validation)
- **Spec Change Diff Protocol**: JSON schema for Source of Truth → BMad Master comms via Lobster

## Admin Dashboard (~2,000 LOC)
- Single-page React app via Gateway WebSocket
- **Left panel**: /specs/ (editable inline Markdown, drag-drop upload) + /docs/ (read-only BMAD artifacts with status)
- **Center panel**: Live node-graph (React Flow) — Source of Truth at top, BMad Master below, workers appear/disappear per container lifecycle; animated Lobster flow lines
- **Right panel**: Detail drawer — worker logs/diffs, flow exchanges, Source of Truth watch log + Q&A history, BMad Master workflow state
- Secondary views: Timeline (audit trail), Story Board (Kanban), Cost/Resources (token/model breakdown), YOLO Review Queue
- Controls: mode toggle, approval gates, escalation queue, pause/resume (per-container + global), inline spec editor

## Operating Modes
- **Supervised** (default): Lobster gates active; Source of Truth escalates unknowns; spec changes require human review before re-plan
- **YOLO**: all gates auto-approve; best-effort decisions logged; spec changes processed immediately; post-execution review queue
- Mode switchable anytime via dashboard; immediate effect on next pipeline step

## Runtime Lifecycle
1. Startup: human places specs → OpenClaw Gateway starts → Source of Truth indexes → sends digest to BMad Master → Phase 1-4 begin
2. Steady-state: Lobster drives Dev→Review→QA→Validate→Done; heartbeat polls /specs/ every 60s; status updates via WebSocket
3. Spec change: detect within 60s → impact report → re-plan → regenerate pipelines → notify/restart affected workers
4. Completion: all stories Done/Obsolete → BMad Master verifies vs PRD → Source of Truth verifies coverage → final report (coverage map, YOLO log, cost, timeline)

## Build Components (total ~3,500 LOC)
- Source of Truth agent definition + sidecar (heartbeat, indexing, impact protocol)
- BMAD-to-Lobster translator (story → pipeline)
- Persona mapper (BMAD agent → OpenClaw SOUL.md)
- Status sync hook
- Container config generator
- Admin dashboard (React, React Flow, CodeMirror, WebSocket, Tailwind)

## Folder Structure
- /specs/ — human-maintained upstream source of truth
- /docs/ — system-generated BMAD outputs (PRD, architecture, stories/)
- /src/, /tests/ — worker-generated code/tests
- /.bmad/ — BMAD config
- /.openclaw/ (openclaw.json, workspace/AGENTS.md+SOUL.md+HEARTBEAT.md, pipelines/*.lobster)
- /.system/ (spec-index.json, change-log.json, yolo-decisions.json, escalations.json)

## Design Principles
- No new framework invented; BMAD + OpenClaw glue only
- Deterministic orchestration: LLMs for creative work, Lobster YAML for sequencing; LLMs never used as routers
- Documentation as source of truth; code is downstream derivative
- Minimal custom code: ~3,500 LOC total

## Dependencies
- BMAD Method V6 (MIT, github.com/bmad-code-org/BMAD-METHOD)
- OpenClaw (MIT, github.com/openclaw/openclaw) — Gateway WebSocket, Docker sandbox, Lobster engine, skills platform, heartbeat, multi-agent routing
- Community precedents: openclaw-agents (9-agent setup), BMAD-PAI (persona composability), ggondim (Lobster loop + dev pipeline pattern), BMAD OpenCode Engine (Go workflow engine)

## Risks
- Change propagation complexity during live spec edits with running workers
- Context window limits for Source of Truth agent with large spec corpora
- Lobster pipeline complexity scaling with story count + dependencies
- Docker container overhead for per-story isolation
- Model cost management across three tiers (Opus/Sonnet/Haiku)
