---
stepsCompleted: [1, 2, 3, 4, 5, 6]
inputDocuments:
  - "bmad-openclaw-system-spec.docx"
  - "system-spec-distillate.md"
date: 2026-03-21
author: Khalid
---

# Product Brief: AutoKDA

## Executive Summary

AutoKDA is an autonomous spec-driven software development factory that unifies two proven open-source projects — the BMAD Method (35.4K stars, MIT) and OpenClaw (60K+ stars, MIT) — into a single system where humans write business specifications in Markdown and the system produces fully developed, tested, and deployable software.

The core innovation is replacing the lossy, one-shot verbal interaction between humans and AI agents with a persistent, structured specification folder that lives upstream of the entire development process. A dedicated Source of Truth agent continuously interprets these specs, feeds BMAD's planning pipeline, and propagates changes in real-time — meaning humans can modify requirements mid-flight and the system adapts automatically.

The system operates in two modes: Supervised (human approval at gates) and YOLO (fully autonomous with post-hoc review). A real-time admin dashboard provides full visibility into every active agent, their reasoning, inter-agent communication, and project state.

No new framework is invented. The entire integration layer is estimated at ~3,500 lines of glue code connecting existing, proven components.

---

## Core Vision

### Problem Statement

Today, AI-assisted software development requires humans to manually translate business requirements into technical instructions, manage agent workflows by hand, and maintain context across multiple tools and conversations. BMAD provides excellent methodology but starts when a human verbally explains requirements to an Analyst agent — a lossy, one-shot interaction that doesn't scale. OpenClaw provides powerful agent runtime and orchestration but lacks structured methodology. Neither system alone can take a folder of business specifications and autonomously produce a working software project with full traceability.

### Problem Impact

- **Knowledge loss**: Business requirements get filtered and distorted through verbal translation, losing nuance from legal, financial, and compliance documents
- **Manual bottleneck**: Humans must actively manage every agent interaction, story transition, and decision point — limiting throughput to what one person can supervise
- **No change propagation**: When business requirements change mid-project, there is no automated mechanism to identify affected work, re-plan, and adjust execution
- **Context fragmentation**: Agent context resets between sessions; there is no persistent, authoritative specification corpus that all agents reference

### Why Existing Solutions Fall Short

- **BMAD alone**: Excellent methodology and agent personas, but operates entirely inside LLM context windows with no persistent runtime, no container isolation, no filesystem watching, and no deterministic pipeline orchestration
- **OpenClaw alone**: Powerful runtime (Gateway, Docker, Lobster, multi-agent routing) but no structured development methodology, no planning phases, no quality gates, and no docs-as-source-of-truth philosophy
- **General AI coding tools** (Cursor, Claude Code, Copilot): Single-agent, session-scoped, no multi-phase planning, no specification watching, no autonomous pipeline execution
- **No-code agent builders** (Lindy, Copilot Studio): Closed platforms, no methodology layer, not designed for full software development lifecycle

### Proposed Solution

A three-layer system where each layer has clear responsibilities:

1. **Layer 1 — Source of Truth Agent**: Always-on OpenClaw instance watching the /specs/ folder. Indexes all specification files, detects changes via heartbeat (60s), runs impact analysis, and feeds structured instructions downstream. Acts as legal counsel for specifications — never invents requirements, always cites file and section.

2. **Layer 2 — BMAD Planning & Orchestration**: OpenClaw sessions running BMAD agent personas (BMad Master, Analyst, PM, Architect, SM). Receives translated instructions from Source of Truth. Generates all BMAD artifacts (PRD, architecture, stories, epics) using standard BMAD methodology, unchanged.

3. **Layer 3 — Execution Workers**: Task-scoped Docker containers managed by Lobster pipelines. Each worker gets a BMAD persona (Dev, QA, DevOps) via SOUL.md. Stateless per-story — fresh context ensures alignment with current source of truth.

Data flows top-down (authority) and bottom-up (queries). Changes propagate laterally. LLMs handle creative work; Lobster YAML handles sequencing deterministically. LLMs are never used as routers.

