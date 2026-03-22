---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
workflowType: 'architecture'
lastStep: 8
status: 'complete'
completedAt: '2026-03-21'
inputDocuments:
  - "prd.md"
  - "system-spec-distillate.md"
project_name: 'AutoKDA'
date: '2026-03-21'
---

# Architecture Decision Document — AutoKDA

## System Overview

AutoKDA is an always-running autonomous software development system that merges the BMAD Method V6 with OpenClaw into a spec-driven software factory. Humans maintain `/specs/` in Markdown. The system continuously builds, tests, asserts, monitors, and adapts the resulting software. There is no completion state.

The runtime model has three layers: (1) three permanent OpenClaw instances (Source of Truth, BMad Master, QA Guardian) connected via a shared blackboard, (2) ephemeral OpenClaw containers for every other BMAD persona, and (3) an admin dashboard for observation and control. A thin integration layer (~3,500 LOC) bridges BMAD artifacts to OpenClaw/Lobster execution.

```
┌─────────────────────────────────────────────────────────────────┐
│                     ADMIN DASHBOARD (React)                     │
│  Document Explorer │ Live System Map │ Detail Drawer            │
│  Blackboard Feed │ Confidence Map │ Concerns Board │ Alerts     │
└──────────────────────────────┬──────────────────────────────────┘
                               │ WebSocket (ws://127.0.0.1:18789)
┌──────────────────────────────┴──────────────────────────────────┐
│                    OPENCLAW GATEWAY                              │
│         agentToAgent  │  sessions_send  │  Lobster Engine       │
├─────────────────────────────────────────────────────────────────┤
│  LAYER 1: PERMANENT AGENTS (always-on, event-driven loops)      │
│  ┌───────────────┐  ┌──────────────┐  ┌──────────────────┐     │
│  │ Source of Truth│◄─┤  BLACKBOARD  ├─►│   QA Guardian    │     │
│  │  (spec counsel)│  │              │  │ (reality inspect)│     │
│  └───────┬───────┘  │ Confidence   │  └──────────────────┘     │
│          │          │ Map          │                             │
│  ┌───────┴───────┐  │ Open Concerns│                            │
│  │  BMad Master  │◄─┤ Resolved     │                            │
│  │ (orchestrator)│  │ Archive      │                            │
│  └───────────────┘  └──────────────┘                            │
├─────────────────────────────────────────────────────────────────┤
│  LAYER 2: EPHEMERAL CONTAINERS (spin up → work → prove → free)  │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────┐   │
│  │Analyst │ │  PM    │ │  Dev   │ │  Dev   │ │ QA Verifier│   │
│  │story/1 │ │story/2 │ │epic/1  │ │epic/2  │ │ story/2.1  │   │
│  └────────┘ └────────┘ └────────┘ └────────┘ └────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│  INTEGRATION LAYER (~3,500 LOC Node.js)                         │
│  BMAD-to-Lobster │ Persona Mapper │ Status Sync │ Config Gen   │
└─────────────────────────────────────────────────────────────────┘
                               │
            ┌──────────────────┼──────────────────┐
            ▼                  ▼                  ▼
     /specs/ (human)    /docs/ (BMAD)      /src/ + /tests/
                                           (worker-generated)
```

## Component Architecture

### C1: Source of Truth Agent

**Runtime:** Permanent OpenClaw instance. Model tier: Opus.
**Owns:** `/specs/` (read + write). Reads `/docs/` (read-only). No code access. No running-software access.

Responsibilities:
- Watch `/specs/` via heartbeat (configurable, default 60s). Index files with SHA-256 hashes in `.system/spec-index.json`. [FR5, FR6]
- Detect additions, modifications, deletions. Generate structured impact reports (affected stories, architecture sections, recommended actions). [FR7]
- Answer any agent query with exact file/section/paragraph citations. [FR8]
- YOLO mode: best-effort decisions when specs are silent, logged to `.system/yolo-decisions.json` with confidence level. [FR9]
- Proactive analysis: detect ambiguities, contradictions, gaps, cross-file inconsistencies, spec-to-implementation coverage gaps. [FR10, FR11, FR11a, FR11b]
- Contradiction guard: before applying user responses to `/specs/`, cross-reference against all existing spec content. If contradiction found, flag back to user before updating. Never silently overwrite. [FR11d, FR11e, FR11f]
- Direct-edit contradiction detection: when user edits `/specs/` and new content contradicts another file, raise HIGH priority concern on blackboard. [FR11g]
- All contradiction resolutions logged in Resolved Archive. [FR11h]

**Event-driven loop:** heartbeat tick → check `/specs/` → read blackboard for concerns needing citations → proactive spec analysis → post findings → sleep. [FR28]

### C2: BMad Master

**Runtime:** Permanent OpenClaw instance. Model tier: Opus for planning, Sonnet for routine orchestration.
**Reads:** `/specs/` via Source of Truth queries. `/docs/` directly. **Writes:** `/docs/` exclusively. Merge control over git. No direct running-software access.

Responsibilities:
- Orchestrate all 4 BMAD phases (Analysis → Planning → Solutioning → Implementation) by spinning up ephemeral persona containers. [FR12, FR13]
- Manage parallel epic execution — launch multiple Dev/QA containers when epics have no dependencies. [FR14]
- Generate delta stories and obsolete existing stories on spec changes. [FR15]
- Own git strategy: branch assignment per story/epic, merge order per dependency graph, conflict resolution. [FR16, FR66, FR67]
- Track workflow via `bmm-workflow-status.yaml`. [FR17]
- Validate proof from ephemeral containers. Approve (→ PR created) or reject (→ new Dev container). [FR45]
- Track project health: velocity, retry rates, container failures, stale branches. [FR17a]
- Resource allocation: model tier usage, concurrent container count, budget tracking. [FR17b]
- Prioritize execution queue: story dependencies, injected story urgency, deliberation decisions. [FR17d]
- Injected stories (from alert responses) enter same queue, tagged "injected" with link to originating alert. [FR28e, FR28f]

