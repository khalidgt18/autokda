---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
  - step-12-complete
inputDocuments:
  - "product-brief-autokda-2026-03-21.md"
  - "system-spec-distillate.md"
  - "bmad-openclaw-system-spec.docx"
workflowType: prd
classification:
  projectType: saas_b2b
  domain: developer_tools
  complexity: high
  projectContext: greenfield
---

# Product Requirements Document - AutoKDA

**Author:** Khalid
**Date:** 2026-03-21

## Executive Summary

AutoKDA is an always-running autonomous software development system that unifies the BMAD Method (35.4K stars, MIT, V6) and OpenClaw (60K+ stars, MIT). Humans maintain a folder of Markdown business specifications. The system continuously builds, tests, asserts, and monitors the resulting software — never stopping, always doing something useful for the project.

Each BMAD persona corresponds to an OpenClaw container instance at runtime: it spins up, does its job, logs everything, then disappears. Three permanent instances — the BMad Master, the Source of Truth agent, and the QA Guardian — are always running. All others are ephemeral. Two epics running in parallel means two Dev containers working on separate git branches simultaneously.

The three permanent agents operate via a **shared blackboard architecture** — a persistent shared state that all three read and write to via OpenClaw's `agentToAgent` protocol. The blackboard contains three structures: a **Confidence Map** (per-spec-section confidence score showing how well reality matches intent), **Open Concerns** (structured issues progressing through a lifecycle: open → investigating → consensus → resolved, or → deadlock → escalated to user → resolved), and a **Resolved Archive** (audit trail of all past decisions). Each agent runs its own independent event-driven loop, reacting to blackboard changes, posting findings, and contributing its perspective. No turn-taking — agents react asynchronously. The Confidence Map drives QA Guardian's test priority automatically. When a concern reaches deadlock, the user is solicited with the full context from all three agents.

No container disappears without proof. Every ephemeral container must submit evidence that its work exactly matches spec requirements. A dedicated QA Verifier container — with full browser automation, shell, database, and API access — performs hands-on acceptance testing against the running software for every use case cited in the spec. The Source of Truth agent provides the spec citations; the QA Verifier physically verifies them. BMad Master approves or rejects based on the evidence.

The system doesn't just build software — it continuously validates that running dev and prod environments match source of truth intent. When it detects drift or ambiguity, it queues questions to the user via a solicitation bar but never blocks. It uses OpenClaw's browser automation to run real E2E tests like a human user would.

Git is integral to the workflow: GitHub remote configured via a Config tab, gh CLI drives GitHub Actions for production deployments, and all source tracking (.gitignore, commits, branches, PRs) is part of the natural development flow.

### What Makes This Special

**Always-running, never-completing.** There is no "done" state. The system continuously loops: build → test → assert → monitor → adapt. Spec changes, prod drift, or user feedback trigger new cycles automatically.

**Proof-based verification.** No work advances without evidence. Every container submits proof. A QA Verifier container physically tests every use case — browser navigation, database checks, API calls, screenshots — exactly like a senior human QA would. The Source of Truth agent tells it what to verify (spec citations); the QA Verifier tests reality. Smart execution: if one test path is blocked, skip it, flag it, move on, come back later. Never stuck.

**Mandatory git branching by design.** Parallel execution requires isolation. Every story gets a branch. PRs gate the merge to main. BMad Master owns the merge order based on the dependency graph. This is not optional — it's architecturally mandatory for parallel container execution.

**Shared blackboard with confidence map.** The system's brain is not a chat — it's a shared persistent state. Three permanent agents independently contribute to a blackboard containing a Confidence Map (per-spec-section confidence score), structured Concerns (with lifecycle: open → investigating → consensus/deadlock), and a Resolved Archive. Each agent uses all its tools to update the blackboard. The Confidence Map is visible in the dashboard — the user sees at a glance which spec sections are 98% validated and which are 45% concerning. Concerns progress through a structured lifecycle preventing circular discussion. Deadlocks escalate to the user with full evidence from all three agents.

**Non-blocking human interaction.** The system never waits for the user. Questions queue in a solicitation bar. The system moves to the next useful task while waiting. Users answer when present.

## Project Classification

- **Project Type:** Always-running multi-agent orchestration platform with admin dashboard
- **Domain:** AI-assisted autonomous software development
- **Complexity:** High — multi-agent coordination, container orchestration, real-time WebSocket state, filesystem watching, browser automation, git/GitHub integration, continuous E2E testing
- **Project Context:** Greenfield

## Success Criteria

### User Success

- User places spec files, configures GitHub remote and environments → system autonomously builds, tests, and deploys working software
- Running software continuously validated against source of truth — user has confidence that what's deployed matches what was specified
- User has complete, sharp, detailed knowledge of system state at any moment — from high-level node graph down to a specific container's internal reasoning at time T
- User can fetch historical reasoning from terminated containers
- User answers solicitation questions at their own pace without blocking system progress
- System pauses, resumes, or stops cleanly and resumes from exactly where it stopped

### Business Success

- Validate always-running autonomous development model end-to-end on a real project
- Prove continuous assertion loop catches spec drift in prod environments
- Demonstrate parallel epic execution with multiple simultaneous containers
- Establish AutoKDA as reference implementation for autonomous AI software factories

### Technical Success

- Source of Truth agent correctly indexes, watches, and propagates spec changes continuously
- E2E tests using browser automation pass on real running dev/prod environments
- Git workflow (commits, branches, PRs, GitHub Actions) executes correctly as part of dev flow
- System resumes from any stop point without data loss or state corruption
- Parallel container execution handles shared codebase without conflicts

### Measurable Outcomes

- **Build-to-assert cycle:** System completes build and runs first E2E test suite within target timeframe per project complexity
- **Assertion accuracy:** >90% of E2E tests correctly validate spec requirements against running software
- **Change propagation:** Spec changes detected within 60 seconds, impact analysis + re-planning within 5 minutes
- **Solicitation response independence:** System completes >80% of useful work while solicitations are pending
- **Resume fidelity:** System resumes from stop point with 100% state recovery
- **Parallel execution:** 2+ epic Dev containers execute simultaneously on separate branches without codebase conflicts
- **Verification gate accuracy:** >95% of QA Verifier verdicts correctly assess whether work matches spec intent
- **Verification anti-blocking:** No single verification failure blocks system for more than configurable timeout (default 5 minutes)

## Product Scope

### MVP - Minimum Viable Product

1. Always-running system with permanent BMad Master + Source of Truth agent instances
2. Initial wizard: validate /specs/ completeness, require prod/dev environment configuration before build starts
3. Full BMAD 4-phase workflow via ephemeral OpenClaw containers (each persona = container)
4. Parallel epic execution with mandatory git branching (branch per story, PRs to main)
5. Proof-based verification gate: every container submits evidence, QA Verifier physically tests every use case
6. Real E2E testing using OpenClaw browser automation (Chromium CDP) — browser, DB, API, screenshots
7. Continuous assertion loop: compare running software against source of truth, detect drift
7. Non-blocking solicitation bar for user questions
9. Git integration: mandatory branching per story, PRs, .gitignore management as part of dev flow
10. GitHub remote config tab, gh CLI, GitHub Actions for production deployment
11. Admin dashboard with full docx-spec UX (three-panel layout, live node graph, detail drawer, historical reasoning)
12. Pause/resume per-container and global, stop with full resume-from-stop capability
13. Supervised and YOLO modes with runtime switching
14. Persistent logging with full historical reasoning retrieval for terminated containers
15. Status sync (Lobster → status file → WebSocket → dashboard)