### Key Differentiators

- **Specification folder as the product**: Humans write Markdown, not code. Business people can drive software development by editing documents they already understand
- **Live change propagation**: Modify a compliance requirement mid-sprint and the system automatically identifies affected stories, re-plans, and adjusts execution — no human translation needed
- **Dual operating modes**: Supervised for high-stakes work with approval gates; YOLO for rapid autonomous execution with full audit trail
- **Zero new frameworks**: Pure integration of two battle-tested open-source projects (~3,500 LOC of glue)
- **Full observability**: Real-time admin dashboard showing every agent's reasoning, inter-agent communication, spec coverage, cost tracking, and YOLO decision review queue
- **Documentation as source of truth**: Aligns with BMAD philosophy — code is a downstream derivative of specifications, ensuring full traceability from business intent to deployed feature

---

## Target Users

### Primary Users

**The Technical Founder / Solo Developer**
- Builds products alone or with a very small team
- Has clear business vision but limited bandwidth to manage all development phases manually
- Currently uses AI coding tools (Claude Code, Cursor) in single-agent mode, losing context between sessions
- Wants to write business specs and have the system handle planning, architecture, implementation, and testing autonomously
- Success: writes specs on Monday, reviews working software by Friday

**The Engineering Lead / CTO**
- Manages a team building multiple features in parallel
- Needs visibility into AI agent work without micromanaging every session
- Values the BMAD methodology's structured approach but needs runtime automation
- Wants Supervised mode for production-critical work, YOLO mode for internal tools and prototypes
- Success: monitors the dashboard while the system executes, intervening only at approval gates

### Secondary Users

**The Business Stakeholder / Product Owner**
- Non-technical; writes and maintains specification files in Markdown
- Needs to modify requirements mid-project and trust the system adapts correctly
- Uses the admin dashboard's spec editor and timeline view to track how their changes propagate
- Success: edits a compliance requirement and sees the system automatically create new stories to address it

**The DevOps / Platform Engineer**
- Responsible for the runtime infrastructure (Docker, OpenClaw Gateway, container orchestration)
- Configures system resources, model tier allocation (Opus/Sonnet/Haiku), and sandbox policies
- Monitors cost and resource views in the admin dashboard
- Success: system runs reliably with predictable costs and clean container lifecycle

### User Journey

1. **Setup**: User installs OpenClaw Gateway, places business spec files in /specs/, starts the system
2. **Initialization**: Source of Truth agent indexes specs, sends digest to BMad Master, planning phases begin automatically
3. **Monitoring**: User watches the admin dashboard — live node graph shows agents working, stories progressing through Kanban columns
4. **Intervention** (Supervised): User approves/rejects at gates, answers escalated questions, edits spec files as needed
5. **Change propagation**: User modifies a spec file; within 60 seconds the system detects it, analyzes impact, and re-plans
6. **Completion**: All stories done, final report generated with coverage map, YOLO decisions log, and cost summary
7. **Review**: User audits YOLO decisions, reviews coverage, and ships the project

---

## Success Metrics

### User Success
- A user with a complete /specs/ folder can go from specs to working, tested code without writing a single line of code or managing individual agent sessions
- Spec changes propagate to affected stories within 2 minutes (1 heartbeat cycle + impact analysis)
- Source of Truth agent answers agent queries with specific file/section citations >95% of the time (remaining queries escalated or YOLO-decided)
- Every implemented story traces back to a specification requirement (full coverage map)

### Business Objectives
- Validate that the BMAD + OpenClaw integration pattern works end-to-end on a real project
- Demonstrate that ~3,500 LOC of glue code is sufficient to unify two major open-source projects
- Prove the "specification folder as upstream source of truth" concept with live change propagation
- Establish AutoKDA as a reference implementation for autonomous AI-driven software development