**Event-driven loop:** check execution queue → check proof inbox → read blackboard for consensus actions → post feasibility analysis → project health → sleep. [FR28a]

### C3: QA Guardian

**Runtime:** Permanent OpenClaw instance. Model tier: Sonnet for routine testing, Opus for complex analysis.
**Reads:** Everything (specs via Source of Truth, docs, code via git log, running software). **Writes:** Nothing except blackboard posts.

Responsibilities:
- Continuously validate entire running system (dev + prod) against full source of truth intent — holistic, not story-by-story. [FR18, FR52]
- Full OpenClaw capabilities: browser automation (Chromium CDP), shell, DB queries, API calls, screenshots. [FR19, FR55]
- Detect integration gaps, cross-feature inconsistencies, emergent behavior. [FR20]
- Request spec citations from Source of Truth via blackboard. [FR21]
- Set and update confidence scores on blackboard based on evidence. [FR25a]
- Prioritize: lowest confidence first, untested second, decay-based re-verification. [FR25d, FR22a]
- Instruct ephemeral QA Verifiers with focus areas, edge cases, retest priorities. [FR22b]
- Monitor test coverage gaps, track regressions, maintain living test knowledge. [FR22c, FR22d, FR22e]
- Deep exploration testing when idle: edge cases, stress tests, feature combinations, unexplored paths. [FR22f]
- Never modifies code or `/specs/`. [FR22g]

**Event-driven loop:** check new merges → read blackboard for concerns needing evidence → test lowest confidence areas → deep exploration → post results → sleep. [FR28b]

### C4: Shared Blackboard

**Storage:** Persistent JSON files in `.system/blackboard/` directory. Accessed via OpenClaw `agentToAgent` protocol. All three permanent agents read and write asynchronously — no turn-taking.

Three structures:

**Confidence Map** (`.system/blackboard/confidence-map.json`):
```json
{
  "sections": [
    {
      "spec_file": "specs/business-model.md",
      "section": "§4.3 Tax Display",
      "heading_path": ["Business Model", "Checkout", "Tax Display"],
      "confidence": 62,
      "status": "tested",
      "last_tested": "2026-03-21T14:30:00Z",
      "evidence_refs": ["evidence/qag-run-142.json"],
      "linked_stories": ["story-3.2", "story-8.1"],
      "decay_next_retest": "2026-03-21T20:30:00Z"
    }
  ],
  "overall_confidence": 74,
  "untested_count": 3,
  "last_updated": "2026-03-21T14:30:00Z"
}
```
- Per-spec-section score 0-100%. [FR25]
- `NOT TESTED` for untested sections. [FR25c]
- Drives QA Guardian priority. [FR25d]
- Dashboard renders as real-time heatmap. [FR25e, FR92a-FR92e]

**Open Concerns** (`.system/blackboard/concerns.json`):
```json
{
  "concerns": [
    {
      "id": "C-12",
      "priority": "HIGH",
      "status": "investigating",
      "title": "Checkout tax breakdown missing for multi-jurisdiction",
      "created": "2026-03-21T10:00:00Z",
      "positions": [
        {
          "agent": "qa-guardian",
          "posted": "2026-03-21T10:00:00Z",
          "position": "Payment checkout missing tax breakdown...",
          "evidence": ["screenshots/checkout-multi-state.png"]
        },
        {
          "agent": "source-of-truth",
          "posted": "2026-03-21T10:02:00Z",
          "position": "specs/business-model.md §4.3 states...",
          "evidence": ["citations/bm-4.3.json"]
        }
      ],
      "lifecycle_log": [
        {"from": "open", "to": "investigating", "at": "2026-03-21T10:01:00Z"}
      ]
    }
  ]
}
```
- Lifecycle: `open` → `investigating` → `consensus` → `resolved` OR → `deadlock` → `escalated` → `resolved`. [FR26a]
- Concerns only move forward, never regress. [FR26b]
- Consensus triggers automatic action (story creation, spec update). [FR26d]
- Deadlock triggers user solicitation via alert panel with full evidence from all three agents. [FR26e]

**Resolved Archive** (`.system/blackboard/resolved-archive.json`):
- Every resolved concern with decision, contributions per agent, evidence, timestamps, linked actions. [FR27]
- Searchable via dashboard. [FR27a]

**Concurrency model:** Each agent holds a short-lived file lock during writes. Reads are lock-free (eventual consistency acceptable — agents re-read on next loop iteration). Blackboard state changes emit WebSocket events to dashboard. [FR28c, NFR27, NFR27b]

### C5: Ephemeral Persona Containers

**Runtime:** Docker containers managed by Lobster pipelines. One container per persona assignment.
**Personas:** Analyst, PM, Architect, SM, Dev, QA, DevOps, Tech Writer, UX Designer, QA Verifier.

Container lifecycle:
1. BMad Master determines work and persona. [FR29]
2. Container spins up with: SOUL.md (persona), story file, architecture context, git access to assigned branch.
3. Container executes: reads files, writes code, runs commands, commits to branch, communicates via `agentToAgent`. [FR30]
4. Full reasoning chain persisted: prompts, thinking, tool calls, file ops, git diffs. [FR31, FR114]
5. Submits proof of completion to BMad Master. [FR32]
6. Only BMad Master can free/terminate. [FR33]
7. Multiple instances of same persona can run in parallel. [FR34]
8. Ambiguity routes to Source of Truth or solicitation queue. [FR35]

### C6: QA Verifier (Specialized Ephemeral)