### Growth Features (Post-MVP)

- Multi-project support from single Gateway
- Messaging integration (Slack, Teams, WhatsApp) for solicitations
- Advanced cost analytics and budget management
- Container pooling for faster spin-up
- Learning loop: system improves E2E test quality based on past failures
- Collaborative spec editing with conflict detection

### Vision (Future)

- Marketplace for Source of Truth configurations and pipeline templates
- Self-healing: system detects prod issues and auto-generates fix stories
- Multi-repo orchestration for microservice architectures
- CI/CD pipeline generation beyond GitHub Actions (GitLab, Bitbucket)

## User Journeys

### Journey 1: First Project Setup — The Wizard

Khalid creates a /specs/ folder with product-vision.md, business-model.md, and compliance-requirements.md. He starts AutoKDA and opens the dashboard.

The Source of Truth agent indexes all files. The wizard detects: no dev environment config, no prod environment config. The solicitation bar lights up: "Dev environment details needed: hosting platform, database, runtime. Prod environment details needed: domain, hosting, deployment method."

Khalid opens the Config tab, sets the GitHub remote URL, and answers the environment questions. The Source of Truth agent confirms completeness. The BMad Master spins up the Analyst container — it produces the project brief, logs everything, terminates. The PM container spins up next. The BMAD pipeline flows.

### Journey 2: Parallel Build + Verification Gate

The SM has broken work into 3 epics with 8 stories. Epic 1 and Epic 2 have no dependencies — BMad Master launches two Dev containers simultaneously. Each works on its own git branch (`epic/1`, `epic/2`). The center panel shows two Dev nodes active, each on their branch with real-time reasoning.

Epic 1 Dev finishes Story 2.1. It submits proof to BMad Master: git diff, test output, screenshots. BMad Master asks the Source of Truth agent: "What exactly should Story 2.1 do? Every use case." Source of Truth returns spec citations. BMad Master spins up a **QA Verifier container**.

The QA Verifier deploys the `epic/1` branch to dev environment. It opens the browser, navigates to the affected pages, clicks through every use case cited by Source of Truth. It fills forms, checks database state, hits API endpoints, takes screenshots at each step. Two use cases fail — the search filter doesn't match spec behavior. The QA Verifier submits detailed evidence: screenshots showing the deviation, expected vs actual behavior with spec citations.

BMad Master rejects. A new Dev container spins up on `epic/1` to fix the issues. Meanwhile, Epic 2 Dev is still working uninterrupted on `epic/2`.

After fixes, QA Verifier re-tests. All use cases pass with evidence. BMad Master approves. PR created via gh CLI, merged to main. GitHub Actions deploys to prod. A second QA Verifier run confirms prod matches spec. The assertion loop begins continuous monitoring.

### Journey 3: The Blackboard in Action

The system has been running for a day. Khalid opens the Confidence Map in the dashboard — most sections are green (>80%), but specs/business-model.md §4.3 is yellow (62%) and specs/compliance.md §2.1 is grey (NOT TESTED).

QA Guardian has been testing the checkout flow. It creates **Concern #12** on the blackboard: "Payment checkout — order confirmation page doesn't display tax breakdown for multi-jurisdiction orders. Single-state works. Multi-state shows only total." It attaches two screenshots as evidence. Confidence for §4.3 drops to 35%.

Source of Truth agent reads the concern, posts its position: "specs/business-model.md §4.3 states: 'Order confirmation must display itemized tax breakdown by jurisdiction.' This is an explicit spec requirement. Deviation confirmed." Cites the exact paragraph.

BMad Master reads both positions, posts: "Story 3.2 covers tax display, marked Done. QA Verifier only tested single-jurisdiction happy path. Multi-jurisdiction was missed. Recommending corrective story."

Concern #12 status transitions: `open` → `investigating` → `consensus`. BMad Master automatically creates Story 8.1: "Fix multi-jurisdiction tax display." Concern moves to `resolved`, linked to Story 8.1. Confidence map stays red until QA Guardian re-tests after the fix.

Later, QA Guardian creates **Concern #13**: "Checkout page loads in 4.2 seconds. No spec target exists. Acceptable?" Source of Truth posts: "No performance target in specs for checkout. Spec says 'fast checkout experience' — no number." BMad Master posts: "Setting a target is a product decision, not a feasibility issue. Both 3s and 5s are equally implementable."

Concern #13 status: `investigating` → `deadlock`. The alert panel lights up red. Khalid sees the Concerns Board with #13 flagged "Needs Your Input." He expands it: QA Guardian's timing measurement, Source of Truth's citation showing spec silence, BMad Master's analysis. He responds: "Under 3 seconds. Default 25 pagination items. Add to specs." Source of Truth updates specs/technical-constraints.md. Concern #13 → `resolved`. Confidence map for that section resets to `NOT TESTED` pending QA Guardian re-verification.

### Journey 4: Continuous Assertion + Spec Drift

The system has been running for days. The assertion loop runs E2E tests against prod every cycle. The Source of Truth agent compares running behavior against spec intent.

The system notices: the search results page returns 20 items per page, but the spec says "paginated results matching user preferences." There's no explicit page size in the specs — silence. The system queues a solicitation: "Search pagination defaults to 20 results. Specs don't specify page size. Is 20 correct, or should this be configurable per user preferences?"

Meanwhile, the system moves on to testing the next feature area. Khalid answers hours later: "Make it configurable, default 25." The Source of Truth agent incorporates this, a new story is generated, a Dev container spins up to implement it.

### Journey 5: Stop, Resume, Continue

Khalid needs to pause for the weekend. He clicks "Stop All" in the dashboard. The system persists full state: which containers were active, what step each Lobster pipeline was on, pending solicitations, assertion loop position.

Monday morning, Khalid clicks "Resume." The system rebuilds from saved state. The Dev container that was mid-story resumes from its last checkpoint. The assertion loop picks up where it left off. No work lost.

### Journey 6: Deep Inspection

Khalid clicks a Dev container node in the center panel. The right drawer shows real-time streaming: current thinking, prompt received, files being read/written, git diffs, shell commands. He sees the container is reading architecture.md and implementing a database migration.

He clicks a terminated QA container from the Timeline view. Full historical reasoning loads: every browser action taken, screenshots captured, test assertions made, the exact moment a test failed, and the reasoning about why.

He clicks a flow line between Source of Truth and BMad Master. The full exchange appears: the impact report sent, the spec file cited, the timestamp, the re-planning decision made.

### Journey Requirements Summary