### Key Performance Indicators
- **End-to-end execution**: System completes a multi-story project autonomously (YOLO mode) with >80% of stories passing QA on first attempt
- **Change propagation accuracy**: >90% of spec changes correctly identified and routed to affected stories
- **Cost efficiency**: Model tier selection (Opus for architecture, Sonnet for dev, Haiku for validation) reduces API costs by >40% vs. using Opus for everything
- **Dashboard latency**: Real-time state updates reflected in admin dashboard within 2 seconds via WebSocket
- **YOLO decision quality**: >70% of autonomous best-effort decisions accepted without override in post-hoc review

---

## MVP Scope

### Core Features

1. **Source of Truth Agent**
   - Heartbeat-based /specs/ folder watching (60s interval)
   - Full spec indexing with SHA-256 hashes (.system/spec-index.json)
   - Change detection and structured impact reports (JSON format per Section 5.5 of system spec)
   - Query handling with file/section citations
   - YOLO mode best-effort decisions with logging to yolo-decisions.json

2. **Integration Layer**
   - BMAD-to-Lobster translator: story Markdown → .lobster pipeline YAML (deterministic, no LLM)
   - Persona mapper: .agent.yaml → SOUL.md + AGENTS.md
   - Status sync hook: Lobster post-step → bmm-workflow-status.yaml → WebSocket event
   - Container config generator: per-story openclaw.json with model tier selection

3. **BMAD Orchestration**
   - Standard BMAD 4-phase workflow (Analysis → Planning → Solutioning → Implementation) running in OpenClaw sessions
   - BMad Master receiving Source of Truth instructions and routing to appropriate agents
   - Delta story generation on mid-flight spec changes

4. **Execution Workers**
   - Docker container isolation per story
   - Dev → Code Review → QA → Validation → Done pipeline via Lobster
   - BMAD persona injection via SOUL.md

5. **Admin Dashboard (Core Views)**
   - Left panel: /specs/ file browser (editable) + /docs/ artifact viewer (read-only)
   - Center panel: Live node-graph with agent status cards and Lobster flow lines
   - Right panel: Detail drawer (worker logs, flow exchanges, Source of Truth Q&A)
   - Mode toggle (Supervised/YOLO) and approval gate controls

6. **Operating Modes**
   - Supervised mode with Lobster approval gates
   - YOLO mode with auto-approve and decision logging
   - Runtime mode switching via dashboard

### Out of Scope for MVP

- Secondary dashboard views (Timeline, Story Board Kanban, Cost/Resources) — core views are sufficient for MVP
- Multi-channel messaging integration (WhatsApp, Slack, etc.) — dashboard is the primary interface
- Browser automation features from OpenClaw — not needed for spec-driven development
- Drag-and-drop spec file upload — manual file placement is sufficient
- Per-container pause/resume — global pause is sufficient
- Inline spec editing in dashboard — users can edit files directly in their editor
- Air-gapped or enterprise deployment configurations
- Telemetry and analytics beyond basic cost tracking

### MVP Success Criteria

- System completes a real multi-story project end-to-end in both Supervised and YOLO modes
- Source of Truth agent correctly indexes, watches, and propagates changes from /specs/ folder
- BMAD-to-Lobster translator generates valid pipelines from BMAD story files
- Admin dashboard renders live node-graph with real-time agent status updates
- A spec file change mid-execution triggers correct impact analysis and story re-planning
- Total custom code stays within ~3,500 LOC estimate

### Future Vision

- **Full dashboard**: Timeline view, Kanban story board, cost/resource analytics, YOLO review queue UI
- **Multi-project support**: Multiple /specs/ folders driving parallel projects from a single Gateway
- **Messaging integration**: Status notifications and escalations via Slack, Teams, or WhatsApp
- **Marketplace**: Shareable Source of Truth agent configurations, custom Lobster pipeline templates, and dashboard plugins
- **CI/CD integration**: Auto-deploy validated stories to staging/production environments
- **Collaborative specs**: Multiple humans editing /specs/ simultaneously with conflict detection
- **Learning loop**: System improves YOLO decision quality based on human overrides over time