**Runtime:** Ephemeral Docker container with full OpenClaw capabilities. Model tier: Sonnet.
**Access:** Spec citations from Source of Truth, proof artifacts, running dev environment (browser, shell, DB, API).

Responsibilities:
- Physically test every use case cited in spec against running software. [FR38]
- Navigate UI like a human: click, fill forms, verify visual outputs, multi-step workflows. [FR39]
- Check database state. [FR40] Hit API endpoints. [FR41] Capture screenshots. [FR42]
- Submit structured evidence report: pass/fail per use case with proof artifacts. [FR43]
- Smart execution: if test path blocked, skip, flag, test next, come back later. [FR44]
- Configurable timeout (default 5 min). Force-terminate if hung. [FR46]

### C7: Verification Gate Protocol

Sequence:
```
Dev Container completes work
        │
        ▼
Submits proof to BMad Master (git diff, test output, screenshots)
        │
        ▼
BMad Master requests spec citations from Source of Truth
        │
        ▼
BMad Master spins up QA Verifier container
  (spec citations + proof artifacts + dev env access)
        │
        ▼
QA Verifier physically tests every use case
  (browser + DB + API + screenshots)
        │
        ├─── All pass → BMad Master approves → container freed → PR created
        │
        └─── Any fail → BMad Master rejects → new Dev container on same branch
```

Anti-blocking guarantees: [FR46, FR47, FR48, NFR25]
- Verification timeout: configurable (default 5 min). QA Verifier force-terminated if exceeded; replacement spun.
- Validation timeout: best-effort accept with flag (YOLO) or solicitation (Supervised) if ambiguous.
- No single container or verification failure blocks the pipeline. BMad Master always has a path forward: retry, replace, flag, solicit.

### C8: Integration Layer

Four deterministic Node.js modules. No LLM calls. Total ~3,500 LOC combined with dashboard.

**BMAD-to-Lobster Translator** (~300-500 LOC):
- Input: BMAD story Markdown with frontmatter (dependencies, persona, acceptance criteria).
- Output: `.lobster` pipeline YAML with steps: container-spin-up → execute → proof-submit → qa-verify → approve/reject → pr-create.
- Parses dependencies for step sequencing. [FR49, FR50]
- Regenerates on story create/modify/obsolete. [FR51]

**Persona Mapper** (~200-300 LOC):
- Input: `.agent.yaml` BMAD persona definitions.
- Output: `SOUL.md` + `AGENTS.md` for OpenClaw container workspace.
- Maps BMAD persona attributes (name, role, capabilities, constraints) to OpenClaw persona format.

**Status Sync Hook** (~100-200 LOC):
- Lobster post-step hook.
- Updates `bmm-workflow-status.yaml` with step completion, timestamps, container state.
- Emits WebSocket event to dashboard. [FR17, NFR4]

**Container Config Generator** (part of translator):
- Generates `openclaw.json` per story with: persona, workspace paths, sandbox config, model tier selection.
- Model tier assignment: Opus for architecture/comprehension containers, Sonnet for Dev/QA/routine, Haiku for validation/status. [FR102]

### C9: Admin Dashboard

**Runtime:** Single-page React application. Connects to Gateway WebSocket.
**Stack:** React 18+, React Flow (node graph), CodeMirror 6 (spec editing), Tailwind CSS 3+, native WebSocket client.

```
┌─────────────────────────────────────────────────────────────────────┐
│ [Mode: Supervised ▼]  [Pause All]  [Stop]  [Resume]    Config ⚙    │
├──────────────┬──────────────────────────┬───────────────────────────┤
│ LEFT PANEL   │ CENTER PANEL             │ RIGHT PANEL               │
│              │                          │                           │
│ /specs/      │ Live System Map          │ Detail Drawer             │
│  tree view   │ (React Flow)            │                           │
│  inline edit │                          │ [Worker selected]:        │
│  drag-drop   │  ┌─SoT─┐  ┌─QAG─┐     │  live reasoning stream    │
│  timestamps  │  └──┬───┘  └──┬──┘     │  prompts, tool calls      │
│              │     │BLACKBOARD│        │  git diffs, files          │
│ /docs/       │  ┌──┴────────┴──┐      │                           │
│  read-only   │  │  BMad Master │      │ [QA Verifier selected]:   │
│  status tags │  └──┬────────┬──┘      │  use case progress        │
│              │  ┌──┴──┐  ┌─┴───┐     │  screenshots, evidence    │
│              │  │Dev/1│  │Dev/2│      │                           │
│              │  │epic/1│  │epic/2│     │ [Flow line selected]:     │
│              │  └─────┘  └─────┘     │  full exchange, citations  │
├──────────────┴──────────────────────────┴───────────────────────────┤
│ BLACKBOARD FEED │ CONFIDENCE MAP │ CONCERNS BOARD │ ALERT PANEL    │
│ real-time stream│ spec heatmap   │ lifecycle view  │ deadlock alerts│
│ agent-tagged    │ 0-100% scores  │ expandable      │ full context   │
├─────────────────────────────────────────────────────────────────────┤
│ SOLICITATION BAR                                                    │
│ [Q1: "Dev env runtime?" — SoT — 2m ago]  [Q2: "Page size?" — ...]  │
└─────────────────────────────────────────────────────────────────────┘
```

**Left Panel — Document Explorer:** [FR74, FR75, FR76]
- `/specs/` browser: file tree, last-modified timestamps, change indicators, inline Markdown editing (CodeMirror), live preview, drag-drop upload.
- `/docs/` viewer: read-only BMAD artifacts, authoring agent, timestamp, story status (drafted → in-dev → verifying → validated → done → obsolete). Injected stories tagged.