| Capability Area | Revealed By |
|---|---|
| Initial wizard with env validation | Journey 1 |
| Config tab (GitHub, environments) | Journey 1 |
| Parallel epic execution on separate branches | Journey 2 |
| Proof-based verification gate | Journey 2 |
| QA Verifier hands-on testing (browser, DB, API) | Journeys 2, 4 |
| Mandatory git branching + PR flow | Journey 2 |
| GitHub Actions deployment | Journey 2 |
| Shared blackboard (3 permanent agents) | Journey 3 |
| Confidence Map heatmap | Journey 3 |
| Concerns Board with lifecycle | Journey 3 |
| Blackboard Feed (real-time stream) | Journey 3 |
| Alert Panel with full context on deadlock | Journey 3 |
| QA Guardian holistic validation | Journeys 3, 4 |
| Continuous assertion loop | Journey 4 |
| Non-blocking solicitation bar | Journeys 1, 4 |
| Spec drift detection | Journey 4 |
| Stop/resume with full state recovery | Journey 5 |
| Deep reasoning inspection (live + historical) | Journey 6 |
| Container lifecycle (spin up, work, prove, terminate) | All journeys |

## Innovation & Novel Patterns

### Always-Running Development System

No existing tool treats software development as a continuous, never-ending loop. CI/CD pipelines run on triggers. AI coding tools run per-session. AutoKDA runs continuously — building, testing, asserting, monitoring, adapting. The software is never "done" until the system is shut down.

### Real E2E Testing by AI Agents

Existing AI dev tools write tests. AutoKDA's agents *execute* tests — using OpenClaw's browser automation to navigate running applications like a human user. This closes the gap between "tests pass" and "the app actually works."

### Shared Blackboard with Confidence Map

The system's brain is not a chat room — it's a shared persistent state with structured data. Three permanent agents independently contribute to a blackboard containing a per-spec-section Confidence Map, structured Concerns with lifecycle management, and a Resolved Archive. Each agent runs its own event-driven loop, reacting to blackboard changes asynchronously — no turn-taking, no blocking. The Confidence Map drives test priority automatically and gives the user an instant visual of system health. Concerns can't go in circles — they progress through a defined lifecycle and deadlocks escalate to the user with full evidence. No existing multi-agent system implements this structured deliberation pattern.

### Non-Blocking Human-AI Collaboration

Most AI systems block on human input. AutoKDA queues questions and moves on. The solicitation bar and alert panel create an asynchronous collaboration model where the system stays productive regardless of human availability. Users see exactly what each agent argued before making decisions.

### Validation Approach

- Run AutoKDA on itself: use it to build a real project, assert against its own /specs/
- Measure: time from specs to first passing E2E test, assertion loop catch rate, solicitation queue depth vs system productivity

## Multi-Agent Orchestration Platform Specific Requirements

### Runtime Architecture

**Permanent Instances (always running):**

**Source of Truth Agent — Specification Counsel**
Owns `/specs/` (read + write). Never touches `/docs/`. Never orchestrates work. Never tests reality.
- Primary: Watch /specs/ folder (heartbeat 60s), index files (SHA-256), detect changes, generate impact reports
- Primary: Answer any agent's query with exact file/section/paragraph citations from /specs/
- Primary: Interpret user responses from alerts and update /specs/ files accordingly
- Primary: Make best-effort decisions in YOLO mode with full context logging
- Primary: Before applying any user response to /specs/, cross-reference against all existing spec content — if contradiction found, flag it back to user before updating. Never silently overwrite conflicting specs.
- Primary: When user directly edits /specs/ and new content contradicts another file, detect during heartbeat and raise as HIGH priority concern on blackboard
- Proactive: Analyze spec quality — detect ambiguities, contradictions, gaps, incomplete sections before they cause downstream problems
- Proactive: Cross-reference across all spec files — flag when business-model.md says X but compliance.md implies Y
- Proactive: Detect spec coverage vs implementation coverage — "spec section 6.2 has no corresponding story"
- Deliberation role: Defends "what the specs say" with document citations
- **When idle:** Runs proactive spec analysis, updates confidence map with spec coverage data. If truly nothing to analyze → heartbeat polls at 60s, costs nothing.

**BMad Master — Orchestrator**
Reads `/specs/` (via Source of Truth queries) and `/docs/`. Writes only to `/docs/`. Never tests reality. Never modifies /specs/.
- Primary: Orchestrate all 4 BMAD phases by spinning up ephemeral persona containers
- Primary: Manage execution queue — prioritization, dependency ordering, parallel assignment
- Primary: Own git strategy — branch assignment per story, merge order based on dependency graph, conflict resolution
- Primary: Validate proof and control container lifecycle (approve/reject/free)
- Primary: Re-plan when impact reports arrive — create/modify/obsolete stories
- Primary: Assign and instruct ephemeral containers (Dev, QA Verifier, Architect, etc.)
- Proactive: Track project health — velocity trends, retry rates, container failure patterns, stale branches
- Proactive: Optimize resource allocation — model tier usage, container count, budget tracking
- Deliberation role: Defends "what's feasible and what's happening" with status, dependency, and resource data
- **When idle:** Runs project health analysis, optimizes resource allocation, posts insights to blackboard. Idle = system is working perfectly.

**QA Guardian — Reality Inspector**
Reads everything. Never modifies code. Never modifies /specs/. Never orchestrates work.
- Primary: Continuously validate entire running system (dev + prod) against full source of truth intent — holistic, not story-by-story
- Primary: Prioritize testing based on story priority + injected story urgency
- Primary: Consult Source of Truth via deliberation loop for spec citations when testing
- Primary: Instruct ephemeral QA Verifiers — define focus areas, critical edge cases, retest priorities after fixes
- Primary: Monitor test coverage gaps — "we have no validation for spec section 5.3 yet"
- Primary: Track regressions — detect when a new merge breaks something that previously worked
- Primary: Maintain living test knowledge — which areas are flaky, which are solid, which need deeper testing
- Proactive: Deep exploration testing — edge cases not in specs, stress tests, feature combinations, different user roles, unexplored paths
- Proactive: Re-run previous tests to catch regressions from environmental drift
- Deliberation role: Defends "what reality actually is" with browser evidence, screenshots, DB results, API responses
- **When idle:** Checks confidence map for lowest scores and untested sections, runs deep exploration testing. Always has something to test deeper. Reduces token usage by extending intervals between test cycles.

**Data Boundary Rules:**

| Agent | `/specs/` | `/docs/` | Code/Git | Running Software |
|---|---|---|---|---|
| Source of Truth | Read + Write | Read only | No access | No access |
| BMad Master | Via Source of Truth queries | Read + Write | Merge control only | No access |
| QA Guardian | Via Source of Truth queries | Read only | Read only (git log) | Full test access |
| Ephemeral Dev | Via Source of Truth queries | Read story files | Full (assigned branch) | No access |
| Ephemeral QA Verifier | Via Source of Truth citations | Read story files | Read only | Full test access |