**Center Panel — Live System Map:** [FR77-FR82]
- React Flow node graph. Three permanent nodes persistent at top with blackboard connection (pulses on activity).
- Ephemeral nodes appear/disappear per container lifecycle. Positioned by story dependency.
- Animated directional flow lines labeled with current actions.
- Node cards: persona, status (idle/thinking/executing/verifying/blocked), story, branch, token consumption, elapsed time.
- Click node → Detail Drawer. Click flow line → full exchange.

**Right Panel — Detail Drawer:** [FR83-FR88]
- Worker: live reasoning stream (prompts, thinking, tool calls, file ops, git diffs).
- QA Verifier: live use-case progress, screenshots, DB queries, pass/fail per case.
- QA Guardian: holistic validation state, current testing target, evidence, drift detections.
- Source of Truth: Watch Log (spec changes, impact analyses) + Q&A History (queries, citations, escalations).
- BMad Master: workflow phase, dependency graph, parallelization plan, branch status, merge queue.

**Blackboard Feed:** [FR89-FR92] Persistent real-time stream. Agent-tagged, timestamped. Concern updates, confidence changes, evidence submissions, lifecycle transitions. Full scroll-back history. Color-coded by lifecycle status.

**Confidence Map View:** [FR92a-FR92e] Heatmap of every spec section with score. Green >80%, yellow 50-80%, red <50%, grey NOT TESTED. Click → last test date, evidence, citations, linked stories. Overall weighted score.

**Concerns Board:** [FR92f-FR92i] Open/investigating concerns with priority, status, agent positions. Expandable full history. Deadlocked concerns flagged "Needs Your Input." Resolved archive viewable.

**Alert Panel:** [FR93-FR96] Activates on deadlock. Shows Source of Truth citations + QA Guardian evidence + BMad Master analysis. User responds → propagates to blackboard.

**Solicitation Bar:** [FR97-FR99] Persistent bar. Pending questions with asking agent, context, priority, timestamp. Answer, dismiss, or defer.

**Config Tab:** [FR100-FR103] GitHub remote + auth. Dev/prod env details. Model tier preferences + budget caps. System parameters (heartbeat interval, max containers, verification timeout, etc.).

**Secondary Views:** [FR104-FR108]
- Timeline: chronological events, filterable by agent/story/type.
- Story Board: Kanban (Backlog → In Dev → Verifying → In Review → Validated → Done → Obsolete).
- Cost/Resources: token consumption per agent per model, container uptime, API cost, budget.
- YOLO Review Queue: all best-effort decisions with context. Accept or override.
- Verification Evidence View: QA Verifier runs with screenshots, browser logs, DB results, linked stories.

**Controls:** [FR109-FR113]
- Mode toggle: YOLO/Supervised, immediate effect.
- Approval gates: banner when pipeline awaits approval, approve/reject/inspect.
- Pause/resume: per-container and global.
- Stop with state persistence: saves all container states, pipeline positions, solicitations, blackboard state, verification progress.
- Resume from stop: rebuild from persisted state, containers resume checkpoints, pipelines resume last step, blackboard restored, agent loops resume, verification resumes last use case.

## Data Flow

### Authority Flow (top-down)

```
Human
  │ maintains
  ▼
/specs/ (Markdown files)
  │ heartbeat detects changes (60s)
  ▼
Source of Truth Agent
  │ indexes, interprets, generates impact report
  │ answers queries with citations
  ▼
BMad Master
  │ receives instructions, orchestrates phases
  │ creates/modifies/obsoletes stories in /docs/
  ▼
Ephemeral BMAD Persona Containers
  │ execute BMAD roles (Analyst → PM → Architect → SM)
  │ produce artifacts in /docs/
  ▼
Lobster Pipelines
  │ drive execution steps
  ▼
Dev Containers
  │ implement code in /src/, commit to story branches
  ▼
QA Verifier Containers
  │ physically test running software, submit evidence
  ▼
BMad Master → PR → merge to main → GitHub Actions → prod deploy
```

### Query Flow (bottom-up)

```
Any Agent ──query──► Source of Truth ──search──► /specs/ ──cited answer──► requester
                                      │
                            (if spec silent + YOLO)
                                      ▼
                              best-effort decision
                              logged to yolo-decisions.json
```

### Alert-to-Execution Flow

```
Blackboard deadlock
  │
  ▼
Alert Panel (full context: SoT citations + QAG evidence + BMM analysis)
  │ user submits response
  ▼
Source of Truth Agent
  ├─ Cross-reference response vs ALL existing spec content
  ├─ Contradiction? → New solicitation (old vs new, which wins?) → wait for resolution
  └─ No contradiction? → Update /specs/ → re-index → impact report
       │
       ▼
  BMad Master
    ├─ Create new stories (tagged "injected", linked to alert)
    ├─ Assign branches
    ├─ Trigger Lobster pipeline regeneration
    └─ Stories enter same execution queue (no special queue)
         │
         ▼
  Dev → Proof → QA Verify → Approve → PR → merge → deploy
         │
         ▼
  QA Guardian re-tests affected area against prod
```

### Status Flow

```
Lobster step event → Status Sync Hook → bmm-workflow-status.yaml → WebSocket → Dashboard
                                                                               │
Blackboard change → WebSocket event ───────────────────────────────────────────┘
```

### Change Propagation Flow

```
User edits /specs/file.md
  │ detected within 60s (heartbeat)
  ▼
Source of Truth: diff old hash vs new hash
  │ check for cross-file contradictions → if found, HIGH priority concern
  ▼
Impact report: { affected_stories, new_requirements, recommended_actions }
  │
  ▼
BMad Master: re-plan
  ├─ Create new stories / modify existing / obsolete outdated
  ├─ Regenerate Lobster pipelines
  └─ Notify/restart affected containers (if working on impacted stories)
```

## API Design

### Inter-Agent Communication