**Ephemeral Instances (spin up → work → prove → terminate):**
- Every other BMAD persona: Analyst, PM, Architect, SM, Dev, QA, DevOps, Tech Writer, UX Designer
- **QA Verifier:** Dedicated verification persona with full OpenClaw capabilities (browser automation via Chromium CDP, shell, database clients, API tools). Spins up after any container claims work is complete. Receives spec citations from Source of Truth agent. Physically tests every use case against running software — navigates UI, checks DB state, hits APIs, takes screenshots. Submits pass/fail evidence per use case to BMad Master. Smart execution: if a test path is blocked, skip it, flag it, test the next one, come back later. Never stuck.
- Each persona corresponds to an OpenClaw container with persona injected via SOUL.md
- Multiple instances of same persona can run in parallel (e.g., 2 Dev containers for 2 epics on separate branches)

### Container Lifecycle

1. BMad Master determines work needs a persona (e.g., Dev for Story 2.1)
2. Container spins up with: SOUL.md (persona), story file, architecture context, git access to assigned branch
3. Container executes: reads files, writes code, runs commands, commits to its branch, communicates via agentToAgent
4. Container logs everything: full reasoning chain, tool calls, file operations, git diffs — persisted for historical retrieval
5. Container submits **proof of completion** to BMad Master: git diff, test output, screenshots, artifact hashes — whatever evidences the work done
6. BMad Master requests spec citations from Source of Truth agent for the assigned story
7. BMad Master spins up **QA Verifier container** with: spec citations, proof artifacts, access to running dev environment
8. QA Verifier physically tests every use case: browser navigation, form submission, DB state checks, API calls, screenshot capture — exactly as a senior human QA would
9. QA Verifier submits evidence report to BMad Master: pass/fail per use case with proof (screenshots, logs, DB query results)
10. BMad Master validates: all use cases pass → container freed and disappears, PR created for branch. Any failures → new Dev container spins up on same branch to fix, cycle repeats
11. **Anti-blocking:** Verification timeout (configurable, default 5 min). If QA Verifier hangs → force-terminate, flag, spin replacement. If proof is ambiguous → best-effort accept in YOLO mode with flag, or solicitation in Supervised mode. No single failure blocks the pipeline.
12. Logs from all containers (including terminated) remain accessible via dashboard for historical inspection

### Mandatory Git Branching Strategy

- `main` = production-verified code only — nothing merges without passing QA Verifier
- `story/{id}` or `epic/{id}` = per-unit work branches — each container works on its assigned branch
- PRs = the gate between "QA Verifier approved" and "merge to main"
- BMad Master owns merge order — it knows the dependency graph and merges in correct sequence
- Merge conflicts detected pre-merge — BMad Master coordinates resolution or re-sequences
- GitHub Actions triggered on merge to main for production deployment

### Communication Patterns

**Shared Blackboard Architecture (continuous, between the three permanent agents):**

The blackboard is a persistent shared state containing three structures:

**1. Confidence Map** — per-spec-section confidence score:
- Each spec file section gets a confidence percentage (0-100%) indicating how well running software matches spec intent
- Scores set by QA Guardian based on test evidence, validated by Source of Truth citations
- Untested sections marked as `NOT TESTED`
- Drives QA Guardian priority: lowest confidence first, untested second, re-verification on decay schedule
- Visible in dashboard as a real-time heatmap

**2. Open Concerns** — structured issues with lifecycle:
- Each concern has: ID, priority (HIGH/MED/LOW), status, each agent's position with evidence
- Lifecycle: `open` → `investigating` (agents gathering data) → `consensus` (action taken automatically) → `resolved`
- Alternative path: `open` → `investigating` → `deadlock` → `escalated` (user solicited) → `resolved`
- Concerns cannot regress or loop — they only move forward through the lifecycle
- Each agent posts to concerns asynchronously — no turn-taking

**3. Resolved Archive** — audit trail:
- Every resolved concern with: the decision, which agent contributed what, evidence, timestamp
- Links to resulting actions (stories created, specs updated, config changes)

**Agent loops are independent and event-driven:**
- Source of Truth loop: heartbeat → check /specs/ → read blackboard for concerns needing citations → proactive spec analysis → post findings
- BMad Master loop: check execution queue → check proof inbox → read blackboard for consensus actions → post feasibility analysis → project health
- QA Guardian loop: check new merges → read blackboard for concerns needing evidence → test lowest confidence areas → deep exploration → post results
- Each agent sleeps until next trigger (heartbeat, new blackboard post, new proof, new merge). No polling. No wasted tokens.

**Authority (top-down):** BMad Master → ephemeral agents (task assignment, branch assignment, verification requests)
**Query (bottom-up):** Any agent → Source of Truth → cited answer from /specs/
**Ephemeral ↔ Master (bidirectional):** Ephemeral containers communicate with BMad Master for status updates, proof submission, ambiguity escalation. BMad Master can send updated context or instructions to running containers.
**Solicitation (to user):** Blackboard deadlock or any agent → solicitation queue → dashboard alert panel / solicitation bar → user answers when present → answer propagates
**Status:** Lobster step events → bmm-workflow-status.yaml → Gateway WebSocket → Dashboard
**Git:** Agents commit to assigned branches, PRs created via gh CLI, GitHub Actions triggered on merge to main

**Authority (top-down):** BMad Master → ephemeral agents (task assignment, branch assignment, verification requests)
**Query (bottom-up):** Any agent → Source of Truth → cited answer from /specs/
**Ephemeral ↔ Master (bidirectional):** Ephemeral containers communicate with BMad Master for status updates, proof submission, ambiguity escalation. BMad Master can send updated context or instructions to running containers.
**Solicitation (to user):** Deliberation loop (no consensus) or any agent → solicitation queue → dashboard alert panel / solicitation bar → user answers when present → answer propagates
**Status:** Lobster step events → bmm-workflow-status.yaml → Gateway WebSocket → Dashboard
**Git:** Agents commit to assigned branches, PRs created via gh CLI, GitHub Actions triggered on merge to main

### Alert-to-Execution Flow

When the deliberation loop escalates to the user and the user responds, here is the exact real-time flow:

```
DELIBERATION LOOP (no consensus)
        │
        ▼
ALERT PANEL (Dashboard UI)
  Shows: Source of Truth citations + QA Guardian evidence + BMad Master analysis
  User submits response (e.g. "Under 3s. Configurable pagination, default 25.")
        │
        ▼
SOURCE OF TRUTH AGENT
  1. Receives user response
  2. Cross-references response against ALL existing spec content
     ├─ Contradiction found?
     │   → Creates new solicitation: "Your response says X
     │     but specs/foo.md §2.1 says Y. Which wins?"
     │   → WAITS for user to resolve before updating /specs/
     │   → Logs resolution in Resolved Archive
     └─ No contradiction?
         → Proceeds to update
  3. Updates relevant /specs/ file with new requirement
     (e.g. specs/technical-constraints.md + new lines)
  4. Heartbeat detects own change → re-indexes
  5. Generates impact report:
     - affected_stories, new_requirements, recommended_actions
  6. Sends impact report to BMad Master
        │
        ▼
BMAD MASTER (Orchestrator)
  1. Receives impact report
  2. Runs re-planning:
     - Creates new story files in /docs/stories/
     - Updates bmm-workflow-status.yaml
     - Updates /docs/prd.md if NFRs added
  3. Checks dependency graph for new stories
  4. Assigns branches (story/7.1, story/7.2)
  5. Adds to SAME execution queue as all other stories
     (tagged "injected" — no special queue)
  6. Triggers Lobster pipeline regeneration
        │
        ▼
PARALLEL EXECUTION
  ┌─────────────────┐  ┌─────────────────┐
  │ Dev Container    │  │ Dev Container    │
  │ story/7.1        │  │ story/7.2        │
  │ (perf optimize)  │  │ (pagination cfg) │
  └────────┬────────┘  └────────┬────────┘
           │                     │
           ▼                     ▼
  ┌─────────────────┐  ┌─────────────────┐
  │ Proof submitted  │  │ Proof submitted  │
  └────────┬────────┘  └────────┬────────┘
           │                     │
           ▼                     ▼
  ┌─────────────────┐  ┌─────────────────┐
  │ QA Verifier      │  │ QA Verifier      │
  │ Tests: < 3s?     │  │ Tests: config?   │
  │ Browser + timing  │  │ Browser + DB     │
  └────────┬────────┘  └────────┬────────┘
           │                     │
           ▼                     ▼
  BMad Master validates evidence
    ✅ Pass → PR → merge to main
    ❌ Fail → new Dev container on same branch
        │
        ▼
  Merge to main → GitHub Actions → deploy to prod
        │
        ▼
  QA GUARDIAN (persistent)
    Picks up new spec targets
    Re-tests checkout + pagination against prod
    Reports to deliberation loop: "Confirmed. Matches spec."
        │
        ▼
  LOOP CONTINUES (system never stops)
```

**Key design decisions:**
- BMad Master is the sole orchestrator — it creates stories, assigns branches, manages the queue, validates proof, controls merges
- Source of Truth only touches /specs/ files and provides citations — it never creates stories or manages execution
- QA Guardian only tests reality — it never modifies code or specs
- Injected stories enter the same queue as planned stories — no special treatment, just tagged for dashboard visibility
- The alert panel archives resolved alerts with the decision and reasoning for full audit trail

### Git & GitHub Integration

- GitHub remote configured via dashboard Config tab
- **Branching is mandatory by design** — architecturally required for parallel container execution
- Every Dev container works on its assigned branch (`story/{id}` or `epic/{id}`), never directly on main
- `main` is sacred: only QA Verifier-approved code merges via PR
- BMad Master owns merge order based on dependency graph
- .gitignore management automated — system generates and maintains ignore rules
- gh CLI available in containers for: PR creation, Actions triggering, issue management
- GitHub Actions triggered on merge to main for production deployment
- Source tracking, commit messages, and branch naming follow configurable conventions

### Model Tier Strategy

- Opus: architecture decisions, Source of Truth comprehension, complex planning
- Sonnet: routine development, code review, standard agent work
- Haiku: simple validation, status checks, formatting tasks

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**Approach:** Prove the always-running loop works end-to-end: wizard → build → real E2E test → assert → respond to spec change → rebuild → re-test. Dashboard must deliver the full UX vision from the docx spec — this is not optional for MVP because the dashboard IS the user's interface to the system.

### MVP Feature Set (Phase 1)

**Must-Have:**
1. Three permanent instances: Source of Truth + BMad Master + QA Guardian
2. Continuous deliberation loop between the three via `agentToAgent`
3. Initial wizard with env validation
4. Ephemeral persona containers (full lifecycle with proof-based verification gate)
5. Parallel epic execution with mandatory git branching (branch per story, PRs to main)
6. QA Verifier (ephemeral): physically tests every use case per story
7. QA Guardian (persistent): holistic validation of entire running system against full spec intent
8. BMAD-to-Lobster translator
9. Persona mapper (.agent.yaml → SOUL.md)
10. Non-blocking solicitation bar + alert panel for deliberation escalations
11. Git integration + GitHub remote config + gh CLI + GitHub Actions
12. Full admin dashboard (three-panel layout + deliberation feed + alert panel from docx spec)
13. Pause/resume/stop with full state recovery (including deliberation state)
14. Supervised + YOLO modes
15. Persistent logging with historical reasoning retrieval
16. Status sync (Lobster → status file → WebSocket → dashboard)

### Risk Mitigation Strategy

**Technical:** Context window limits → heading-based retrieval for large spec corpora. Parallel codebase conflicts → git branching strategy per story. Browser automation flakiness → retry with screenshot-based validation.

**Resource:** Dashboard is largest effort → start with React Flow + CodeMirror + Tailwind. E2E testing complexity → leverage OpenClaw's existing browser skills.

**Operational:** Resume-from-stop reliability → persist full Lobster state + container checkpoints. Git merge conflicts in parallel execution → BMad Master coordinates branch strategy.

## Functional Requirements

### Initial Wizard

- FR1: System can validate /specs/ folder completeness on startup, identifying missing critical documents
- FR2: System can detect absence of dev/prod environment configuration and require it before starting build
- FR3: System can prompt user for environment details (hosting, database, runtime, domain, deployment method) via solicitation bar
- FR4: System can persist environment configuration and use it throughout all subsequent workflows

### Source of Truth Agent (Permanent)

- FR5: Source of Truth agent can index all /specs/ files with SHA-256 content hashes on startup and rebuild index from filesystem after crash
- FR6: Source of Truth agent can detect file additions, modifications, and deletions via heartbeat polling (default 60 seconds)
- FR7: Source of Truth agent can generate structured impact reports identifying affected stories, architecture sections, and recommended actions
- FR8: Source of Truth agent can answer queries from any agent with specific file, section, and paragraph citations
- FR9: Source of Truth agent can make best-effort decisions when specs are silent (YOLO mode), logging to yolo-decisions.json with full context and confidence level
- FR10: Source of Truth agent can detect conflicts between specification documents and raise them in the deliberation loop
- FR11: Source of Truth agent can proactively analyze spec quality — detect ambiguities, gaps, contradictions, and incomplete sections
- FR11a: Source of Truth agent can cross-reference across all spec files and flag inconsistencies (e.g. business-model.md says X but compliance.md implies Y)
- FR11b: Source of Truth agent can detect spec coverage vs implementation coverage — identify spec sections with no corresponding story
- FR11c: Source of Truth agent owns /specs/ exclusively — it is the only agent that writes to /specs/ (from user alert responses)
- FR11d: Before applying any user response to /specs/, Source of Truth agent can cross-reference the response against ALL existing spec content to detect contradictions
- FR11e: When a user response contradicts existing spec content, Source of Truth agent can flag the contradiction to the user: citing the new response, the conflicting existing spec (file, section, paragraph), and asking which takes priority
- FR11f: Source of Truth agent can never silently overwrite conflicting spec content — user must explicitly confirm which version wins before /specs/ is updated
- FR11g: When a user directly edits a /specs/ file and the new content contradicts another spec file, Source of Truth agent can detect the conflict during heartbeat and raise it as a HIGH priority concern on the blackboard
- FR11h: All contradiction resolutions are logged in the Resolved Archive: old spec content, user's new statement, which version won, user's reasoning