All communication uses OpenClaw's native protocols. No custom communication layer. [NFR28, NFR33]

**`agentToAgent` (OpenClaw native):**
- Blackboard reads/writes between three permanent agents.
- Direct queries from any agent to Source of Truth.
- Proof submission from ephemeral containers to BMad Master.
- Instructions from BMad Master to ephemeral containers.

**`sessions_send` (OpenClaw native):**
- Status updates from ephemeral containers.
- Real-time streaming to dashboard.

**Gateway WebSocket (`ws://127.0.0.1:18789`):**
- Dashboard ↔ Gateway bidirectional communication.
- Dashboard reads: node states, blackboard feed, reasoning streams, status updates.
- Dashboard writes: user solicitation responses, mode toggles, pause/resume commands, config changes, spec edits.

### WebSocket Message Schema

Dashboard-bound messages:

```typescript
// Blackboard update
{ type: "blackboard.confidence", data: { section_id, score, evidence_ref } }
{ type: "blackboard.concern", data: { concern_id, status, agent, position } }
{ type: "blackboard.resolved", data: { concern_id, decision, linked_actions } }

// Container lifecycle
{ type: "container.started", data: { id, persona, story, branch } }
{ type: "container.status", data: { id, status, current_action } }
{ type: "container.reasoning", data: { id, stream_chunk } }
{ type: "container.terminated", data: { id, outcome } }

// Status sync
{ type: "pipeline.step", data: { pipeline_id, step, status, timestamp } }

// Solicitation
{ type: "solicitation.new", data: { id, agent, question, priority, context } }
{ type: "solicitation.resolved", data: { id, answer, propagated_to } }

// Alerts
{ type: "alert.deadlock", data: { concern_id, positions: [...], evidence: [...] } }
```

User-bound messages (dashboard → gateway):

```typescript
{ type: "user.solicitation_response", data: { id, answer } }
{ type: "user.alert_response", data: { concern_id, decision } }
{ type: "user.mode_toggle", data: { mode: "supervised" | "yolo" } }
{ type: "user.pause", data: { target: "all" | container_id } }
{ type: "user.resume", data: { target: "all" | container_id } }
{ type: "user.stop", data: {} }
{ type: "user.spec_edit", data: { file, content } }
{ type: "user.config_update", data: { key, value } }
```

### Lobster Pipeline Interface

Story-to-pipeline YAML structure:

```yaml
# Generated by BMAD-to-Lobster Translator
name: story-2.1-implement-checkout
triggers:
  - story_ready: story-2.1
depends_on:
  - story-1.3  # dependency from BMAD story frontmatter

steps:
  - name: dev-execute
    container:
      config: .openclaw/configs/story-2.1.json
      persona: dev
      branch: story/2.1
      model: sonnet
    timeout: 30m

  - name: proof-submit
    action: collect-proof
    artifacts: [git-diff, test-output, screenshots]

  - name: qa-verify
    container:
      config: .openclaw/configs/story-2.1-verify.json
      persona: qa-verifier
      branch: story/2.1
      model: sonnet
      env_access: dev
    timeout: 5m

  - name: gate-decision
    action: bmad-master-validate
    on_pass: create-pr
    on_fail: retry-dev
    on_timeout:
      yolo: accept-with-flag
      supervised: solicit-user

  - name: create-pr
    action: gh-pr-create
    base: main
    head: story/2.1
```

## Data Model

### File System as Primary Data Store

No external database. All state is files on disk. This aligns with OpenClaw's container model and enables git-based state tracking.

```
project-root/
├── specs/                          # Human-maintained upstream source of truth
│   ├── product-vision.md
│   ├── business-model.md
│   ├── compliance-requirements.md
│   └── technical-constraints.md
│
├── docs/                           # System-generated BMAD outputs
│   ├── prd.md
│   ├── architecture.md
│   ├── stories/
│   │   ├── story-1.1.md           # frontmatter: status, branch, persona, deps
│   │   ├── story-2.1.md
│   │   └── story-8.1.md           # tagged: injected, alert: C-12
│   └── epics/
│       ├── epic-1.md
│       └── epic-2.md
│
├── src/                            # Worker-generated application code
├── tests/                          # Worker-generated test code
│
├── .bmad/                          # BMAD configuration
│   ├── personas/
│   │   ├── analyst.agent.yaml
│   │   ├── pm.agent.yaml
│   │   ├── architect.agent.yaml
│   │   ├── sm.agent.yaml
│   │   ├── dev.agent.yaml
│   │   ├── qa.agent.yaml
│   │   ├── qa-verifier.agent.yaml
│   │   ├── devops.agent.yaml
│   │   └── tech-writer.agent.yaml
│   └── config.yaml
│
├── .openclaw/                      # OpenClaw runtime configuration
│   ├── openclaw.json               # Gateway config
│   ├── workspace/
│   │   ├── AGENTS.md
│   │   ├── SOUL.md                 # Active persona (per container)
│   │   └── HEARTBEAT.md
│   ├── configs/                    # Per-story container configs
│   │   ├── story-2.1.json
│   │   └── story-2.1-verify.json
│   └── pipelines/                  # Generated Lobster pipelines
│       ├── story-2.1.lobster
│       └── epic-1.lobster
│
├── .system/                        # System state (not committed to git)
│   ├── spec-index.json             # SHA-256 hashes, heading index
│   ├── change-log.json             # Chronological spec changes
│   ├── yolo-decisions.json         # Best-effort decisions log
│   ├── escalations.json            # Pending/resolved escalations
│   ├── blackboard/
│   │   ├── confidence-map.json
│   │   ├── concerns.json
│   │   └── resolved-archive.json
│   ├── containers/
│   │   ├── active/                 # Running container state
│   │   │   └── {container-id}.json
│   │   └── history/                # Terminated container reasoning
│   │       └── {container-id}.json
│   ├── evidence/                   # QA Verifier proof artifacts
│   │   ├── screenshots/
│   │   ├── db-results/
│   │   └── api-responses/
│   ├── solicitations/
│   │   ├── pending.json
│   │   └── resolved.json
│   └── state/                      # For stop/resume
│       ├── system-snapshot.json    # Full system state at stop
│       ├── pipeline-positions.json
│       └── agent-loop-state.json
│
├── bmm-workflow-status.yaml        # BMAD workflow tracking
├── .gitignore                      # Auto-managed
└── .github/
    └── workflows/
        └── deploy.yml              # GitHub Actions for prod deployment
```

### Key Data Structures

**Story Frontmatter** (in `/docs/stories/*.md`):
```yaml
---
id: story-2.1
epic: epic-1
title: "Implement checkout flow"
status: in-dev          # drafted|in-dev|verifying|in-review|validated|done|obsolete
branch: story/2.1
persona: dev
model_tier: sonnet
dependencies: [story-1.3]
injected: false         # true if created from alert response
injected_from: null     # concern ID or alert ID
spec_sections: ["specs/business-model.md §4.1", "specs/business-model.md §4.3"]
verification_runs: 0
last_verification: null
---
```

**Container State** (in `.system/containers/active/{id}.json`):
```json
{
  "id": "container-abc123",
  "persona": "dev",
  "story": "story-2.1",
  "branch": "story/2.1",
  "model_tier": "sonnet",
  "status": "executing",
  "started_at": "2026-03-21T10:00:00Z",
  "tokens_consumed": 12450,
  "last_checkpoint": {
    "step": "implementing-migration",
    "files_written": ["src/db/migration-003.sql"],
    "last_commit": "abc1234"
  },
  "reasoning_log": "containers/history/container-abc123.json"
}
```

**System Snapshot** (for stop/resume, `.system/state/system-snapshot.json`):
```json
{
  "stopped_at": "2026-03-21T18:00:00Z",
  "active_containers": ["container-abc123", "container-def456"],
  "pipeline_positions": {
    "story-2.1": { "step": "dev-execute", "progress": "checkpoint-3" },
    "story-3.1": { "step": "qa-verify", "use_case": 4, "of": 7 }
  },
  "blackboard_state": {
    "confidence_map_hash": "sha256:...",
    "open_concerns": ["C-12", "C-14"],
    "agent_loop_positions": {
      "source-of-truth": { "last_heartbeat": "...", "pending_queries": [] },
      "bmad-master": { "execution_queue": [...], "proof_inbox": [] },
      "qa-guardian": { "current_test_area": "checkout", "next_targets": [...] }
    }
  },
  "pending_solicitations": ["S-5", "S-8"],
  "assertion_loop_position": { "last_tested_area": "user-management", "cycle": 14 }
}
```

## Security Architecture

### Authentication & Authorization

- Dashboard: basic auth minimum for MVP (username/password). [NFR11]
- Gateway WebSocket: session-authenticated connections. [NFR8]
- Git credentials: stored in host credential manager, injected into containers via OpenClaw config. Not stored in `.system/`. [NFR10]
- API tokens (Anthropic, GitHub): environment variables on host, injected per-container. Not cross-container accessible. [NFR10]

### Container Isolation

- Each ephemeral container runs in Docker with least-privilege. [NFR9]
- Filesystem: mounted project directories only (no host root access).
- Network: configurable — dev environment access for QA containers, restricted for Dev containers.
- `.system/yolo-decisions.json` and `.system/escalations.json` not mounted in worker containers. [NFR12]
- Permanent agent containers have broader read access but still isolated from host.

### Data Boundary Enforcement

| Agent | `/specs/` | `/docs/` | `/src/`, `/tests/` | `.system/` | Running Software |
|---|---|---|---|---|---|
| Source of Truth | R+W | R | None | R+W (blackboard, index) | None |
| BMad Master | Via SoT queries | R+W | Merge only (via git) | R+W (blackboard, status) | None |
| QA Guardian | Via SoT queries | R | R (git log) | R+W (blackboard, evidence) | Full test access |
| Ephemeral Dev | Via SoT queries | R (story files) | R+W (assigned branch) | None | None |
| Ephemeral QA Verifier | Via SoT citations | R (story files) | R | R (evidence write) | Full test access |

Enforcement mechanism: OpenClaw container workspace mount configuration. Each container's `openclaw.json` specifies exactly which directories are mounted and with what permissions. The Container Config Generator produces these configs per the boundary rules.

## Infrastructure & Deployment

### Runtime Requirements

- **Host:** Linux or macOS with Docker installed.
- **OpenClaw Gateway:** Single instance, `ws://127.0.0.1:18789`. [NFR28]
- **Docker:** Required for ephemeral container isolation. Up to 8 concurrent containers. [NFR14]
- **Node.js 20+:** Integration layer runtime.
- **Git + gh CLI:** Required for branch management, PRs, GitHub Actions. [NFR31]
- **Chromium:** Bundled with OpenClaw for browser automation (CDP). [FR19]

### Startup Sequence

```
1. User places specs in /specs/
2. Start OpenClaw Gateway
3. Gateway starts three permanent agents (SoT, BMM, QAG)
4. Source of Truth indexes /specs/, builds spec-index.json
5. Initial wizard activates:
   a. SoT validates /specs/ completeness [FR1]
   b. Check for dev/prod env config [FR2]
   c. If missing → solicitation bar prompts user [FR3]
   d. Config persisted [FR4]
6. SoT sends initial digest to BMad Master
7. BMad Master begins Phase 1: spins up Analyst container
8. BMAD pipeline flows: Analyst → PM → Architect → SM → Dev(s)
9. System enters continuous loop: build → test → assert → monitor → adapt
```