### BMad Master (Permanent)

- FR12: BMad Master can receive spec instructions from Source of Truth and route to appropriate BMAD persona containers
- FR13: BMad Master can orchestrate all 4 BMAD phases (Analysis → Planning → Solutioning → Implementation) by spinning up ephemeral persona containers
- FR14: BMad Master can manage parallel epic execution — launching multiple Dev/QA containers simultaneously when epics have no dependencies
- FR15: BMad Master can generate delta stories and obsolete existing stories when spec changes arrive
- FR16: BMad Master can coordinate git branch strategy across parallel containers to prevent merge conflicts
- FR17: BMad Master can track workflow progress via bmm-workflow-status.yaml
- FR17a: BMad Master can track project health — velocity trends, retry rates, container failure patterns, stale branches
- FR17b: BMad Master can manage resource allocation — model tier usage per container, concurrent container count, budget tracking
- FR17c: BMad Master owns /docs/ exclusively for writes — only BMad Master and ephemeral BMAD agents write to /docs/
- FR17d: BMad Master can prioritize execution queue based on story dependencies, injected story urgency, and deliberation loop decisions

### QA Guardian (Permanent)

- FR18: QA Guardian can continuously validate the entire running system (dev + prod) against full source of truth intent — holistic, not story-by-story
- FR19: QA Guardian can use full OpenClaw capabilities: browser automation (Chromium CDP), shell commands, database queries, API calls, screenshot capture
- FR20: QA Guardian can detect integration gaps, cross-feature inconsistencies, and emergent behavior that individual story verification would miss
- FR21: QA Guardian can request spec citations from Source of Truth agent via the deliberation loop for any aspect of the running system
- FR22: QA Guardian can compare observed behavior against spec intent and produce evidence-backed assessments
- FR22a: QA Guardian can prioritize testing based on story priority + injected story urgency
- FR22b: QA Guardian can instruct ephemeral QA Verifiers — define focus areas, critical edge cases, retest priorities after fixes
- FR22c: QA Guardian can monitor test coverage gaps — identify spec sections with no validation
- FR22d: QA Guardian can track regressions — detect when a new merge breaks something that previously worked
- FR22e: QA Guardian can maintain living test knowledge — which areas are flaky, solid, or need deeper testing
- FR22f: When idle, QA Guardian can run deep exploration testing — edge cases not in specs, stress tests, feature combinations, different user roles, unexplored paths
- FR22g: QA Guardian never modifies code or /specs/ — it only reads and tests

### Shared Blackboard (Continuous)

- FR23: System can maintain a persistent shared blackboard state accessible by all three permanent agents via `agentToAgent` protocol
- FR24: Each permanent agent can read and write to the blackboard asynchronously — no turn-taking, event-driven triggers only

#### Confidence Map
- FR25: Blackboard can maintain a per-spec-section confidence score (0-100%) indicating how well running software matches spec intent
- FR25a: QA Guardian can set and update confidence scores based on test evidence
- FR25b: Source of Truth can validate confidence scores against spec citations
- FR25c: Untested spec sections are marked as `NOT TESTED` on the confidence map
- FR25d: Confidence map drives QA Guardian test priority: lowest confidence first, untested second, re-verification on configurable decay schedule
- FR25e: Confidence map is visible in the dashboard as a real-time heatmap

#### Structured Concerns
- FR26: Any permanent agent can create a concern on the blackboard with: priority (HIGH/MED/LOW), description, and its initial position with evidence
- FR26a: Concerns follow a strict lifecycle: `open` → `investigating` → `consensus` → `resolved` OR `open` → `investigating` → `deadlock` → `escalated` → `resolved`
- FR26b: Concerns cannot regress or loop — they only move forward through the lifecycle
- FR26c: Each agent can post its position and evidence to any open concern asynchronously
- FR26d: When all three agents agree on a concern (consensus), the system takes action automatically (BMad Master creates corrective story, Source of Truth updates spec, etc.)
- FR26e: When agents cannot agree after investigation (deadlock), the concern is escalated to the user via the alert panel with full context from all three agents
- FR26f: Each agent uses all its tools (spec search, browser testing, git history, DB queries, dependency graphs) to support its position on concerns

#### Resolved Archive
- FR27: All resolved concerns are archived with: the decision, each agent's contributions, evidence, timestamp, and links to resulting actions (stories created, specs updated)
- FR27a: Resolved archive is searchable and viewable in the dashboard

#### Agent Loops
- FR28: Source of Truth runs its own event-driven loop: heartbeat → check /specs/ → read blackboard for concerns needing citations → proactive spec analysis → post findings
- FR28a: BMad Master runs its own event-driven loop: check execution queue → check proof inbox → read blackboard for consensus actions → post feasibility analysis → project health
- FR28b: QA Guardian runs its own event-driven loop: check new merges → read blackboard for concerns needing evidence → test lowest confidence areas → deep exploration → post results
- FR28c: Each agent sleeps until next trigger (heartbeat, new blackboard post, new proof, new merge) — no polling, no wasted tokens

### Alert-to-Execution Flow

- FR28a: When user responds to an alert, the response is routed to Source of Truth agent
- FR28a1: Source of Truth agent cross-references user response against all existing spec content before applying any changes
- FR28a2: If contradiction detected: Source of Truth creates a new solicitation showing the old spec, the new response, and asking user to confirm which wins — /specs/ is NOT updated until user resolves the contradiction
- FR28a3: If no contradiction: Source of Truth proceeds to update /specs/
- FR28b: Source of Truth agent can update the relevant /specs/ file(s) with new requirements derived from user response (only after contradiction check passes or user resolves conflict)
- FR28c: Source of Truth agent can generate an impact report from its own spec update (same change detection pipeline as external edits)
- FR28d: BMad Master can receive impact reports and run re-planning: create new stories, update existing stories, update PRD/architecture docs as needed
- FR28e: New stories from alert responses enter the same execution queue as all other stories — no special queue
- FR28f: New stories are tagged "injected" with a link to the originating alert for dashboard traceability
- FR28g: BMad Master can assign branches and trigger Lobster pipeline regeneration for injected stories
- FR28h: After injected stories are verified and merged, QA Guardian can re-test the affected area against prod to confirm the user's intent is now met

### Ephemeral Persona Containers

- FR29: System can spin up an OpenClaw container per persona assignment with SOUL.md, story file, architecture context, and git access to assigned branch
- FR30: Containers can execute their BMAD role: read files, write code, run commands, commit to assigned branch, communicate via agentToAgent
- FR31: Containers can log full reasoning chain, tool calls, file operations, and git diffs — persisted after termination
- FR32: Every ephemeral container must submit proof of completion to BMad Master before termination (git diffs, test output, screenshots, artifact hashes — whatever evidences the work)
- FR33: Containers cannot self-terminate — only BMad Master can free a container after verification passes
- FR34: Multiple instances of the same persona can run simultaneously on separate branches (e.g., 2 Dev containers for parallel epics)
- FR35: Containers can route ambiguity queries to Source of Truth agent or solicitation queue

### Verification Gate