### Stop/Resume Protocol

**Stop:**
1. User clicks "Stop All" in dashboard. [FR112]
2. BMad Master pauses execution queue. No new containers launched.
3. Running containers checkpoint (save current step, files written, last commit).
4. Lobster pipeline positions saved.
5. Full blackboard state serialized (confidence map, open concerns, agent loop positions).
6. Pending solicitations preserved.
7. Verification progress saved (last tested use case).
8. System snapshot written to `.system/state/system-snapshot.json`.
9. All containers terminated gracefully.
10. Permanent agents shut down.

**Resume:** [FR113]
1. User clicks "Resume" in dashboard.
2. Gateway restarts permanent agents.
3. System snapshot loaded from `.system/state/`.
4. Blackboard restored (confidence map, concerns, archive).
5. Agent loops resume from last trigger point.
6. Lobster pipelines resume from last completed step (resume tokens). [NFR20]
7. Containers rebuilt and resume from checkpoints.
8. QA Verifier resumes from last tested use case.
9. Pending solicitations re-displayed.
10. Continuous loop resumes.

### GitHub Actions Integration

```yaml
# .github/workflows/deploy.yml — generated by system
name: Deploy to Production
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      # deployment steps configured via Config Tab (FR101)
      # hosting platform, runtime, domain from env config
```

- PRs created by BMad Master via `gh pr create`. [FR65]
- Merge to main triggers GitHub Actions. [FR68]
- QA Guardian re-tests prod after deployment.

## Technology Decisions

### Decision 1: OpenClaw as Runtime Platform

**Choice:** Use OpenClaw Gateway, Lobster engine, Docker sandbox, multi-agent routing, heartbeat, and skills platform as-is. No Gateway source modifications. [NFR28, NFR29, NFR30]

**Rationale:** OpenClaw (60K+ stars, MIT) provides container orchestration, `agentToAgent` communication, browser automation (Chromium CDP), Lobster pipeline engine, and heartbeat — all required capabilities. Building any of these from scratch would cost 10x+ the integration layer LOC. Community precedents (openclaw-agents, ggondim) validate the multi-agent pattern.

**Trade-off:** Coupling to OpenClaw's API surface. Mitigated by: OpenClaw is MIT-licensed, actively maintained, and the integration layer is thin (~3,500 LOC).

### Decision 2: File System as Primary Data Store

**Choice:** No external database. All state (blackboard, container history, solicitations, evidence) stored as JSON/YAML files on disk.

**Rationale:** (1) Aligns with OpenClaw's container model where filesystem is the shared state surface. (2) Enables git-based state tracking for audit. (3) Eliminates database dependency and administration overhead. (4) `.system/` directory naturally excluded from git via `.gitignore`. (5) Up to 50 spec files and 100 stories (NFR13, NFR15) is well within filesystem performance.

**Trade-off:** No concurrent multi-user access. Acceptable for single-operator system (one user, one project per instance).

### Decision 3: React + React Flow + CodeMirror for Dashboard

**Choice:** React SPA with React Flow for node graph, CodeMirror 6 for spec editing, Tailwind CSS for styling. [FR77, FR74]

**Rationale:** React Flow provides the interactive node-graph visualization natively — drag, zoom, animated edges, dynamic node creation/removal. CodeMirror 6 is the standard for in-browser code/Markdown editing with live preview. Tailwind enables rapid UI development. All three are MIT-licensed, battle-tested, and have strong ecosystems.

### Decision 4: Event-Driven Agent Loops (No Polling)

**Choice:** Each permanent agent sleeps until triggered. Triggers: heartbeat tick (SoT), new blackboard post, new proof submission, new merge, new solicitation response. [FR28c]

**Rationale:** Polling wastes tokens (LLM calls cost money). Event-driven loops mean agents only run when there is something to process. When the system is idle and specs haven't changed, token consumption approaches zero (only heartbeat cycles cost anything, and those are lightweight file-hash checks).

### Decision 5: Mandatory Git Branching

**Choice:** Every story/epic gets its own branch. `main` is production-verified only. PRs gate merge. BMad Master owns merge order. [FR63, FR64, FR66]

**Rationale:** Architecturally mandatory for parallel container execution. Two Dev containers cannot write to the same branch simultaneously without catastrophic conflicts. Git branching provides natural isolation. PRs provide a merge gate that aligns with the verification protocol (only QA Verifier-approved code merges). BMad Master's dependency graph knowledge determines safe merge order.

### Decision 6: Blackboard Over Chat

**Choice:** Structured shared blackboard (Confidence Map + Concerns with lifecycle + Resolved Archive) instead of agent-to-agent chat for deliberation. [FR23-FR27]

**Rationale:** Chat-based multi-agent deliberation suffers from: (1) circular arguments with no termination, (2) loss of structured context, (3) no enforced progress. The blackboard pattern enforces forward-only lifecycle progression on concerns (open → investigating → consensus/deadlock → resolved), provides structured data (confidence scores, evidence links), and has a deterministic escalation path (deadlock → user). Each agent contributes asynchronously without blocking others.

### Decision 7: Separate QA Guardian and QA Verifier

**Choice:** QA Guardian is permanent (holistic system validation). QA Verifier is ephemeral (per-story use-case testing). [FR18, FR38]

**Rationale:** Different concerns: QA Verifier answers "does this story's code match its spec?" — scoped, fast, per-container. QA Guardian answers "does the entire running system match the entire source of truth?" — holistic, continuous, catches regressions and integration gaps that per-story verification misses. QA Guardian also instructs QA Verifiers (focus areas, edge cases, retest priorities).

### Decision 8: Node.js for Integration Layer

**Choice:** Node.js for all four integration modules (translator, persona mapper, status sync, config generator).