- FR36: BMad Master can request spec citations from Source of Truth agent for any completed story/task
- FR37: BMad Master can spin up a QA Verifier container with spec citations, proof artifacts, and access to running dev environment
- FR38: QA Verifier can physically test every use case cited in the spec against running software using OpenClaw browser automation (Chromium CDP), shell commands, database queries, and API calls
- FR39: QA Verifier can navigate UI like a human user — click elements, fill forms, verify visual outputs, follow multi-step workflows
- FR40: QA Verifier can check database state to verify data effects of operations
- FR41: QA Verifier can hit API endpoints to verify responses match spec expectations
- FR42: QA Verifier can capture screenshots at each verification step as evidence
- FR43: QA Verifier can submit structured evidence report to BMad Master: pass/fail per use case with proof artifacts (screenshots, logs, DB query results, API responses)
- FR44: QA Verifier executes smartly: if a test path is blocked, skip it, flag it, test the next use case, come back later — never stuck on one failing path
- FR45: BMad Master can approve (container freed, PR created) or reject (new Dev container spins up to fix) based on QA Verifier evidence
- FR46: Verification gate has configurable timeout (default 5 minutes) — container force-terminated if proof not submitted within limit
- FR47: BMad Master validation has configurable timeout — best-effort accept with flag (YOLO) or solicitation (Supervised) if verification hangs
- FR48: No single container failure or verification failure can block the overall system pipeline

### Pipeline Translation

- FR49: Translator can convert BMAD story Markdown (with frontmatter) into executable Lobster pipeline YAML
- FR50: Translator can parse story dependencies and sequence pipeline steps (Dev → Proof → QA Verify → Approve/Reject → PR)
- FR51: Translator can regenerate affected pipelines when stories are created, modified, or obsoleted

### Continuous Assertion Loop

- FR52: QA Guardian can continuously compare running software behavior against full source of truth intent — holistic validation, not story-by-story
- FR53: QA Guardian can detect drift between running software and spec intent and raise it in the deliberation loop
- FR54: QA Guardian can run assertion against both dev and prod environments
- FR55: Assertion loop uses full QA capabilities: browser, DB, API, screenshots — hands-on testing of the complete running system

### Non-Blocking Solicitation

- FR56: System can queue questions to user via solicitation bar without blocking any workflow
- FR57: System can continue productive work on other tasks while solicitations are pending
- FR58: User can answer solicitations at any time via the dashboard solicitation bar
- FR59: Answers propagate to the requesting agent or context, triggering appropriate follow-up actions
- FR60: In YOLO mode, system can make best-effort decisions on pending solicitations after configurable timeout
- FR61: Solicitations from the deliberation loop (no consensus) include full context from all three permanent agents

### Git & GitHub Integration

- FR62: Users can configure GitHub remote URL via dashboard Config tab
- FR63: Every Dev container works on an assigned branch (`story/{id}` or `epic/{id}`) — never directly on main
- FR64: `main` branch is sacred: only QA Verifier-approved code merges via PR
- FR65: BMad Master can create PRs via gh CLI after QA Verifier approval
- FR66: BMad Master owns merge order based on dependency graph and merges in correct sequence
- FR67: System can detect and handle merge conflicts pre-merge — BMad Master coordinates resolution or re-sequences
- FR68: System can trigger GitHub Actions for production deployment on merge to main
- FR69: System can manage .gitignore files automatically based on project needs
- FR70: Source tracking, commit messages, and branch naming follow configurable conventions

### Operating Modes

- FR71: System can operate in Supervised mode with Lobster approval gates at defined transitions
- FR72: System can operate in YOLO mode with all gates auto-approved and best-effort decisions logged
- FR73: Users can switch modes at any time via dashboard with immediate effect on next pipeline step

### Admin Dashboard — Core Layout

#### Left Panel: Document Explorer

- FR74: Dashboard can render /specs/ file browser with last-modified timestamps, change indicators since last Source of Truth processing, inline Markdown editing with live preview, and drag-and-drop file upload
- FR75: Dashboard can render /docs/ artifact viewer (read-only) showing all BMAD artifacts with authoring agent, timestamp, and story status (drafted, in-dev, in-review, verifying, validated, done, obsolete)
- FR76: Stories created from mid-flight spec changes are tagged "injected" with link to triggering change

#### Center Panel: Live System Map

- FR77: Dashboard can display a live node-graph (React Flow) showing every active OpenClaw instance as a card/node
- FR78: The three permanent agent nodes (Source of Truth, BMad Master, QA Guardian) display persistently at the top, visually connected via the shared blackboard. Blackboard activity pulses along the connections.
- FR79: Execution worker nodes appear and disappear as containers spin up and terminate, positioned by story dependency. QA Verifier nodes visually distinct from Dev/QA nodes
- FR80: Animated directional flow lines between nodes labeled with current actions ("Story 2.1 assigned", "Verification: testing use case 3/7", "Concern #12: checkout flow drift")
- FR81: Each node card displays: persona name and icon, current status (idle, thinking, executing, verifying, blackboard-active, waiting-for-approval, blocked), assigned story/task, assigned branch, mini activity indicator (token consumption, elapsed time)
- FR82: Clicking any node opens the Detail Drawer. Clicking any flow line shows the full exchange.

#### Right Panel: Detail Drawer

- FR83: Worker node selected: full internal log — current thinking, prompt received, files being read/written, git diffs, shell commands. Real-time streaming. Shows assigned story, branch, and injected architecture context
- FR84: QA Verifier node selected: live verification progress — current use case being tested, screenshots taken, DB queries executed, pass/fail status per use case, overall verdict progress
- FR85: QA Guardian node selected: current holistic validation state — what it's testing, latest evidence, current deliberation topics, drift detections
- FR86: Flow line selected: full exchange — question asked, response given, spec file cited, timestamp, latency
- FR87: Source of Truth node selected: two tabs — (1) Watch Log: chronological spec changes, impact analyses, BMad Master actions. (2) Q&A History: every agent query, answer with citation, pending/resolved escalations
- FR88: BMad Master node selected: current workflow phase, story dependency graph, parallelization plan, branch status, merge queue, blocked stories. Visual rendering of bmm-workflow-status.yaml

#### Blackboard Feed

- FR89: Persistent real-time feed showing all blackboard activity from the three permanent agents
- FR90: Each post tagged with agent icon, timestamped, showing: concern updates, confidence map changes, evidence submissions, consensus/deadlock transitions
- FR91: User can scroll back through full blackboard history
- FR92: Concerns color-coded by lifecycle status: `open` (yellow), `investigating` (blue), `consensus` (green), `deadlock/escalated` (red), `resolved` (grey)

#### Confidence Map View

- FR92a: Visual heatmap showing every spec section with its confidence score (0-100%)
- FR92b: Color gradient: green (>80%), yellow (50-80%), red (<50%), grey (NOT TESTED)
- FR92c: Clicking any section shows: last test date, QA Guardian evidence, Source of Truth citation, linked stories
- FR92d: Untested sections prominently highlighted to show coverage gaps
- FR92e: Overall system confidence score (weighted average) displayed prominently

#### Concerns Board