**Rationale:** (1) OpenClaw ecosystem is JavaScript/TypeScript native. (2) YAML/JSON/Markdown parsing is first-class in Node.js. (3) WebSocket client libraries are mature. (4) Single runtime for integration + dashboard build tooling. (5) The integration layer is deterministic (no LLM calls) — just file parsing and generation.

### Decision 9: Model Tier Strategy

**Choice:** Opus for architecture and Source of Truth comprehension. Sonnet for routine development, code review, QA. Haiku for simple validation and status checks. [FR102]

**Rationale:** Cost optimization without quality sacrifice. Source of Truth comprehension and architecture decisions require Opus-level reasoning (complex cross-referencing, nuanced interpretation). Dev containers doing implementation work are effective with Sonnet. Status checks and formatting are Haiku-adequate. Configurable per-container via Config Tab.

### Decision 10: No Custom Communication Protocol

**Choice:** Use only OpenClaw's native `agentToAgent` and `sessions_send`. No custom messaging layer. [NFR33]

**Rationale:** OpenClaw's communication primitives are sufficient for all identified patterns (blackboard access, queries, proof submission, status updates, streaming). Building a custom protocol would add complexity, maintenance burden, and coupling that provides no additional capability.

## Consistency Rules for Implementation

### CR1: File Ownership

Source of Truth is the sole writer to `/specs/`. BMad Master is the sole writer to `/docs/`. QA Guardian writes nothing except blackboard posts and evidence. Ephemeral containers write only to their assigned branch's `/src/` and `/tests/`. These boundaries are enforced via container mount configuration and must never be violated.

### CR2: Concern Lifecycle

Concerns only move forward: open → investigating → consensus → resolved, or open → investigating → deadlock → escalated → resolved. No backward transitions. No loops. This is enforced in the blackboard write logic. Any attempt to regress a concern status is rejected.

### CR3: Verification Before Merge

Nothing merges to `main` without QA Verifier approval. The pipeline YAML enforces this: the `create-pr` step depends on `gate-decision` passing. There is no bypass path in the pipeline definition.

### CR4: Anti-Blocking

No single failure blocks the system. Every timeout has a fallback: QA Verifier timeout → force-terminate + replacement. Validation ambiguity → best-effort (YOLO) or solicit (Supervised). Container crash → BMad Master reassigns. Deadlock → user solicited but system moves to other work.

### CR5: Deterministic Orchestration

LLMs are used for creative work (comprehension, coding, testing, analysis). Lobster YAML drives sequencing. The integration layer is deterministic (no LLM calls). LLMs are never used as routers or orchestrators — Lobster pipelines and BMad Master's execution queue handle all sequencing.

### CR6: Event-Driven Triggers

Permanent agents sleep between triggers. No polling loops. No periodic LLM calls for status checks. Triggers are: heartbeat tick (file hash check, cheap), new blackboard post (event), new proof (event), new merge (event), new solicitation response (event).

### CR7: Proof is Mandatory

Every ephemeral container must submit proof before it can be freed. Proof format varies by persona (git diff for Dev, evidence report for QA Verifier, artifact for Analyst/PM/Architect) but submission is mandatory. Containers cannot self-terminate.

### CR8: Git Conventions

Branch naming: `story/{id}` or `epic/{id}`. Commit messages: `[{persona}] {story-id}: {description}`. PR titles: `[{story-id}] {title}`. `.gitignore` must exclude `.system/` directory. These conventions are configurable via Config Tab but defaults are mandatory.

## Requirements Coverage Matrix

| FR Range | Component | Section |
|---|---|---|
| FR1-FR4 | Initial Wizard | C1 (SoT startup), Dashboard Config |
| FR5-FR11h | Source of Truth Agent | C1 |
| FR12-FR17d | BMad Master | C2 |
| FR18-FR22g | QA Guardian | C3 |
| FR23-FR24 | Shared Blackboard | C4 |
| FR25-FR25e | Confidence Map | C4 |
| FR26-FR26f | Structured Concerns | C4 |
| FR27-FR27a | Resolved Archive | C4 |
| FR28-FR28c | Agent Loops | C1, C2, C3 |
| FR28a-FR28h | Alert-to-Execution | Data Flow (Alert-to-Execution) |
| FR29-FR35 | Ephemeral Containers | C5 |
| FR36-FR48 | Verification Gate | C6, C7 |
| FR49-FR51 | Pipeline Translation | C8 (Translator) |
| FR52-FR55 | Continuous Assertion | C3 (QA Guardian) |
| FR56-FR61 | Non-Blocking Solicitation | C9 (Solicitation Bar) |
| FR62-FR70 | Git & GitHub | Mandatory Git Branching, GitHub Actions |
| FR71-FR73 | Operating Modes | C9 (Controls) |
| FR74-FR76 | Document Explorer | C9 (Left Panel) |
| FR77-FR82 | Live System Map | C9 (Center Panel) |
| FR83-FR88 | Detail Drawer | C9 (Right Panel) |
| FR89-FR92 | Blackboard Feed | C9 (Blackboard Feed) |
| FR92a-FR92e | Confidence Map View | C9 (Confidence Map View) |
| FR92f-FR92i | Concerns Board | C9 (Concerns Board) |
| FR93-FR96 | Alert Panel | C9 (Alert Panel) |
| FR97-FR99 | Solicitation Bar | C9 (Solicitation Bar) |
| FR100-FR103 | Config Tab | C9 (Config Tab) |
| FR104-FR108 | Secondary Views | C9 (Secondary Views) |
| FR109-FR113 | Controls | C9 (Controls) |
| FR114-FR118 | Historical Reasoning | Data Model (Container State, Blackboard) |
| FR119-FR121 | Reporting | C3 (QA Guardian), C2 (BMad Master) |