- FR92f: List of all open/investigating concerns with priority, status, and each agent's latest position
- FR92g: Each concern expandable to show full history: all agent posts, evidence attachments, lifecycle transitions
- FR92h: Deadlocked concerns visually flagged with "Needs Your Input" indicator
- FR92i: Resolved concerns viewable in archive with full decision trail

#### Alert Panel

- FR93: When a concern reaches `deadlock` status, the alert panel activates with full context
- FR94: Each alert includes: Source of Truth's spec citations, QA Guardian's test evidence (screenshots, logs, measurements), BMad Master's feasibility analysis and resource impact
- FR95: User can respond to alerts with decisions that propagate back to the blackboard (Source of Truth updates specs, BMad Master creates stories)
- FR96: Resolved alerts archived in the Resolved Archive with the decision, reasoning, and resulting actions

#### Solicitation Bar

- FR97: Persistent UI bar showing all pending questions from the system to the user (from individual agents and from deliberation escalations)
- FR98: Each solicitation shows: asking agent(s), question context, priority, timestamp, and whether system made a best-effort decision while waiting
- FR99: User can answer, dismiss, or defer solicitations directly from the bar

#### Config Tab

- FR100: Config tab allows setting GitHub remote URL and authentication
- FR101: Config tab allows configuring dev and prod environment details (hosting, database, runtime, domain, deployment method)
- FR102: Config tab allows setting model tier preferences and budget caps
- FR103: Config tab allows configuring heartbeat interval, max concurrent containers, verification timeout, deliberation loop frequency, and other system parameters

### Admin Dashboard — Secondary Views

- FR104: Timeline View: horizontal chronological timeline of all system events (spec changes, container spin-ups/downs, verification results, blackboard decisions, deployments, solicitations, human interventions). Filterable by agent, story, event type
- FR105: Story Board View: Kanban columns (Backlog → In Dev → Verifying → In Review → Validated → Done → Obsolete). Each card shows assigned container, branch, verification status, progress, blockers. Injected stories tagged
- FR106: Cost and Resources View: token consumption per agent per model, container uptime, running API cost total, estimated remaining cost, model tier breakdown
- FR107: YOLO Review Queue: all best-effort decisions with full context (question, asking agent, context, decision, confidence). User can mark "accepted" or "override"
- FR108: Verification Evidence View: QA Verifier runs with screenshots, browser interaction logs, DB query results, API responses, pass/fail per use case, linked to stories and spec citations

### Admin Dashboard — Controls

- FR109: Mode toggle: switch YOLO/Supervised at any time with visible indicator
- FR110: Approval gates: banner when pipeline awaits approval (Supervised). Approve/Reject/Inspect buttons
- FR111: Pause/Resume: per-container and global. Pause a specific worker or the entire system
- FR112: Stop with state persistence: full system stop that saves all container states, pipeline positions, pending solicitations, blackboard state (confidence map, open concerns, agent loop positions), verification progress
- FR113: Resume from stop: rebuild system from persisted state, containers resume from checkpoints, pipelines resume from last completed step, blackboard restored (confidence map, open concerns), agent loops resume from last trigger point, verification resumes from last tested use case

### Historical Reasoning & Logging

- FR114: All container reasoning (prompts, thinking, tool calls, file ops, git diffs, verification evidence) persisted after container termination
- FR115: Full blackboard history persisted and searchable — confidence map changes, concern lifecycle transitions, agent posts, resolved archive
- FR116: Dashboard can load full historical reasoning for any terminated container from Timeline view
- FR117: Historical reasoning is searchable by agent, story, time range, and content
- FR118: System maintains full audit trail of every system event, decision, blackboard concern lifecycle transition, verification result, and state change

### Reporting

- FR119: System can generate coverage map linking spec requirements → stories → code → verification evidence → E2E results
- FR120: System can generate assertion report from confidence map showing current confidence level per spec section with evidence links
- FR121: System can generate cost report with token usage per agent per model and total API spend

## Non-Functional Requirements

### Performance

- NFR1: Source of Truth heartbeat cycle (detect + index) completes in under 10 seconds for up to 50 spec files
- NFR2: Impact analysis for a single spec change completes in under 30 seconds
- NFR3: Dashboard node-graph renders initial state in under 3 seconds with up to 20 active nodes
- NFR4: WebSocket state updates propagate to dashboard within 2 seconds
- NFR5: Container spin-up to first tool execution in under 10 seconds
- NFR6: E2E browser test actions execute with under 2 second latency per interaction step
- NFR7: Historical reasoning for terminated containers loads in under 5 seconds

### Security

- NFR8: All inter-agent communication flows through Gateway WebSocket with session authentication
- NFR9: Worker containers run with least-privilege: isolated filesystem, configurable network, no host access beyond project directories
- NFR10: Git credentials and API tokens stored securely, not accessible cross-container
- NFR11: Dashboard authentication required (basic auth minimum for MVP)
- NFR12: yolo-decisions.json and escalations.json not accessible from worker containers

### Scalability

- NFR13: System supports up to 50 files in /specs/ with full-text context injection
- NFR14: System supports up to 8 concurrent execution worker containers (configurable)
- NFR15: System supports projects with up to 100 stories across multiple epics
- NFR16: Dashboard remains responsive (60fps) with up to 30 simultaneous active nodes
- NFR17: Historical reasoning storage supports 30+ days of continuous operation

### Reliability

- NFR18: Source of Truth agent recovers from crash and rebuilds spec-index.json from filesystem without data loss
- NFR19: Worker container failure does not affect other running workers or ongoing verifications
- NFR20: Lobster pipelines resume from last completed step after system restart (resume tokens)
- NFR21: Full system stop and resume preserves 100% of state — no work lost, verification resumes from last tested use case
- NFR22: bmm-workflow-status.yaml remains consistent even if status hook fails (idempotent updates)
- NFR23: Git operations are atomic — partial commits or pushes cannot corrupt repository state
- NFR24: QA Verifier failure on one use case does not block testing of remaining use cases (smart skip-and-continue)
- NFR25: No single container or verification failure can block the overall system pipeline — BMad Master always has a path forward (retry, replace, flag, solicit)
- NFR26: Blackboard continues functioning even if one permanent agent is temporarily unresponsive — remaining two continue posting and flag the gap
- NFR27: Blackboard feed renders in real-time with under 1 second latency from agent post to UI display
- NFR27a: Confidence map updates reflect in dashboard within 2 seconds of QA Guardian posting new scores
- NFR27b: Concern lifecycle transitions are atomic — no partial state visible to other agents or dashboard

### Integration

- NFR28: System integrates with OpenClaw Gateway WebSocket (ws://127.0.0.1:18789) without Gateway source modifications
- NFR29: System uses standard BMAD V6 agent definitions without BMAD source modifications
- NFR30: System uses Lobster YAML pipeline format without Lobster engine modifications
- NFR31: System integrates with GitHub via gh CLI for PRs, Actions, and repository management
- NFR32: All integration components are stateless and idempotently re-runnable
- NFR33: Inter-agent communication uses OpenClaw's native `agentToAgent` and `sessions_send` — no custom communication protocol built
