---
stepsCompleted:
  - step-01-inventory
  - step-02-coverage-map
  - step-03-epic-list
  - step-04-stories
inputDocuments:
  - "prd.md"
  - "architecture.md"
  - "ux-design.md"
workflowType: epics
status: complete
completedAt: '2026-03-21'
---

# AutoKDA - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for AutoKDA, decomposing the requirements from the PRD, UX Design, and Architecture into implementable stories. Every functional requirement (FR1-FR121), non-functional requirement (NFR1-NFR33), and UX design requirement is mapped to at least one story with testable Given/When/Then acceptance criteria.

---

## Requirements Inventory

### Functional Requirements

- FR1: System can validate /specs/ folder completeness on startup
- FR2: System can detect absence of dev/prod environment configuration
- FR3: System can prompt user for environment details via solicitation bar
- FR4: System can persist environment configuration
- FR5: Source of Truth agent can index all /specs/ files with SHA-256 hashes
- FR6: Source of Truth agent can detect file additions, modifications, deletions via heartbeat
- FR7: Source of Truth agent can generate structured impact reports
- FR8: Source of Truth agent can answer queries with file/section/paragraph citations
- FR9: Source of Truth agent can make best-effort decisions (YOLO mode)
- FR10: Source of Truth agent can detect conflicts between spec documents
- FR11: Source of Truth agent can proactively analyze spec quality
- FR11a: Source of Truth agent can cross-reference across all spec files
- FR11b: Source of Truth agent can detect spec coverage vs implementation coverage
- FR11c: Source of Truth agent owns /specs/ exclusively
- FR11d: Before applying user response, cross-reference against ALL existing spec content
- FR11e: Flag contradiction between user response and existing spec
- FR11f: Never silently overwrite conflicting spec content
- FR11g: Detect direct user edits that contradict other spec files
- FR11h: All contradiction resolutions logged in Resolved Archive
- FR12: BMad Master can receive spec instructions and route to persona containers
- FR13: BMad Master can orchestrate all 4 BMAD phases
- FR14: BMad Master can manage parallel epic execution
- FR15: BMad Master can generate delta stories and obsolete existing stories
- FR16: BMad Master can coordinate git branch strategy
- FR17: BMad Master can track workflow progress via bmm-workflow-status.yaml
- FR17a: BMad Master can track project health
- FR17b: BMad Master can manage resource allocation
- FR17c: BMad Master owns /docs/ exclusively for writes
- FR17d: BMad Master can prioritize execution queue
- FR18: QA Guardian can continuously validate entire running system
- FR19: QA Guardian can use full OpenClaw capabilities
- FR20: QA Guardian can detect integration gaps and cross-feature inconsistencies
- FR21: QA Guardian can request spec citations via deliberation loop
- FR22: QA Guardian can compare observed behavior against spec intent
- FR22a: QA Guardian can prioritize testing based on story priority
- FR22b: QA Guardian can instruct ephemeral QA Verifiers
- FR22c: QA Guardian can monitor test coverage gaps
- FR22d: QA Guardian can track regressions
- FR22e: QA Guardian can maintain living test knowledge
- FR22f: QA Guardian can run deep exploration testing when idle
- FR22g: QA Guardian never modifies code or /specs/
- FR23: System can maintain persistent shared blackboard
- FR24: Each permanent agent can read/write blackboard asynchronously
- FR25: Blackboard can maintain per-spec-section confidence score
- FR25a: QA Guardian can set and update confidence scores
- FR25b: Source of Truth can validate confidence scores
- FR25c: Untested sections marked NOT TESTED
- FR25d: Confidence map drives QA Guardian test priority
- FR25e: Confidence map visible in dashboard as heatmap
- FR26: Any permanent agent can create a concern on blackboard
- FR26a: Concerns follow strict lifecycle
- FR26b: Concerns cannot regress or loop
- FR26c: Each agent can post position and evidence asynchronously
- FR26d: Consensus triggers automatic action
- FR26e: Deadlock escalates to user via alert panel
- FR26f: Each agent uses all tools to support position
- FR27: Resolved concerns archived with full audit trail
- FR27a: Resolved archive searchable and viewable in dashboard
- FR28: Source of Truth event-driven loop
- FR28a: BMad Master event-driven loop
- FR28a1: Source of Truth cross-references user response before applying
- FR28a2: Contradiction detected creates new solicitation
- FR28a3: No contradiction proceeds to update /specs/
- FR28b: QA Guardian event-driven loop
- FR28c: Agents sleep until next trigger
- FR28d: BMad Master can receive impact reports and re-plan
- FR28e: New stories from alert responses enter same execution queue
- FR28f: New stories tagged "injected" with link to originating alert
- FR28g: BMad Master can assign branches and trigger pipeline regeneration
- FR28h: QA Guardian re-tests affected area after injected stories merged
- FR29: System can spin up OpenClaw container per persona
- FR30: Containers can execute BMAD role
- FR31: Containers can log full reasoning chain
- FR32: Every container must submit proof of completion
- FR33: Containers cannot self-terminate
- FR34: Multiple instances of same persona can run simultaneously
- FR35: Containers can route ambiguity to Source of Truth or solicitation
- FR36: BMad Master can request spec citations for completed story
- FR37: BMad Master can spin up QA Verifier container
- FR38: QA Verifier can physically test every use case
- FR39: QA Verifier can navigate UI like a human
- FR40: QA Verifier can check database state
- FR41: QA Verifier can hit API endpoints
- FR42: QA Verifier can capture screenshots
- FR43: QA Verifier can submit structured evidence report
- FR44: QA Verifier smart execution (skip blocked, come back later)
- FR45: BMad Master can approve or reject based on evidence
- FR46: Verification timeout (default 5 min)
- FR47: BMad Master validation timeout with fallback
- FR48: No single failure blocks system pipeline
- FR49: Translator can convert BMAD story to Lobster pipeline YAML
- FR50: Translator can parse dependencies and sequence steps
- FR51: Translator can regenerate pipelines on story changes
- FR52: QA Guardian can continuously compare running software against spec
- FR53: QA Guardian can detect drift and raise in deliberation loop
- FR54: QA Guardian can assert against dev and prod environments
- FR55: Assertion loop uses full QA capabilities
- FR56: System can queue questions without blocking workflow
- FR57: System can continue productive work while solicitations pending
- FR58: User can answer solicitations at any time
- FR59: Answers propagate to requesting agent
- FR60: YOLO mode best-effort decisions after timeout
- FR61: Solicitations from deliberation include full context
- FR62: Users can configure GitHub remote URL via Config tab
- FR63: Every Dev container works on assigned branch
- FR64: Main branch sacred — only QA Verifier-approved code merges
- FR65: BMad Master can create PRs via gh CLI
- FR66: BMad Master owns merge order based on dependency graph
- FR67: System can detect and handle merge conflicts
- FR68: System can trigger GitHub Actions on merge to main
- FR69: System can manage .gitignore files automatically
- FR70: Source tracking follows configurable conventions
- FR71: System can operate in Supervised mode
- FR72: System can operate in YOLO mode
- FR73: Users can switch modes at any time
- FR74: Dashboard /specs/ browser with editing and drag-drop
- FR75: Dashboard /docs/ viewer with status badges
- FR76: Injected stories tagged with link to triggering change
- FR77: Dashboard live node-graph (React Flow)
- FR78: Three permanent nodes with blackboard visualization
- FR79: Ephemeral nodes appear/disappear with lifecycle
- FR80: Animated directional flow lines
- FR81: Node card displays persona, status, story, branch, metrics
- FR82: Clicking node opens Detail Drawer, clicking flow line shows exchange
- FR83: Worker detail drawer with live reasoning stream
- FR84: QA Verifier detail with use case progress
- FR85: QA Guardian detail with holistic validation state
- FR86: Flow line detail with full exchange
- FR87: Source of Truth detail with Watch Log and Q&A History
- FR88: BMad Master detail with workflow, deps, merges, queue
- FR89: Persistent real-time blackboard feed
- FR90: Agent-tagged timestamped posts
- FR91: Scrollable blackboard history
- FR92: Concern color-coding by lifecycle status
- FR92a: Confidence heatmap view
- FR92b: Color gradient for confidence levels
- FR92c: Section drill-down with evidence and citations
- FR92d: Untested sections highlighted
- FR92e: Overall system confidence score
- FR92f: Concerns list with priority and status
- FR92g: Expandable concern history
- FR92h: Deadlocked concerns flagged "Needs Your Input"
- FR92i: Resolved concerns viewable in archive
- FR93: Alert panel activates on deadlock
- FR94: Alert includes all three agents' context
- FR95: User response propagates to blackboard
- FR96: Resolved alerts archived
- FR97: Persistent solicitation bar
- FR98: Solicitation metadata (agent, context, priority, timestamp)
- FR99: User can answer, dismiss, or defer
- FR100: Config tab GitHub remote and auth
- FR101: Config tab dev/prod environment details
- FR102: Config tab model tier preferences and budget caps
- FR103: Config tab system parameters
- FR104: Timeline view with filterable events
- FR105: Story Board Kanban view
- FR106: Cost and Resources view
- FR107: YOLO Review Queue
- FR108: Verification Evidence view
- FR109: Mode toggle YOLO/Supervised
- FR110: Approval gates banner
- FR111: Pause/Resume per-container and global
- FR112: Stop with state persistence
- FR113: Resume from stop
- FR114: Container reasoning persisted after termination
- FR115: Blackboard history persisted and searchable
- FR116: Dashboard can load historical reasoning for terminated containers
- FR117: Historical reasoning searchable by agent, story, time range
- FR118: Full audit trail of every system event
- FR119: Coverage map report
- FR120: Assertion report from confidence map
- FR121: Cost report with token usage

### Non-Functional Requirements

- NFR1: Source of Truth heartbeat cycle under 10 seconds for 50 files
- NFR2: Impact analysis under 30 seconds
- NFR3: Dashboard initial render under 3 seconds with 20 nodes
- NFR4: WebSocket updates propagate within 2 seconds
- NFR5: Container spin-up to first tool execution under 10 seconds
- NFR6: E2E browser test actions under 2 second latency per step
- NFR7: Historical reasoning loads under 5 seconds
- NFR8: Inter-agent communication through Gateway WebSocket with session auth
- NFR9: Worker containers least-privilege isolation
- NFR10: Git credentials and API tokens stored securely
- NFR11: Dashboard authentication required
- NFR12: yolo-decisions.json and escalations.json not accessible from workers
- NFR13: System supports up to 50 files in /specs/
- NFR14: System supports up to 8 concurrent containers
- NFR15: System supports up to 100 stories
- NFR16: Dashboard 60fps with 30 active nodes
- NFR17: Historical storage supports 30+ days
- NFR18: Source of Truth crash recovery
- NFR19: Worker failure does not affect other workers
- NFR20: Lobster pipelines resume from last completed step
- NFR21: Stop/resume preserves 100% state
- NFR22: bmm-workflow-status.yaml consistent on hook failure
- NFR23: Git operations atomic
- NFR24: QA Verifier smart skip-and-continue
- NFR25: No single failure blocks pipeline
- NFR26: Blackboard continues if one agent unresponsive
- NFR27: Blackboard feed real-time under 1 second
- NFR27a: Confidence map updates within 2 seconds
- NFR27b: Concern lifecycle transitions atomic
- NFR28: Integrates with OpenClaw Gateway without modifications
- NFR29: Uses standard BMAD V6 agent definitions
- NFR30: Uses Lobster YAML without modifications
- NFR31: Integrates with GitHub via gh CLI
- NFR32: Integration components stateless and idempotent
- NFR33: Uses OpenClaw native agentToAgent and sessions_send

### Additional Requirements

- AR1: File system as primary data store (no external database)
- AR2: .system/ directory for all system state files
- AR3: Story frontmatter schema (id, epic, status, branch, persona, dependencies, injected, spec_sections)
- AR4: Container state schema (id, persona, story, branch, model_tier, status, tokens, checkpoint)
- AR5: System snapshot schema for stop/resume
- AR6: WebSocket message schema for dashboard communication
- AR7: Lobster pipeline YAML structure for story-to-pipeline translation
- AR8: Data boundary enforcement via container mount configuration
- AR9: Consistency rules (CR1-CR8) from architecture document
- AR10: Startup sequence (Gateway -> permanent agents -> wizard -> BMAD pipeline)
- AR11: Dark mode only for dashboard
- AR12: WCAG 2.1 AA compliance targets

### UX Design Requirements

- UX1: Three-panel layout with CSS Grid (left 250-350px, center flex, right 380-500px)
- UX2: Global shell with 48px top bar + 40px tab bar + 48px solicitation bar
- UX3: Tab-based view switching (Dashboard, Confidence, Concerns, Stories, Timeline, Cost, YOLO Queue, Evidence, Config)
- UX4: Dark mode color palette (Grey-950 background, agent-specific colors)
- UX5: Typography system (Inter for UI, JetBrains Mono for code)
- UX6: 4px spacing grid
- UX7: Card component tokens (Grey-900 bg, 1px Grey-700 border, rounded-lg)
- UX8: Status indicator animations (idle, thinking, executing, verifying, etc.)
- UX9: Node appear/terminate animations (300ms/500ms)
- UX10: Flow line pulse animation (SVG dash-offset)
- UX11: Blackboard glow animation per system health
- UX12: Responsive breakpoints (Full >= 1440px, Standard 1280-1439, Compact 1024-1279, Narrow < 1024)
- UX13: Panel collapse behavior at breakpoints
- UX14: Keyboard shortcuts (1-9 tabs, Esc, Space, /, ?)
- UX15: Screen reader support (aria-labels, aria-live, role attributes)
- UX16: Reduced motion support (prefers-reduced-motion)
- UX17: Semantic HTML structure
- UX18: Click-to-drill-down interaction model
- UX19: Historical reasoning navigation from Timeline view
- UX20: Stop/resume UI states and transitions

---

## FR Coverage Map

| FR | Epic | Stories |
|---|---|---|
| FR1 | Epic 1 | 1.2 |
| FR2 | Epic 1 | 1.2 |
| FR3 | Epic 1 | 1.3 |
| FR4 | Epic 1 | 1.3 |
| FR5 | Epic 1 | 1.4 |
| FR6 | Epic 1 | 1.4 |
| FR7 | Epic 2 | 2.2 |
| FR8 | Epic 2 | 2.1 |
| FR9 | Epic 2 | 2.3 |
| FR10 | Epic 2 | 2.4 |
| FR11 | Epic 2 | 2.4 |
| FR11a | Epic 2 | 2.4 |
| FR11b | Epic 2 | 2.5 |
| FR11c | Epic 2 | 2.1 |
| FR11d | Epic 2 | 2.6 |
| FR11e | Epic 2 | 2.6 |
| FR11f | Epic 2 | 2.6 |
| FR11g | Epic 2 | 2.7 |
| FR11h | Epic 2 | 2.7 |
| FR12 | Epic 3 | 3.1 |
| FR13 | Epic 3 | 3.2 |
| FR14 | Epic 3 | 3.4 |
| FR15 | Epic 3 | 3.5 |
| FR16 | Epic 3 | 3.4 |
| FR17 | Epic 3 | 3.3 |
| FR17a | Epic 3 | 3.6 |
| FR17b | Epic 3 | 3.6 |
| FR17c | Epic 3 | 3.1 |
| FR17d | Epic 3 | 3.4 |
| FR18 | Epic 5 | 5.1 |
| FR19 | Epic 5 | 5.1 |
| FR20 | Epic 5 | 5.3 |
| FR21 | Epic 5 | 5.2 |
| FR22 | Epic 5 | 5.1 |
| FR22a | Epic 5 | 5.4 |
| FR22b | Epic 5 | 5.4 |
| FR22c | Epic 5 | 5.5 |
| FR22d | Epic 5 | 5.5 |
| FR22e | Epic 5 | 5.5 |
| FR22f | Epic 5 | 5.6 |
| FR22g | Epic 5 | 5.1 |
| FR23 | Epic 4 | 4.1 |
| FR24 | Epic 4 | 4.1 |
| FR25 | Epic 4 | 4.2 |
| FR25a | Epic 4 | 4.2 |
| FR25b | Epic 4 | 4.2 |
| FR25c | Epic 4 | 4.2 |
| FR25d | Epic 4 | 4.2 |
| FR25e | Epic 12 | 12.1 |
| FR26 | Epic 4 | 4.3 |
| FR26a | Epic 4 | 4.3 |
| FR26b | Epic 4 | 4.3 |
| FR26c | Epic 4 | 4.3 |
| FR26d | Epic 4 | 4.4 |
| FR26e | Epic 4 | 4.4 |
| FR26f | Epic 4 | 4.3 |
| FR27 | Epic 4 | 4.5 |
| FR27a | Epic 4 | 4.5 |
| FR28 | Epic 4 | 4.6 |
| FR28a | Epic 4 | 4.6 |
| FR28a1 | Epic 10 | 10.4 |
| FR28a2 | Epic 10 | 10.4 |
| FR28a3 | Epic 10 | 10.4 |
| FR28b | Epic 4 | 4.6 |
| FR28c | Epic 4 | 4.6 |
| FR28d | Epic 10 | 10.5 |
| FR28e | Epic 10 | 10.5 |
| FR28f | Epic 10 | 10.5 |
| FR28g | Epic 10 | 10.5 |
| FR28h | Epic 10 | 10.5 |
| FR29 | Epic 3 | 3.1 |
| FR30 | Epic 3 | 3.1 |
| FR31 | Epic 3 | 3.7 |
| FR32 | Epic 3 | 3.7 |
| FR33 | Epic 3 | 3.7 |
| FR34 | Epic 3 | 3.4 |
| FR35 | Epic 3 | 3.1 |
| FR36 | Epic 6 | 6.1 |
| FR37 | Epic 6 | 6.2 |
| FR38 | Epic 6 | 6.3 |
| FR39 | Epic 6 | 6.3 |
| FR40 | Epic 6 | 6.3 |
| FR41 | Epic 6 | 6.3 |
| FR42 | Epic 6 | 6.3 |
| FR43 | Epic 6 | 6.4 |
| FR44 | Epic 6 | 6.5 |
| FR45 | Epic 6 | 6.6 |
| FR46 | Epic 6 | 6.7 |
| FR47 | Epic 6 | 6.7 |
| FR48 | Epic 6 | 6.7 |
| FR49 | Epic 7 | 7.1 |
| FR50 | Epic 7 | 7.1 |
| FR51 | Epic 7 | 7.2 |
| FR52 | Epic 9 | 9.1 |
| FR53 | Epic 9 | 9.2 |
| FR54 | Epic 9 | 9.3 |
| FR55 | Epic 9 | 9.1 |
| FR56 | Epic 10 | 10.1 |
| FR57 | Epic 10 | 10.1 |
| FR58 | Epic 10 | 10.2 |
| FR59 | Epic 10 | 10.2 |
| FR60 | Epic 10 | 10.3 |
| FR61 | Epic 10 | 10.3 |
| FR62 | Epic 8 | 8.1 |
| FR63 | Epic 8 | 8.2 |
| FR64 | Epic 8 | 8.2 |
| FR65 | Epic 8 | 8.3 |
| FR66 | Epic 8 | 8.4 |
| FR67 | Epic 8 | 8.4 |
| FR68 | Epic 8 | 8.5 |
| FR69 | Epic 8 | 8.6 |
| FR70 | Epic 8 | 8.6 |
| FR71 | Epic 15 | 15.1 |
| FR72 | Epic 15 | 15.2 |
| FR73 | Epic 15 | 15.3 |
| FR74 | Epic 11 | 11.1 |
| FR75 | Epic 11 | 11.2 |
| FR76 | Epic 11 | 11.2 |
| FR77 | Epic 11 | 11.3 |
| FR78 | Epic 11 | 11.3 |
| FR79 | Epic 11 | 11.4 |
| FR80 | Epic 11 | 11.4 |
| FR81 | Epic 11 | 11.4 |
| FR82 | Epic 11 | 11.5 |
| FR83 | Epic 11 | 11.5 |
| FR84 | Epic 11 | 11.6 |
| FR85 | Epic 11 | 11.6 |
| FR86 | Epic 11 | 11.5 |
| FR87 | Epic 11 | 11.6 |
| FR88 | Epic 11 | 11.6 |
| FR89 | Epic 12 | 12.2 |
| FR90 | Epic 12 | 12.2 |
| FR91 | Epic 12 | 12.2 |
| FR92 | Epic 12 | 12.2 |
| FR92a | Epic 12 | 12.1 |
| FR92b | Epic 12 | 12.1 |
| FR92c | Epic 12 | 12.1 |
| FR92d | Epic 12 | 12.1 |
| FR92e | Epic 12 | 12.1 |
| FR92f | Epic 12 | 12.3 |
| FR92g | Epic 12 | 12.3 |
| FR92h | Epic 12 | 12.3 |
| FR92i | Epic 12 | 12.3 |
| FR93 | Epic 12 | 12.4 |
| FR94 | Epic 12 | 12.4 |
| FR95 | Epic 12 | 12.4 |
| FR96 | Epic 12 | 12.4 |
| FR97 | Epic 10 | 10.1, 10.2 |
| FR98 | Epic 10 | 10.1 |
| FR99 | Epic 10 | 10.2 |
| FR100 | Epic 1 | 1.5 |
| FR101 | Epic 1 | 1.5 |
| FR102 | Epic 1 | 1.5 |
| FR103 | Epic 1 | 1.5 |
| FR104 | Epic 13 | 13.1 |
| FR105 | Epic 13 | 13.2 |
| FR106 | Epic 13 | 13.3 |
| FR107 | Epic 13 | 13.4 |
| FR108 | Epic 13 | 13.5 |
| FR109 | Epic 15 | 15.3 |
| FR110 | Epic 15 | 15.1 |
| FR111 | Epic 15 | 15.4 |
| FR112 | Epic 15 | 15.5 |
| FR113 | Epic 15 | 15.6 |
| FR114 | Epic 14 | 14.1 |
| FR115 | Epic 14 | 14.2 |
| FR116 | Epic 14 | 14.3 |
| FR117 | Epic 14 | 14.4 |
| FR118 | Epic 14 | 14.2 |
| FR119 | Epic 14 | 14.5 |
| FR120 | Epic 14 | 14.6 |
| FR121 | Epic 14 | 14.7 |

---

## Epic List

| Epic | Title | Goal |
|---|---|---|
| 1 | Project Foundation & Initial Wizard | Establish the OpenClaw Gateway, /specs/ folder structure, Source of Truth basic indexing, initial wizard, and Config tab so the system can start up and begin processing specs |
| 2 | Source of Truth Agent — Full Capabilities | Enable the Source of Truth agent to watch specs, generate impact reports, answer queries, make YOLO decisions, detect contradictions, and perform proactive analysis |
| 3 | BMad Master — Orchestration Engine | Enable BMad Master to orchestrate all 4 BMAD phases, manage ephemeral container lifecycle, handle parallel execution, and maintain the execution queue |
| 4 | Shared Blackboard & Deliberation | Implement the persistent shared blackboard with confidence map, structured concerns, resolved archive, and independent event-driven agent loops |
| 5 | QA Guardian — Continuous Validation | Enable the persistent QA Guardian to perform holistic system validation, instruct QA Verifiers, track coverage, detect regressions, and run deep exploration testing |
| 6 | Verification Gate & QA Verifier | Implement the proof submission protocol, QA Verifier container with physical testing capabilities, evidence reports, approve/reject flow, and anti-blocking guarantees |
| 7 | Pipeline Translation & Integration Layer | Build the BMAD-to-Lobster translator, persona mapper, status sync hook, and container config generator |
| 8 | Git & GitHub Integration | Implement mandatory branching, PR flow, merge strategy, GitHub Actions integration, and .gitignore management |
| 9 | Continuous Assertion & E2E Testing | Implement the continuous assertion loop, drift detection, browser automation testing, and dev/prod environment validation |
| 10 | Non-Blocking Solicitation & Alert System | Implement the solicitation queue, alert panel for deadlock escalation, alert-to-execution flow, and contradiction handling |
| 11 | Admin Dashboard — Core Layout | Build the three-panel layout with document explorer, live system map (React Flow), detail drawer, and WebSocket connection |
| 12 | Admin Dashboard — Blackboard UI | Build the blackboard feed, confidence map view, concerns board, and alert panel UI |
| 13 | Admin Dashboard — Secondary Views & Controls | Build timeline, story board kanban, cost/resources, YOLO queue, verification evidence views |
| 14 | Historical Reasoning & Reporting | Implement persistent logging, historical reasoning retrieval, searchable audit trail, and coverage/assertion/cost reports |
| 15 | Operating Modes & System Lifecycle | Implement supervised/YOLO modes, mode switching, pause/resume, stop with state persistence, and resume from stop |

---

## Epic 1: Project Foundation & Initial Wizard

Establish the OpenClaw Gateway runtime, /specs/ folder structure, Source of Truth agent basic indexing, initial wizard flow, and Config tab so the system can start up, validate prerequisites, and begin the BMAD pipeline.

### Story 1.1: OpenClaw Gateway Setup & Project Structure

As a developer,
I want the OpenClaw Gateway to start and expose its WebSocket endpoint with the standard project folder structure created,
So that all agents and the dashboard have a runtime platform to connect to.

**Acceptance Criteria:**

**Given** the project directory exists with no prior setup
**When** the system initialization script runs
**Then** the OpenClaw Gateway starts on `ws://127.0.0.1:18789`
**And** the following directories are created if missing: `/specs/`, `/docs/`, `/docs/stories/`, `/docs/epics/`, `/src/`, `/tests/`, `.bmad/personas/`, `.openclaw/`, `.openclaw/configs/`, `.openclaw/pipelines/`, `.system/`, `.system/blackboard/`, `.system/containers/active/`, `.system/containers/history/`, `.system/evidence/`, `.system/solicitations/`, `.system/state/`
**And** `.gitignore` is created/updated to exclude `.system/` directory
**And** the Gateway WebSocket accepts connections from the dashboard [NFR28]
**And** no OpenClaw Gateway source code is modified [NFR28]

---

### Story 1.2: Initial Wizard — Spec Validation & Environment Detection

As a user,
I want the system to validate that /specs/ has content and that environment configuration exists on startup,
So that the system does not begin building without the required inputs.

**Acceptance Criteria:**

**Given** the OpenClaw Gateway is running and the Source of Truth agent starts
**When** the system performs initial startup validation
**Then** the Source of Truth agent scans /specs/ for files and reports completeness status [FR1]
**And** the system checks for dev environment configuration and reports if absent [FR2]
**And** the system checks for prod environment configuration and reports if absent [FR2]
**And** if /specs/ is empty, the system reports "No specification files found in /specs/" via the solicitation queue
**And** the system does not proceed to BMAD Phase 1 until at least one spec file exists and environment config is provided

---

### Story 1.3: Initial Wizard — Environment Prompting & Persistence

As a user,
I want the system to prompt me for missing environment details and persist my answers,
So that the system has the hosting, database, runtime, domain, and deployment information needed for all workflows.

**Acceptance Criteria:**

**Given** the initial wizard detects missing dev or prod environment configuration
**When** the wizard creates solicitations for the missing config
**Then** solicitations are queued for: hosting platform, database type, runtime, domain, and deployment method [FR3]
**And** each solicitation includes context about why the information is needed
**And** user responses are persisted to `.system/config.json` [FR4]
**And** persisted config is used by all subsequent container spin-ups and workflows
**And** the system does not block other useful work (spec indexing) while waiting for environment answers [FR57]

---

### Story 1.4: Source of Truth — Basic Spec Indexing

As a developer,
I want the Source of Truth agent to index all /specs/ files with SHA-256 hashes on startup,
So that the system has a baseline of all specifications and can detect changes.

**Acceptance Criteria:**

**Given** /specs/ contains one or more Markdown files
**When** the Source of Truth agent starts (or restarts after crash)
**Then** it scans all files in /specs/ recursively
**And** computes SHA-256 hash for each file
**And** builds a heading-based index (file path, heading hierarchy, content ranges)
**And** writes the index to `.system/spec-index.json` [FR5]
**And** the index contains: file paths, SHA-256 hashes, heading paths, and timestamps
**And** indexing completes in under 10 seconds for up to 50 files [NFR1]
**And** if the agent crashes and restarts, it rebuilds the index from filesystem without data loss [NFR18]

---

### Story 1.5: Config Tab — System Configuration UI

As a user,
I want a Config tab in the dashboard where I can set GitHub remote, environment details, model preferences, budget caps, and system parameters,
So that I have a single place to configure all system settings.

**Acceptance Criteria:**

**Given** the dashboard is loaded and the Config tab is selected
**When** the user views the Config tab
**Then** the following configuration sections are displayed:
**And** GitHub Integration: remote URL field, auth method selector (SSH/Token), token field (masked) [FR100]
**And** Environments: dev section (hosting, database, runtime, URL) and prod section (hosting, domain, deployment method) [FR101]
**And** Model Preferences: architecture tier selector, development tier selector, validation tier selector, budget cap with period selector [FR102]
**And** System Parameters: heartbeat interval (seconds), max concurrent containers, verification timeout (seconds), blackboard poll interval, YOLO auto-decide timeout [FR103]
**And** required fields are marked with asterisks and validated inline
**And** Save button persists configuration and changes take effect immediately
**And** sensitive fields (tokens) are masked with show/hide toggle [NFR10]

---

## Epic 2: Source of Truth Agent — Full Capabilities

Enable the Source of Truth agent to perform all its permanent responsibilities: spec watching via heartbeat, impact report generation, query answering with citations, YOLO decisions, proactive spec analysis, and contradiction detection.

### Story 2.1: Source of Truth — Query Answering with Citations

As an agent (any agent in the system),
I want to query the Source of Truth agent and receive exact file/section/paragraph citations,
So that all decisions are grounded in the actual specification content.

**Acceptance Criteria:**

**Given** the Source of Truth agent is running with an indexed /specs/ folder
**When** any agent sends a query via `agentToAgent` protocol
**Then** the Source of Truth agent searches its index for relevant content [FR8]
**And** returns the answer with: file path, section heading, paragraph text, and line numbers
**And** citations are specific (not entire files — specific sections and paragraphs)
**And** Source of Truth is the sole writer to /specs/ [FR11c]
**And** responses use OpenClaw's native `agentToAgent` protocol [NFR33]

---

### Story 2.2: Source of Truth — Change Detection & Impact Reports

As the BMad Master,
I want to receive structured impact reports when /specs/ files change,
So that I can re-plan stories, update architecture, and notify affected containers.

**Acceptance Criteria:**

**Given** the Source of Truth agent is running with a valid spec index
**When** the heartbeat detects a file addition, modification, or deletion in /specs/ [FR6]
**Then** the Source of Truth agent compares new SHA-256 hashes against the stored index
**And** generates a structured impact report containing: changed files, affected stories, affected architecture sections, recommended actions [FR7]
**And** sends the impact report to BMad Master via `agentToAgent`
**And** updates `.system/spec-index.json` with new hashes
**And** the heartbeat polling interval defaults to 60 seconds and is configurable [FR6]
**And** impact analysis completes in under 30 seconds per change [NFR2]

---

### Story 2.3: Source of Truth — YOLO Best-Effort Decisions

As the system operating in YOLO mode,
I want the Source of Truth agent to make best-effort decisions when specs are silent,
So that the system can continue making progress without blocking on missing spec details.

**Acceptance Criteria:**

**Given** the system is in YOLO mode and an agent queries a topic not covered by specs
**When** the Source of Truth agent determines specs are silent on the query
**Then** it makes a best-effort decision with reasoning [FR9]
**And** logs the decision to `.system/yolo-decisions.json` with: query, decision, confidence level (0-100%), reasoning, timestamp, and requesting agent
**And** the decision is marked as "best-effort" for later user review
**And** in Supervised mode, the same scenario creates a solicitation instead of a best-effort decision

---

### Story 2.4: Source of Truth — Proactive Spec Analysis & Conflict Detection

As a user,
I want the Source of Truth agent to proactively detect ambiguities, contradictions, gaps, and cross-file inconsistencies in /specs/,
So that downstream problems are caught before they cause implementation failures.

**Acceptance Criteria:**

**Given** the Source of Truth agent has indexed all spec files
**When** the agent runs its proactive analysis cycle (during idle periods)
**Then** it detects ambiguities (vague language, undefined terms) [FR11]
**And** detects contradictions within a single file and across files [FR10, FR11a]
**And** detects gaps (sections referenced but not defined, incomplete sections)
**And** detects cross-file inconsistencies (e.g., business-model.md says X but compliance.md implies Y) [FR11a]
**And** each finding is posted to the blackboard as a concern or reported via solicitation
**And** findings include specific citations (file, section, paragraph) for both sides of any conflict

---

### Story 2.5: Source of Truth — Spec Coverage vs Implementation Coverage

As a user,
I want the Source of Truth agent to detect spec sections that have no corresponding stories,
So that I can see coverage gaps between what is specified and what is being built.

**Acceptance Criteria:**

**Given** the Source of Truth agent has indexed specs and /docs/stories/ contains story files with `spec_sections` frontmatter
**When** the agent runs its coverage analysis
**Then** it identifies spec sections not referenced by any story [FR11b]
**And** reports these gaps via blackboard concern or solicitation
**And** each gap report cites the specific unmatched spec section

---

### Story 2.6: Source of Truth — User Response Contradiction Guard

As a user,
I want the Source of Truth agent to check my responses against existing specs before applying changes,
So that I never accidentally create contradictions in my specifications.

**Acceptance Criteria:**

**Given** a user response arrives (from solicitation or alert) that should update /specs/
**When** the Source of Truth agent processes the response
**Then** it cross-references the response against ALL existing spec content [FR11d]
**And** if a contradiction is found, it creates a new solicitation showing: the user's new response, the conflicting existing spec (file, section, paragraph), and asking which takes priority [FR11e]
**And** /specs/ is NOT updated until the user resolves the contradiction [FR11f]
**And** if no contradiction is found, the Source of Truth proceeds to update /specs/

---

### Story 2.7: Source of Truth — Direct Edit Contradiction Detection & Logging

As a user,
I want the system to detect when my direct edits to /specs/ files contradict other spec files,
So that cross-file inconsistencies from manual edits are caught automatically.

**Acceptance Criteria:**

**Given** a user directly edits a file in /specs/ (via dashboard editor or external editor)
**When** the Source of Truth heartbeat detects the change and processes the new content
**Then** it cross-references the new content against all other spec files [FR11g]
**And** if a contradiction is found, it raises a HIGH priority concern on the blackboard
**And** the concern cites both the edited file/section and the conflicting file/section
**And** all contradiction resolutions (from any source) are logged in the Resolved Archive with: old spec content, new statement, which version won, and user reasoning [FR11h]

---

## Epic 3: BMad Master — Orchestration Engine

Enable BMad Master to orchestrate all 4 BMAD phases, manage the ephemeral container lifecycle, handle parallel epic execution, maintain the execution queue, and track workflow status.

### Story 3.1: BMad Master — Ephemeral Container Spin-Up & Persona Assignment

As the BMad Master,
I want to spin up ephemeral OpenClaw containers with the correct persona, story context, and branch assignment,
So that each BMAD persona can execute its role in an isolated container.

**Acceptance Criteria:**

**Given** the BMad Master has a work item requiring a specific persona (e.g., Dev for Story 2.1)
**When** BMad Master initiates container creation
**Then** an OpenClaw container spins up with: SOUL.md containing the persona definition, the story file, architecture context, and git access to the assigned branch [FR29]
**And** the container can read files, write code, run commands, commit to its branch, and communicate via `agentToAgent` [FR30]
**And** the container receives its persona from `.bmad/personas/*.agent.yaml` mapped to SOUL.md format
**And** ambiguity in requirements routes to Source of Truth agent or solicitation queue [FR35]
**And** BMad Master is the sole writer to /docs/ (along with ephemeral BMAD agents it controls) [FR17c]
**And** container spin-up to first tool execution completes in under 10 seconds [NFR5]
**And** worker container failure does not affect other running workers [NFR19]

---

### Story 3.2: BMad Master — 4-Phase BMAD Workflow Orchestration

As the system,
I want the BMad Master to orchestrate all 4 BMAD phases by spinning up the correct persona containers in sequence,
So that the full BMAD pipeline (Analysis -> Planning -> Solutioning -> Implementation) executes correctly.

**Acceptance Criteria:**

**Given** the Source of Truth agent has completed initial spec indexing and sent a digest to BMad Master
**When** BMad Master begins orchestration
**Then** it orchestrates Phase 1 (Analysis): spins up Analyst container [FR13]
**And** orchestrates Phase 2 (Planning): spins up PM container after Analyst completes
**And** orchestrates Phase 3 (Solutioning): spins up Architect and SM containers
**And** orchestrates Phase 4 (Implementation): spins up Dev containers for stories [FR13]
**And** each phase container receives appropriate inputs from previous phase outputs
**And** BMad Master receives spec instructions from Source of Truth and routes to correct persona [FR12]
**And** uses standard BMAD V6 agent definitions without modifications [NFR29]

---

### Story 3.3: BMad Master — Workflow Status Tracking

As a user,
I want the BMad Master to track workflow progress in a structured status file,
So that the dashboard and other agents can read the current state of all pipelines.

**Acceptance Criteria:**

**Given** the BMad Master is orchestrating BMAD phases and managing containers
**When** any workflow state changes (container started, step completed, phase transition)
**Then** BMad Master updates `bmm-workflow-status.yaml` with: current phase, active containers, step completion status, and timestamps [FR17]
**And** the status file is consistently updated even if the status hook fails (idempotent writes) [NFR22]
**And** status changes emit WebSocket events to the dashboard [NFR4]
**And** status updates propagate to dashboard within 2 seconds [NFR4]

---

### Story 3.4: BMad Master — Parallel Epic Execution & Queue Management

As the system,
I want the BMad Master to launch multiple Dev/QA containers simultaneously when epics have no dependencies,
So that independent epics are built in parallel, reducing total build time.

**Acceptance Criteria:**

**Given** the SM has produced stories across multiple epics with defined dependencies
**When** BMad Master evaluates the execution queue
**Then** it identifies epics with no cross-dependencies and launches them in parallel [FR14]
**And** each parallel container works on its own branch (`story/{id}` or `epic/{id}`) [FR16]
**And** multiple instances of the same persona can run simultaneously [FR34]
**And** BMad Master prioritizes the execution queue based on: story dependencies, injected story urgency, and deliberation decisions [FR17d]
**And** the system supports up to 8 concurrent containers (configurable) [NFR14]
**And** the system supports projects with up to 100 stories [NFR15]

---

### Story 3.5: BMad Master — Delta Story Generation on Spec Changes

As the system,
I want the BMad Master to create new stories and obsolete outdated stories when spec changes arrive,
So that the implementation always reflects the current state of specifications.

**Acceptance Criteria:**

**Given** the BMad Master receives an impact report from Source of Truth indicating spec changes
**When** BMad Master processes the impact report
**Then** it creates new story files in /docs/stories/ for new requirements [FR15]
**And** modifies existing stories if requirements changed
**And** obsoletes stories whose requirements no longer exist (status set to "obsolete")
**And** updates bmm-workflow-status.yaml to reflect the changes
**And** notifies or restarts affected running containers if they are working on impacted stories

---

### Story 3.6: BMad Master — Project Health & Resource Tracking

As a user,
I want the BMad Master to track project health metrics and manage resource allocation,
So that I have visibility into velocity, retry rates, container usage, and budget.

**Acceptance Criteria:**

**Given** the BMad Master is managing active workflows
**When** it runs its project health analysis cycle
**Then** it tracks: velocity trends, retry rates, container failure patterns, and stale branches [FR17a]
**And** it manages resource allocation: model tier usage per container, concurrent container count, and budget tracking [FR17b]
**And** health metrics are posted to the blackboard or status file for dashboard consumption
**And** insights about resource optimization are posted to the blackboard during idle periods

---

### Story 3.7: BMad Master — Container Proof & Lifecycle Control

As the system,
I want every ephemeral container to log its full reasoning chain and submit proof before it can be freed,
So that there is a complete audit trail and no work advances without evidence.

**Acceptance Criteria:**

**Given** an ephemeral container is executing its assigned work
**When** the container operates
**Then** it logs full reasoning chain: prompts, thinking, tool calls, file operations, and git diffs [FR31]
**And** logs are persisted to `.system/containers/history/{id}.json` after termination
**And** the container must submit proof of completion to BMad Master: git diffs, test output, screenshots, artifact hashes [FR32]
**And** containers cannot self-terminate — only BMad Master can free a container [FR33]
**And** proof format varies by persona but submission is mandatory (CR7)

---

## Epic 4: Shared Blackboard & Deliberation

Implement the persistent shared blackboard architecture with confidence map, structured concerns with lifecycle enforcement, resolved archive, and independent event-driven loops for all three permanent agents.

### Story 4.1: Blackboard — Persistent Shared State Infrastructure

As the system,
I want a persistent shared blackboard that all three permanent agents can read and write asynchronously,
So that agents can deliberate and share knowledge without blocking each other.

**Acceptance Criteria:**

**Given** the three permanent agents (Source of Truth, BMad Master, QA Guardian) are running
**When** any agent needs to share state with others
**Then** the blackboard is stored as persistent JSON files in `.system/blackboard/` [FR23]
**And** all three agents can read and write to the blackboard asynchronously via `agentToAgent` protocol [FR24]
**And** no turn-taking is required — agents post independently
**And** each agent holds a short-lived file lock during writes for concurrency safety
**And** reads are lock-free (eventual consistency — agents re-read on next loop iteration)
**And** blackboard state changes emit WebSocket events to the dashboard
**And** the blackboard continues functioning if one agent is temporarily unresponsive [NFR26]
**And** uses OpenClaw native `agentToAgent` protocol — no custom communication [NFR33]

---

### Story 4.2: Blackboard — Confidence Map

As a user,
I want the blackboard to maintain a per-spec-section confidence score showing how well running software matches spec intent,
So that I can see at a glance which parts of the system are validated and which need attention.

**Acceptance Criteria:**

**Given** the blackboard is initialized
**When** the confidence map is accessed
**Then** `.system/blackboard/confidence-map.json` contains per-section scores (0-100%) [FR25]
**And** QA Guardian can set and update confidence scores based on test evidence [FR25a]
**And** Source of Truth can validate scores against spec citations [FR25b]
**And** untested sections are marked as `NOT TESTED` [FR25c]
**And** the confidence map drives QA Guardian test priority: lowest confidence first, untested second, re-verification on configurable decay schedule [FR25d]
**And** each section entry contains: spec_file, section, heading_path, confidence, status, last_tested, evidence_refs, linked_stories, decay_next_retest
**And** overall_confidence is a weighted average
**And** confidence map updates reflect in dashboard within 2 seconds [NFR27a]

---

### Story 4.3: Blackboard — Structured Concerns with Lifecycle

As a permanent agent,
I want to create and participate in structured concerns with a defined lifecycle,
So that issues are tracked through a consistent process and circular discussions are prevented.

**Acceptance Criteria:**

**Given** any permanent agent identifies an issue
**When** it creates or posts to a concern
**Then** concerns are stored in `.system/blackboard/concerns.json` [FR26]
**And** each concern has: ID, priority (HIGH/MED/LOW), status, title, creation time, and agent positions with evidence
**And** lifecycle is strict: `open` -> `investigating` -> `consensus` -> `resolved` OR `open` -> `investigating` -> `deadlock` -> `escalated` -> `resolved` [FR26a]
**And** concerns cannot regress or loop — they only move forward [FR26b]
**And** each agent can post its position and evidence asynchronously [FR26c]
**And** agents use all their tools (spec search, browser testing, git history, DB queries) to support positions [FR26f]
**And** concern lifecycle transitions are atomic — no partial state visible [NFR27b]

---

### Story 4.4: Blackboard — Consensus & Deadlock Resolution

As the system,
I want consensus to trigger automatic action and deadlock to escalate to the user,
So that concerns always resolve and never stall indefinitely.

**Acceptance Criteria:**

**Given** a concern is in `investigating` status with positions from all three agents
**When** all three agents agree
**Then** the concern transitions to `consensus` and automatic action is taken: BMad Master creates a corrective story or Source of Truth updates specs [FR26d]
**And** the concern transitions to `resolved` with linked actions

**Given** a concern is in `investigating` status and agents cannot agree
**When** deadlock is determined
**Then** the concern transitions to `deadlock` then `escalated` [FR26e]
**And** the user is solicited via the alert panel with full context from all three agents
**And** the solicitation includes: Source of Truth citations, QA Guardian evidence, BMad Master analysis

---

### Story 4.5: Blackboard — Resolved Archive

As a user,
I want all resolved concerns archived with the full decision trail,
So that I have a complete audit history of every deliberation and its outcome.

**Acceptance Criteria:**

**Given** a concern has been resolved (via consensus or user decision)
**When** the resolution is recorded
**Then** the concern is archived in `.system/blackboard/resolved-archive.json` [FR27]
**And** the archive entry contains: the decision, each agent's contributions, evidence, timestamps, and links to resulting actions (stories created, specs updated)
**And** the archive is searchable and viewable in the dashboard [FR27a]

---

### Story 4.6: Blackboard — Independent Event-Driven Agent Loops

As the system,
I want each permanent agent to run its own independent event-driven loop,
So that agents react to relevant events without polling or wasting tokens.

**Acceptance Criteria:**

**Given** all three permanent agents are running
**When** the system is in steady state
**Then** Source of Truth loop runs: heartbeat -> check /specs/ -> read blackboard for concerns needing citations -> proactive spec analysis -> post findings -> sleep [FR28]
**And** BMad Master loop runs: check execution queue -> check proof inbox -> read blackboard for consensus actions -> post feasibility analysis -> project health -> sleep [FR28a]
**And** QA Guardian loop runs: check new merges -> read blackboard for concerns needing evidence -> test lowest confidence areas -> deep exploration -> post results -> sleep [FR28b]
**And** each agent sleeps until next trigger (heartbeat, new blackboard post, new proof, new merge) — no polling, no wasted tokens [FR28c]
**And** blackboard feed renders in real-time with under 1 second latency [NFR27]

---

## Epic 5: QA Guardian — Continuous Validation

Enable the persistent QA Guardian agent to perform holistic system validation against the full source of truth, instruct ephemeral QA Verifiers, track test coverage, detect regressions, maintain living test knowledge, and run deep exploration testing.

### Story 5.1: QA Guardian — Holistic System Validation

As the system,
I want the QA Guardian to continuously validate the entire running system against the full source of truth intent,
So that integration gaps and cross-feature issues are caught that per-story verification would miss.

**Acceptance Criteria:**

**Given** the QA Guardian is a permanent running instance with full OpenClaw capabilities
**When** it enters its validation cycle
**Then** it validates the entire system holistically, not story-by-story [FR18]
**And** uses browser automation (Chromium CDP), shell commands, database queries, API calls, and screenshot capture [FR19]
**And** compares observed behavior against spec intent and produces evidence-backed assessments [FR22]
**And** never modifies code or /specs/ — it only reads and tests [FR22g]
**And** E2E browser test actions execute with under 2 second latency per step [NFR6]

---

### Story 5.2: QA Guardian — Spec Citation Requests

As the QA Guardian,
I want to request spec citations from the Source of Truth agent for any aspect of the running system,
So that my testing is always grounded in the actual specification requirements.

**Acceptance Criteria:**

**Given** the QA Guardian is testing a feature area
**When** it needs to understand the spec requirements for that area
**Then** it queries the Source of Truth agent via the blackboard / `agentToAgent` protocol [FR21]
**And** receives exact file/section/paragraph citations
**And** uses the citations to formulate test assertions

---

### Story 5.3: QA Guardian — Integration Gap & Cross-Feature Detection

As a user,
I want the QA Guardian to detect integration gaps, cross-feature inconsistencies, and emergent behavior,
So that system-level issues are found that individual story testing would miss.

**Acceptance Criteria:**

**Given** the QA Guardian has tested multiple feature areas
**When** it performs cross-feature analysis
**Then** it detects integration gaps (features that work in isolation but fail together) [FR20]
**And** detects cross-feature inconsistencies (conflicting behaviors across features)
**And** detects emergent behavior (unexpected system-level effects)
**And** posts findings to the blackboard as concerns with evidence

---

### Story 5.4: QA Guardian — Test Prioritization & QA Verifier Instruction

As the system,
I want the QA Guardian to prioritize testing and instruct ephemeral QA Verifiers,
So that the most critical areas are tested first and QA Verifiers focus on the right things.

**Acceptance Criteria:**

**Given** the QA Guardian is running and stories are being developed
**When** it evaluates what to test next
**Then** it prioritizes based on story priority and injected story urgency [FR22a]
**And** it can instruct ephemeral QA Verifiers with: focus areas, critical edge cases, and retest priorities after fixes [FR22b]
**And** instructions are sent via `agentToAgent` protocol

---

### Story 5.5: QA Guardian — Coverage Gap & Regression Tracking

As a user,
I want the QA Guardian to monitor test coverage gaps and track regressions,
So that I know which spec sections lack validation and when merges break existing functionality.

**Acceptance Criteria:**

**Given** the QA Guardian has been testing the system over time
**When** it runs coverage and regression analysis
**Then** it identifies spec sections with no validation [FR22c]
**And** detects when a new merge breaks something that previously worked [FR22d]
**And** maintains living test knowledge: which areas are flaky, solid, or need deeper testing [FR22e]
**And** coverage gaps and regressions are posted to the blackboard or reported via confidence map updates

---

### Story 5.6: QA Guardian — Deep Exploration Testing

As the system,
I want the QA Guardian to run deep exploration testing when idle,
So that edge cases, stress scenarios, and feature combinations are tested beyond what specs explicitly require.

**Acceptance Criteria:**

**Given** the QA Guardian has no higher-priority work (no new merges, no urgent concerns)
**When** it enters its idle cycle
**Then** it runs deep exploration testing: edge cases not in specs, stress tests, feature combinations, different user roles, unexplored paths [FR22f]
**And** reduces token usage by extending intervals between test cycles when system is stable
**And** findings from exploration testing are posted to the blackboard with evidence

---

## Epic 6: Verification Gate & QA Verifier

Implement the proof-based verification protocol: spec citation requests, QA Verifier container spin-up with physical testing capabilities, structured evidence reports, approve/reject flow, and anti-blocking guarantees.

### Story 6.1: Verification Gate — Spec Citation Request

As the BMad Master,
I want to request spec citations from Source of Truth for any completed story,
So that the QA Verifier knows exactly what use cases to test against.

**Acceptance Criteria:**

**Given** an ephemeral container has submitted proof of completion
**When** BMad Master prepares verification
**Then** it sends a query to Source of Truth: "What are the exact use cases and requirements for Story X?" [FR36]
**And** receives specific file/section/paragraph citations covering every testable requirement
**And** these citations become the verification checklist for the QA Verifier

---

### Story 6.2: Verification Gate — QA Verifier Container Spin-Up

As the BMad Master,
I want to spin up a QA Verifier container with spec citations, proof artifacts, and access to the running dev environment,
So that every completed story gets physically tested against reality.

**Acceptance Criteria:**

**Given** BMad Master has spec citations and proof artifacts for a completed story
**When** BMad Master initiates verification
**Then** a QA Verifier container spins up with: SOUL.md (qa-verifier persona), spec citations from Source of Truth, proof artifacts from the Dev container, and access to the running dev environment [FR37]
**And** the container has full OpenClaw capabilities: browser automation (Chromium CDP), shell, database clients, API tools
**And** the container's `openclaw.json` provides access per the data boundary rules (read code, read story files, read Source of Truth citations, full test access to running software)

---

### Story 6.3: QA Verifier — Physical Use Case Testing

As the QA Verifier,
I want to physically test every use case cited in the spec against running software,
So that verification is based on actual reality, not just code review.

**Acceptance Criteria:**

**Given** the QA Verifier container is running with spec citations and dev environment access
**When** it executes its test plan
**Then** it navigates UI like a human: clicks elements, fills forms, verifies visual outputs, follows multi-step workflows [FR38, FR39]
**And** checks database state to verify data effects [FR40]
**And** hits API endpoints to verify responses match spec expectations [FR41]
**And** captures screenshots at each verification step as evidence [FR42]
**And** each use case is tested against the specific spec citation provided

---

### Story 6.4: QA Verifier — Structured Evidence Report

As the BMad Master,
I want the QA Verifier to submit a structured evidence report with pass/fail per use case,
So that I have clear, traceable evidence to make approve/reject decisions.

**Acceptance Criteria:**

**Given** the QA Verifier has completed testing all use cases
**When** it submits its report
**Then** the report contains: pass/fail per use case with proof artifacts [FR43]
**And** proof artifacts include: screenshots, browser interaction logs, DB query results, API responses
**And** each use case result links to the specific spec citation it validates
**And** evidence is stored in `.system/evidence/` for later review

---

### Story 6.5: QA Verifier — Smart Execution (Skip & Continue)

As the QA Verifier,
I want to skip blocked test paths and continue testing other use cases,
So that a single failure does not prevent verification of the remaining functionality.

**Acceptance Criteria:**

**Given** the QA Verifier is testing use cases sequentially
**When** a test path is blocked (environment issue, dependency not ready, UI not accessible)
**Then** it skips the blocked use case, flags it with the reason [FR44]
**And** proceeds to test the next use case
**And** attempts the skipped use case again later if time permits
**And** the evidence report shows skipped use cases with reasons [NFR24]

---

### Story 6.6: BMad Master — Approve/Reject Based on Evidence

As the system,
I want the BMad Master to approve or reject container work based on QA Verifier evidence,
So that only verified code advances to PR creation.

**Acceptance Criteria:**

**Given** the BMad Master receives a QA Verifier evidence report
**When** it evaluates the results
**Then** if all use cases pass: container is freed, PR is created for the branch [FR45]
**And** if any use cases fail: a new Dev container spins up on the same branch to fix the issues [FR45]
**And** the reject decision includes specific failure details for the new Dev container
**And** verification results are linked to the story for dashboard display

---

### Story 6.7: Verification Gate — Anti-Blocking Guarantees

As the system,
I want verification timeouts and fallback paths so that no single failure blocks the pipeline,
So that the system always has a path forward.

**Acceptance Criteria:**

**Given** a QA Verifier is running a verification
**When** the verification exceeds the configurable timeout (default 5 minutes)
**Then** the QA Verifier is force-terminated, flagged, and a replacement is spun up [FR46]

**Given** BMad Master's validation hangs or is ambiguous
**When** the validation timeout is exceeded
**Then** in YOLO mode: best-effort accept with flag [FR47]
**And** in Supervised mode: solicitation to user for decision [FR47]

**Given** any container or verification failure
**When** BMad Master evaluates next steps
**Then** no single failure blocks the overall pipeline — BMad Master always has a path forward: retry, replace, flag, or solicit [FR48, NFR25]

---

## Epic 7: Pipeline Translation & Integration Layer

Build the four deterministic Node.js integration modules: BMAD-to-Lobster translator, persona mapper, status sync hook, and container config generator. No LLM calls in this layer.

### Story 7.1: BMAD-to-Lobster Translator

As the system,
I want to convert BMAD story Markdown with frontmatter into executable Lobster pipeline YAML,
So that stories are automatically translated into container orchestration instructions.

**Acceptance Criteria:**

**Given** a BMAD story file exists in /docs/stories/ with frontmatter (id, dependencies, persona, acceptance criteria)
**When** the translator processes the story
**Then** it generates a `.lobster` pipeline YAML file in `.openclaw/pipelines/` [FR49]
**And** the pipeline contains steps: container-spin-up -> execute -> proof-submit -> qa-verify -> approve/reject -> pr-create
**And** dependencies from story frontmatter are parsed and used for step sequencing and pipeline triggers [FR50]
**And** the generated YAML uses standard Lobster format without Lobster engine modifications [NFR30]
**And** the translator is deterministic Node.js code (no LLM calls) [CR5]
**And** integration components are stateless and idempotently re-runnable [NFR32]

---

### Story 7.2: Pipeline Regeneration on Story Changes

As the system,
I want pipelines to regenerate automatically when stories are created, modified, or obsoleted,
So that pipeline definitions always reflect the current story state.

**Acceptance Criteria:**

**Given** a story file is created, modified, or obsoleted in /docs/stories/
**When** the change is detected
**Then** the translator regenerates the affected pipeline YAML [FR51]
**And** if a story is obsoleted, its pipeline is removed or marked inactive
**And** if dependencies changed, the pipeline triggers and sequencing are updated

---

### Story 7.3: Persona Mapper

As the system,
I want to map BMAD `.agent.yaml` persona definitions to OpenClaw `SOUL.md` + `AGENTS.md` format,
So that each container receives the correct persona configuration in OpenClaw's native format.

**Acceptance Criteria:**

**Given** `.bmad/personas/*.agent.yaml` files define BMAD personas
**When** a container needs to be spun up for a persona
**Then** the persona mapper reads the `.agent.yaml` file
**And** generates `SOUL.md` containing the persona definition (name, role, capabilities, constraints)
**And** generates `AGENTS.md` for the container workspace
**And** the mapper is deterministic Node.js code (no LLM calls)
**And** uses standard BMAD V6 agent definitions without modifications [NFR29]

---

### Story 7.4: Status Sync Hook

As the dashboard,
I want Lobster pipeline step events to update `bmm-workflow-status.yaml` and emit WebSocket events,
So that the dashboard has real-time visibility into pipeline progress.

**Acceptance Criteria:**

**Given** a Lobster pipeline step completes
**When** the post-step hook fires
**Then** `bmm-workflow-status.yaml` is updated with: step completion status, timestamps, and container state
**And** a WebSocket event is emitted to the dashboard
**And** the hook is idempotent — re-running it produces the same result [NFR32]
**And** WebSocket updates propagate within 2 seconds [NFR4]

---

### Story 7.5: Container Config Generator

As the system,
I want to generate per-story `openclaw.json` container configurations with correct persona, workspace paths, sandbox config, and model tier,
So that each container is properly configured for its role and access boundaries.

**Acceptance Criteria:**

**Given** a story requires a container spin-up
**When** the config generator runs
**Then** it produces `.openclaw/configs/{story-id}.json` with: persona reference, workspace paths, sandbox configuration, and model tier selection
**And** model tier assignment follows: Opus for architecture/comprehension, Sonnet for Dev/QA/routine, Haiku for validation/status [FR102]
**And** data boundary rules are enforced via mount configuration: Dev containers get branch access only, QA Verifier gets test access, etc. (AR8)
**And** sensitive files (`.system/yolo-decisions.json`, `.system/escalations.json`) are not mounted in worker containers [NFR12]

---

## Epic 8: Git & GitHub Integration

Implement mandatory git branching, PR creation flow, merge strategy with dependency awareness, GitHub Actions integration for production deployment, and automatic .gitignore management.

### Story 8.1: GitHub Remote Configuration

As a user,
I want to configure the GitHub remote URL and authentication via the Config tab,
So that the system can push branches, create PRs, and trigger GitHub Actions.

**Acceptance Criteria:**

**Given** the Config tab is available in the dashboard
**When** the user enters a GitHub remote URL and authentication credentials
**Then** the remote is configured for the project git repository [FR62]
**And** authentication supports SSH keys and personal access tokens
**And** credentials are stored securely, not in plain text in `.system/` [NFR10]
**And** the system validates the remote URL format and connectivity

---

### Story 8.2: Mandatory Branch-Per-Story Isolation

As the system,
I want every Dev container to work on its assigned branch and never directly on main,
So that parallel container execution has proper code isolation.

**Acceptance Criteria:**

**Given** BMad Master assigns work to a Dev container
**When** the container starts executing
**Then** it works exclusively on its assigned branch (`story/{id}` or `epic/{id}`) [FR63]
**And** no container ever commits directly to main [FR64]
**And** main branch only contains QA Verifier-approved code that merged via PR
**And** git operations are atomic — partial commits cannot corrupt repository state [NFR23]

---

### Story 8.3: PR Creation via gh CLI

As the BMad Master,
I want to create PRs via gh CLI after QA Verifier approval,
So that verified code enters the merge queue for main.

**Acceptance Criteria:**

**Given** the QA Verifier has approved a story's implementation
**When** BMad Master initiates PR creation
**Then** a PR is created via `gh pr create` with: title following conventions, body with story reference, base branch = main, head branch = story branch [FR65]
**And** PR title format: `[{story-id}] {title}` [CR8]
**And** the system integrates with GitHub via gh CLI [NFR31]

---

### Story 8.4: Merge Strategy & Conflict Resolution

As the BMad Master,
I want to own merge order based on the dependency graph and detect conflicts pre-merge,
So that merges happen in the correct sequence and conflicts are resolved proactively.

**Acceptance Criteria:**

**Given** multiple PRs are ready for merge
**When** BMad Master evaluates the merge queue
**Then** it merges in dependency-graph order (prerequisites first) [FR66]
**And** it detects merge conflicts before attempting merge [FR67]
**And** if conflicts are found, BMad Master coordinates resolution (re-sequence or spin up Dev container to resolve)
**And** merge conflict detection happens pre-merge, not during merge

---

### Story 8.5: GitHub Actions Integration

As the system,
I want merges to main to trigger GitHub Actions for production deployment,
So that verified code is automatically deployed.

**Acceptance Criteria:**

**Given** a PR is merged to main
**When** the merge completes
**Then** GitHub Actions workflow (`.github/workflows/deploy.yml`) is triggered [FR68]
**And** the workflow uses deployment configuration from the Config tab (hosting, runtime, domain)
**And** QA Guardian re-tests prod after deployment completes

---

### Story 8.6: Gitignore & Convention Management

As the system,
I want .gitignore files managed automatically and source tracking to follow configurable conventions,
So that system state files are excluded and commits/branches follow a consistent format.

**Acceptance Criteria:**

**Given** the project repository is initialized
**When** the system manages git conventions
**Then** `.gitignore` is generated and maintained to exclude `.system/` directory and other runtime files [FR69]
**And** branch naming follows: `story/{id}` or `epic/{id}` (configurable) [CR8]
**And** commit messages follow: `[{persona}] {story-id}: {description}` (configurable) [FR70]
**And** PR titles follow: `[{story-id}] {title}` (configurable) [CR8]
**And** conventions are configurable via Config tab

---

## Epic 9: Continuous Assertion & E2E Testing

Implement the continuous assertion loop where QA Guardian compares running dev/prod software against the source of truth, detects drift, and uses browser automation for real E2E testing.

### Story 9.1: Assertion Loop — Continuous Spec-to-Reality Comparison

As the system,
I want the QA Guardian to continuously compare running software behavior against the full source of truth,
So that drift between what is deployed and what is specified is detected automatically.

**Acceptance Criteria:**

**Given** the QA Guardian is running and software is deployed to dev/prod
**When** it enters its assertion cycle
**Then** it compares running behavior against spec intent using browser automation, DB queries, API calls, and screenshots [FR52, FR55]
**And** the comparison is holistic (full system, not just recently changed areas)
**And** assertion results update the confidence map on the blackboard

---

### Story 9.2: Drift Detection & Deliberation Escalation

As the system,
I want the QA Guardian to detect drift and raise it as a concern on the blackboard,
So that spec-to-reality deviations are tracked through the deliberation process.

**Acceptance Criteria:**

**Given** the QA Guardian detects a difference between running software and spec intent
**When** drift is confirmed
**Then** it raises a concern on the blackboard with: description, evidence (screenshots, measurements, DB results), and priority [FR53]
**And** the concern includes spec citations from Source of Truth
**And** confidence map scores are lowered for affected sections
**And** the concern enters the standard lifecycle (open -> investigating -> ...)

---

### Story 9.3: Dev & Prod Environment Assertion

As a user,
I want the assertion loop to validate both dev and prod environments,
So that I know both environments match spec intent.

**Acceptance Criteria:**

**Given** dev and prod environment URLs are configured
**When** the assertion loop runs
**Then** it tests against both dev and prod environments [FR54]
**And** results are tracked separately per environment
**And** prod-specific drift (deployment issues, environment differences) is detected and reported

---

## Epic 10: Non-Blocking Solicitation & Alert System

Implement the solicitation queue for user questions, the alert panel for deadlock escalation, the alert-to-execution flow (user response -> Source of Truth -> BMad Master -> new stories), and contradiction handling.

### Story 10.1: Solicitation Queue — Non-Blocking Question System

As a user,
I want questions from the system to queue without blocking any workflow,
So that the system stays productive regardless of my availability.

**Acceptance Criteria:**

**Given** any agent or the deliberation loop has a question for the user
**When** a solicitation is created
**Then** it is queued in `.system/solicitations/pending.json` [FR56]
**And** the system continues productive work on other tasks while solicitations are pending [FR57]
**And** the solicitation contains: asking agent, question text, context, priority (HIGH/MED/LOW), timestamp [FR98]
**And** if the system made a best-effort decision while waiting, it is noted on the solicitation [FR98]
**And** solicitations are displayed in the persistent solicitation bar [FR97]

---

### Story 10.2: Solicitation Response — Answer, Dismiss, Defer

As a user,
I want to answer, dismiss, or defer solicitations directly from the solicitation bar,
So that I can manage questions at my own pace.

**Acceptance Criteria:**

**Given** pending solicitations are displayed in the solicitation bar
**When** the user interacts with a solicitation
**Then** "Answer" opens an inline text input [FR58]
**And** "Defer" moves the solicitation to the back of the queue
**And** "Dismiss" archives without answering (confirmation required in Supervised mode) [FR99]
**And** answers propagate to the requesting agent, triggering appropriate follow-up actions [FR59]
**And** resolved solicitations are moved to `.system/solicitations/resolved.json`

---

### Story 10.3: YOLO Mode Auto-Decision & Deliberation Solicitations

As the system,
I want YOLO mode to auto-decide on pending solicitations after timeout, and deliberation solicitations to include full context,
So that the system never blocks and users get complete information for decisions.

**Acceptance Criteria:**

**Given** the system is in YOLO mode and a solicitation has been pending beyond the configurable timeout
**When** the timeout expires
**Then** the system makes a best-effort decision and logs it to yolo-decisions.json [FR60]
**And** the user can later review and override the decision

**Given** a solicitation originates from deliberation loop escalation (deadlock)
**When** the solicitation is created
**Then** it includes full context from all three permanent agents: Source of Truth citations, QA Guardian evidence, BMad Master analysis [FR61]

---

### Story 10.4: Alert-to-Execution — User Response Processing

As the system,
I want user responses to alerts to be processed through Source of Truth with contradiction checking before updating specs,
So that user decisions are safely integrated into the specification base.

**Acceptance Criteria:**

**Given** a user responds to an alert (deadlock escalation)
**When** the response is received
**Then** it is routed to the Source of Truth agent [FR28a1]
**And** Source of Truth cross-references the response against ALL existing spec content [FR28a1]
**And** if contradiction detected: Source of Truth creates a new solicitation showing old spec, new response, and asking which wins — /specs/ is NOT updated until resolved [FR28a2]
**And** if no contradiction: Source of Truth proceeds to update /specs/ [FR28a3]
**And** Source of Truth generates an impact report from its own spec update

---

### Story 10.5: Alert-to-Execution — Injected Story Creation

As the system,
I want BMad Master to create new stories from alert responses and inject them into the execution queue,
So that user decisions flow through to implementation without manual intervention.

**Acceptance Criteria:**

**Given** the Source of Truth has updated /specs/ and sent an impact report to BMad Master
**When** BMad Master processes the impact report from an alert response
**Then** it creates new stories, updates existing stories, or updates PRD/architecture docs as needed [FR28d]
**And** new stories enter the same execution queue as all other stories — no special queue [FR28e]
**And** new stories are tagged "injected" with a link to the originating alert for dashboard traceability [FR28f]
**And** BMad Master assigns branches and triggers Lobster pipeline regeneration [FR28g]
**And** after injected stories are verified and merged, QA Guardian re-tests the affected area against prod [FR28h]

---

## Epic 11: Admin Dashboard — Core Layout

Build the three-panel dashboard layout with document explorer (left), live system map with React Flow (center), detail drawer (right), and the WebSocket connection to the Gateway.

### Story 11.1: Left Panel — Document Explorer (/specs/ Browser)

As a user,
I want a /specs/ file browser with editing, timestamps, change indicators, and drag-drop upload,
So that I can view, edit, and manage my specification files directly in the dashboard.

**Acceptance Criteria:**

**Given** the dashboard is loaded and the Dashboard view is active
**When** the left panel renders
**Then** it displays a file tree of /specs/ with: file names (monospace), last-modified timestamps (relative, absolute on hover), and change indicators [FR74]
**And** yellow dot = file changed since last Source of Truth processing, green check = processed, pulsing yellow = currently indexing
**And** clicking a file opens inline CodeMirror 6 editor with Markdown syntax highlighting and live preview toggle
**And** drag-drop file upload is supported (dashed blue border on drag-over, "Drop to add to /specs/" message)
**And** [+] button opens file creation dialog
**And** saves trigger spec changes detected by Source of Truth on next heartbeat

---

### Story 11.2: Left Panel — Document Explorer (/docs/ Viewer)

As a user,
I want a read-only /docs/ artifact viewer showing BMAD outputs with status badges and injected tags,
So that I can track the state of all system-generated artifacts.

**Acceptance Criteria:**

**Given** the dashboard is loaded
**When** the left panel's /docs/ section renders
**Then** it displays all files in /docs/ as a collapsible tree [FR75]
**And** each file shows: authoring agent (icon + name), timestamp, status badge
**And** status badges are color-coded: Drafted (grey), In Dev (blue), Verifying (amber), In Review (purple), Validated (green), Done (green filled), Obsolete (strikethrough grey)
**And** stories created from mid-flight spec changes show an "injected" pill (amber outline) linking to the triggering change [FR76]
**And** files open in a read-only Markdown renderer (no editing)

---

### Story 11.3: Center Panel — Live System Map (Permanent Nodes & Blackboard)

As a user,
I want a live React Flow node graph showing the three permanent agents connected via a shared blackboard visualization,
So that I can see the system's brain at a glance.

**Acceptance Criteria:**

**Given** the dashboard is loaded and the Dashboard view is active
**When** the center panel renders
**Then** it displays a React Flow canvas [FR77]
**And** three permanent agent nodes are pinned to the top in a horizontal arrangement [FR78]
**And** between them, a visual blackboard element (rounded rectangle with subtle texture) connects all three with bidirectional lines
**And** when any agent posts to the blackboard, a pulse animation travels along its connection line
**And** the blackboard shows a mini counter: open concerns count and overall confidence percentage
**And** blackboard glow color reflects system health: green (>80%, 0 deadlocks), amber (50-80% or concerns investigating), red (<50% or deadlock active)
**And** canvas controls: zoom in/out, fit-to-view, minimap toggle, click-drag pan
**And** initial render completes under 3 seconds with up to 20 nodes [NFR3]

---

### Story 11.4: Center Panel — Ephemeral Nodes & Flow Lines

As a user,
I want ephemeral container nodes to appear and disappear with animations and animated flow lines between nodes,
So that I can see the living topology of the system in real time.

**Acceptance Criteria:**

**Given** the live system map is rendered
**When** containers spin up or terminate
**Then** ephemeral nodes appear below permanent nodes, positioned by story dependency [FR79]
**And** spin-up animation: fade in over 300ms with expand effect, connection line draws from BMad Master
**And** termination animation: dims and shrinks over 500ms, ghost outline remains 3 seconds with checkmark (approved) or X (rejected)
**And** QA Verifier nodes are visually distinct with verification badge icon
**And** animated directional flow lines (SVG paths with CSS animation) between nodes carry floating labels [FR80]
**And** labels show current actions (e.g., "Story 2.1 assigned", "Verification: testing use case 3/7")
**And** each node card displays: persona icon, status (idle/thinking/executing/verifying/blocked), story, branch, token count, elapsed time [FR81]
**And** dashboard remains responsive at 60fps with up to 30 nodes [NFR16]

---

### Story 11.5: Right Panel — Detail Drawer (Worker & Flow Line)

As a user,
I want to click any node or flow line and see detailed information in the right panel,
So that I can drill down into any component's current state and reasoning.

**Acceptance Criteria:**

**Given** the detail drawer is displayed (380-500px width)
**When** no item is selected
**Then** the drawer shows: "Click a node or flow line to inspect"

**Given** a worker (Dev) node is clicked
**When** the detail drawer populates
**Then** it shows: reasoning tab (real-time streaming, terminal-like monospace), files tab (read/written files with diffs), git tab (commits, diffs, branch status), shell tab (command log with output) [FR82, FR83]
**And** metadata bar shows: story link, branch, architecture context, token counter, elapsed time
**And** reasoning auto-scrolls with "Jump to latest" button when user scrolls up

**Given** a flow line is clicked
**When** the detail drawer populates
**Then** it shows the full exchange: question asked, response given, spec file cited, timestamp, latency [FR86]

---

### Story 11.6: Right Panel — Detail Drawer (QA Verifier, QA Guardian, SoT, BMad Master)

As a user,
I want specialized detail views for each agent type,
So that I can see the most relevant information for each component.

**Acceptance Criteria:**

**Given** a QA Verifier node is clicked
**When** the detail drawer populates
**Then** it shows: use case checklist with PASS/FAIL/RUNNING/SKIPPED/PENDING per use case, screenshots inline (expandable to lightbox), DB query results, API responses, timing data, and overall verdict progress bar [FR84]

**Given** the QA Guardian node is clicked
**When** the detail drawer populates
**Then** it shows: testing tab (current test target, methodology, live evidence), deliberation tab (participating concerns, positions), coverage tab (mini confidence map sorted by lowest scores) [FR85]

**Given** the Source of Truth node is clicked
**When** the detail drawer populates
**Then** it shows two tabs: Watch Log (chronological spec changes, impact analyses) and Q&A History (every query from every agent with citations) [FR87]

**Given** the BMad Master node is clicked
**When** the detail drawer populates
**Then** it shows: workflow tab (visual phase indicator), dependencies tab (mini dependency graph), merges tab (merge queue with PR status), queue tab (execution queue with priority and status) [FR88]

---

### Story 11.7: Dashboard Shell — Global Layout & WebSocket Connection

As a user,
I want the dashboard to have a persistent shell with top bar, tab bar, and WebSocket connection to the Gateway,
So that I always have navigation, global controls, and real-time data.

**Acceptance Criteria:**

**Given** the dashboard URL is loaded in a browser
**When** the application initializes
**Then** the global shell renders: 48px top bar, 40px tab bar, 48px solicitation bar at bottom (UX2)
**And** the three-panel layout renders with CSS Grid: `minmax(250px, 350px) 1fr minmax(380px, 500px)` plus bottom blackboard feed (UX1)
**And** panel dividers are draggable for user customization
**And** WebSocket connects to `ws://127.0.0.1:18789` with auto-reconnect on disconnect
**And** tab bar shows tabs: Dashboard, Confidence, Concerns, Stories, Timeline, Cost, YOLO Queue, Evidence, Config (UX3)
**And** each tab shows a dot badge for pending items (e.g., red badge on Concerns for deadlocked count)
**And** dashboard requires authentication (basic auth minimum) [NFR11]
**And** dark mode only — Grey-950 background, agent-specific colors (UX4, UX11)
**And** typography: Inter for UI, JetBrains Mono for code (UX5)

---

## Epic 12: Admin Dashboard — Blackboard UI

Build the blackboard feed, confidence map view, concerns board, and alert panel UI components that display the shared blackboard state.

### Story 12.1: Confidence Map View

As a user,
I want a visual heatmap of every spec section with its confidence score,
So that I can see at a glance which areas of the system are well-validated and which need attention.

**Acceptance Criteria:**

**Given** the Confidence Map view tab is selected
**When** the view renders
**Then** it displays a heatmap of every spec section with its score (0-100%) [FR92a, FR25e]
**And** color gradient: green >80%, yellow 50-80%, red <50%, grey with diagonal stripe for NOT TESTED [FR92b]
**And** layout: each spec file as a labeled row, sections as rectangular cells within each row
**And** overall system confidence score (weighted average) displayed prominently at top-right (24px font) with progress bar [FR92e]
**And** untested sections listed in a dedicated "Untested Sections" sidebar (250px, right side) [FR92d]
**And** clicking any cell opens a slide-over panel showing: section name, score, last test date, QA Guardian evidence, Source of Truth citation, linked stories, confidence history sparkline, linked concerns [FR92c]
**And** confidence score changes animate: number counter transition (500ms), background color crossfade (500ms)

---

### Story 12.2: Blackboard Feed — Real-Time Stream

As a user,
I want a persistent real-time feed showing all blackboard activity,
So that I can follow the deliberation between the three permanent agents.

**Acceptance Criteria:**

**Given** the Dashboard view is active and the blackboard feed strip is visible (160px height, resizable)
**When** agents post to the blackboard
**Then** posts appear in real-time with a fade-in animation (200ms) [FR89]
**And** each post is tagged with agent icon (color-coded: SoT=teal, BMM=indigo, QAG=emerald) and name [FR90]
**And** timestamps show absolute time (HH:MM:SS), relative on hover
**And** user can scroll back through full history with infinite scroll [FR91]
**And** "Jump to latest" floating button appears when scrolled up
**And** concern lifecycle color-coding: open=yellow, investigating=blue, consensus=green, deadlock/escalated=red pulsing, resolved=grey [FR92]
**And** filter button for agent, concern ID, or post type
**And** expand button to take 50% of viewport height
**And** real-time latency under 1 second from agent post to UI display [NFR27]

---

### Story 12.3: Concerns Board View

As a user,
I want a dedicated view showing all concerns grouped by lifecycle status,
So that I can see the deliberation state and respond to deadlocked concerns.

**Acceptance Criteria:**

**Given** the Concerns Board view tab is selected
**When** the view renders
**Then** concerns are grouped by lifecycle status: Deadlocked at top (most urgent), then investigating, then open [FR92f]
**And** within each group, sorted by priority (HIGH first) then recency
**And** each concern card shows: ID, priority badge, title, status, each agent's latest one-line position
**And** deadlocked concerns show "Needs Your Input" red banner with [Respond] button [FR92h]
**And** each card expands inline to show full history: all agent posts, evidence, lifecycle transitions [FR92g]
**And** Archive button switches to Resolved Archive view with full decision trail [FR92i]
**And** filter by priority, agent, keyword, date range

---

### Story 12.4: Alert Panel — Deadlock Escalation UI

As a user,
I want the alert panel to activate on deadlock showing full context from all three agents,
So that I can make informed decisions with complete evidence.

**Acceptance Criteria:**

**Given** a concern reaches `deadlock` status
**When** the alert panel activates
**Then** it slides in as a 600px overlay panel or top banner [FR93]
**And** displays three agent sections with their positions:
**And** Source of Truth: spec citations with "View in context" links [FR94]
**And** QA Guardian: test evidence with screenshots (thumbnails, click to lightbox), measurements, traces [FR94]
**And** BMad Master: feasibility analysis and resource impact [FR94]
**And** multi-line text area for user response with placeholder text
**And** note: "Source of Truth will cross-reference your response against existing specs before applying changes"
**And** [Submit Response] and [Defer for Later] buttons [FR95]
**And** after resolution, alert moves to Resolved Archive with toast notification [FR96]
**And** when alerts are pending on a different view, Dashboard tab shows red pulsing badge
**And** focus management: on activation, focus moves to alert panel; on dismiss, returns to previous focus (UX15)

---

## Epic 13: Admin Dashboard — Secondary Views & Controls

Build the timeline, story board kanban, cost/resources, YOLO review queue, and verification evidence views.

### Story 13.1: Timeline View

As a user,
I want a chronological timeline of all system events that is filterable and searchable,
So that I can audit every action the system has taken.

**Acceptance Criteria:**

**Given** the Timeline view tab is selected
**When** the view renders
**Then** it displays a vertical timeline (newest at top) of all system events [FR104]
**And** each event shows: timestamp, agent icon, description, and category tags
**And** category tags (clickable pills for filtering): container, verification, blackboard, confidence, story, spec-change, deployment, solicitation, alert, git
**And** filter dropdown for agent, event type, date range picker
**And** free-text search that searches descriptions, agent names, story IDs [FR117]
**And** terminated container events show "Load Full Reasoning" button [FR116]
**And** infinite scroll loading events in pages of 50
**And** historical reasoning loads in under 5 seconds [NFR7]

---

### Story 13.2: Story Board Kanban View

As a user,
I want a Kanban board showing all stories with their current status,
So that I can see the flow of work through the pipeline.

**Acceptance Criteria:**

**Given** the Story Board view tab is selected
**When** the view renders
**Then** it displays seven columns: Backlog, In Dev, Verifying, In Review, Validated, Done, Obsolete [FR105]
**And** each story card shows: story ID and title, assigned container icon, branch name, verification status, dependency indicators, injected tag (if applicable), priority indicator
**And** cards are NOT manually draggable — positions reflect system state driven by BMad Master
**And** clicking a card opens a story detail slide-over: full story content, linked spec sections, verification evidence, git history

---

### Story 13.3: Cost & Resources View

As a user,
I want to see token consumption, container uptime, API costs, and budget tracking,
So that I can monitor and control the system's resource usage.

**Acceptance Criteria:**

**Given** the Cost & Resources view tab is selected
**When** the view renders
**Then** it displays total spend and running rate [FR106]
**And** token consumption table broken down by agent and model tier (Opus/Sonnet/Haiku)
**And** container uptime: permanent agents show continuous time, ephemeral show aggregate
**And** budget progress bar: green to amber at 70%, red at 90%
**And** cost trend sparkline chart showing hourly/daily spend
**And** estimated remaining cost based on current rate and remaining stories

---

### Story 13.4: YOLO Review Queue View

As a user,
I want to review all best-effort decisions the system made in YOLO mode,
So that I can accept or override decisions that may need human judgment.

**Acceptance Criteria:**

**Given** the YOLO Review Queue view tab is selected
**When** the view renders
**Then** it displays all best-effort decisions from yolo-decisions.json [FR107]
**And** each decision card shows: decision ID, asking agent, original question, spec context, system's decision, confidence percentage
**And** confidence badge: green >80%, amber 50-80%, red <50%
**And** [Accept] confirms the decision
**And** [Override] opens inline text input — override propagates through Source of Truth like a regular solicitation response
**And** [Accept All Shown] button for rapid triage of high-confidence decisions

---

### Story 13.5: Verification Evidence View

As a user,
I want to browse QA Verifier run results with screenshots, logs, and pass/fail per use case,
So that I can inspect the evidence behind every verification decision.

**Acceptance Criteria:**

**Given** the Verification Evidence view tab is selected
**When** the view renders
**Then** it displays QA Verifier runs listed chronologically (most recent first) [FR108]
**And** each run shows: story, timestamp, overall verdict, use case count
**And** each use case is expandable: result, duration, screenshots (thumbnails, click to lightbox), DB query results (table format), API responses (code blocks), browser interaction logs
**And** spec citation links per use case (click opens spec in left panel)
**And** failed use cases show expected vs actual with deviation highlighted
**And** filter by story, result (pass/fail), date range

---

## Epic 14: Historical Reasoning & Reporting

Implement persistent logging of all container reasoning, blackboard history, searchable audit trail, and coverage/assertion/cost reports.

### Story 14.1: Container Reasoning Persistence

As a user,
I want all container reasoning (prompts, thinking, tool calls, file ops, git diffs) persisted after termination,
So that I can inspect what any container did at any point in time.

**Acceptance Criteria:**

**Given** an ephemeral container is executing
**When** it performs any action
**Then** the full reasoning chain is logged: prompts received, internal thinking, tool calls made, file operations, git diffs, verification evidence [FR114]
**And** logs are persisted to `.system/containers/history/{container-id}.json`
**And** logs survive container termination
**And** historical storage supports 30+ days of continuous operation [NFR17]

---

### Story 14.2: Blackboard History Persistence & Audit Trail

As a user,
I want the full blackboard history and every system event persisted and searchable,
So that I have a complete audit trail of the system's decisions and actions.

**Acceptance Criteria:**

**Given** the system is running
**When** any event occurs (blackboard post, container lifecycle, verification, spec change, deployment, solicitation)
**Then** the full blackboard history is persisted: confidence map changes, concern lifecycle transitions, agent posts, resolved archive [FR115]
**And** the system maintains a full audit trail of every event, decision, and state change [FR118]
**And** all data is stored in `.system/` directory files

---

### Story 14.3: Historical Reasoning Retrieval in Dashboard

As a user,
I want to load full historical reasoning for any terminated container from the Timeline view,
So that I can understand what happened inside containers that no longer exist.

**Acceptance Criteria:**

**Given** the Timeline view shows a terminated container event
**When** the user clicks "Load Full Reasoning"
**Then** the Detail Drawer populates with the full reasoning chain as if the container were alive [FR116]
**And** all content is static (no streaming), with a "HISTORICAL" badge in the header
**And** the user can search within the reasoning (Ctrl+F)
**And** tool calls link to files, git diffs link to repository state at that time
**And** loading completes in under 5 seconds [NFR7]

---

### Story 14.4: Searchable History

As a user,
I want to search historical data by agent, story, time range, and content,
So that I can find specific decisions, actions, or reasoning across the system's history.

**Acceptance Criteria:**

**Given** the Timeline or history views are active
**When** the user enters search criteria
**Then** historical reasoning is searchable by: agent name, story ID, time range, and free-text content [FR117]
**And** search results highlight matching terms
**And** results link to the relevant detail view (container reasoning, blackboard post, verification evidence)

---

### Story 14.5: Coverage Map Report

As a user,
I want a coverage map linking spec requirements to stories to code to verification evidence to E2E results,
So that I can trace any requirement from specification through to validated implementation.

**Acceptance Criteria:**

**Given** the system has built and verified stories
**When** the coverage map report is generated
**Then** it links: spec requirements -> stories -> code changes -> QA Verifier evidence -> E2E assertion results [FR119]
**And** gaps are highlighted (requirements with no story, stories with no verification, etc.)

---

### Story 14.6: Assertion Report

As a user,
I want an assertion report from the confidence map showing current confidence per spec section with evidence links,
So that I have a snapshot of system health grounded in evidence.

**Acceptance Criteria:**

**Given** the confidence map has data
**When** the assertion report is generated
**Then** it shows current confidence level per spec section [FR120]
**And** each section links to the evidence (QA Guardian test results, screenshots, measurements)
**And** untested sections are highlighted

---

### Story 14.7: Cost Report

As a user,
I want a cost report with token usage per agent per model and total API spend,
So that I can understand and optimize the system's operational costs.

**Acceptance Criteria:**

**Given** the system has been running and consuming tokens
**When** the cost report is generated
**Then** it shows token usage broken down by: agent, model tier (Opus/Sonnet/Haiku), and time period [FR121]
**And** total API spend is calculated
**And** trends over time are included

---

## Epic 15: Operating Modes & System Lifecycle

Implement Supervised and YOLO operating modes, runtime mode switching, pause/resume (per-container and global), stop with full state persistence, and resume from stop.

### Story 15.1: Supervised Mode with Approval Gates

As a user,
I want the system to operate in Supervised mode with approval gates at defined transitions,
So that I can review and approve key decisions before they take effect.

**Acceptance Criteria:**

**Given** the system is in Supervised mode
**When** a pipeline reaches an approval gate (e.g., merge to main, story completion)
**Then** a banner appears at the top of the active view: story, QA Verifier results, and Approve/Reject/Inspect buttons [FR71, FR110]
**And** the pipeline pauses at that gate until the user approves or rejects
**And** multiple pending approvals stack vertically (max 3 visible, "+N more" overflow)
**And** Inspect opens the Verification Evidence view filtered to the relevant story

---

### Story 15.2: YOLO Mode with Auto-Approval

As a user,
I want the system to operate in YOLO mode where all gates auto-approve and best-effort decisions are logged,
So that the system can run fully autonomously when I am not available.

**Acceptance Criteria:**

**Given** the system is in YOLO mode
**When** a pipeline reaches an approval gate
**Then** the gate auto-approves and the pipeline continues [FR72]
**And** all auto-approval decisions are logged with context
**And** best-effort decisions on ambiguous situations are logged to yolo-decisions.json with confidence levels
**And** the YOLO Review Queue accumulates decisions for later user review

---

### Story 15.3: Runtime Mode Switching

As a user,
I want to switch between Supervised and YOLO modes at any time via the dashboard,
So that I can adjust the system's autonomy level based on my availability.

**Acceptance Criteria:**

**Given** the dashboard top bar displays the mode toggle
**When** the user clicks the mode toggle
**Then** a segmented control shows: SUPERVISED (indigo fill) and YOLO (amber fill) [FR73, FR109]
**And** switching triggers a confirmation dialog: "Switch to YOLO mode? All approval gates will auto-approve." (or equivalent for switching to Supervised)
**And** the toggle takes effect on the next pipeline step — currently running steps complete under the previous mode
**And** the mode change is immediate and persistent across page reloads

---

### Story 15.4: Pause/Resume — Per-Container and Global

As a user,
I want to pause and resume individual containers or the entire system,
So that I can control system activity at a granular level.

**Acceptance Criteria:**

**Given** the dashboard top bar has Pause and Resume buttons
**When** the user clicks Pause
**Then** a dropdown offers: "Pause All" (global) and "Pause Container..." (opens picker) [FR111]
**And** pausing a container suspends its current work without terminating
**And** pausing all suspends the entire system (no new containers, running ones paused)
**And** Resume mirrors: "Resume All" and "Resume Container..."
**And** buttons show disabled state when already paused/resumed

---

### Story 15.5: Stop with Full State Persistence

As a user,
I want to stop the system cleanly with all state saved,
So that I can shut down and resume later without losing any work.

**Acceptance Criteria:**

**Given** the system is running
**When** the user clicks "Stop" (red outline button) and confirms
**Then** the system performs the stop protocol [FR112]:
**And** BMad Master pauses execution queue, no new containers launched
**And** running containers checkpoint (save current step, files written, last commit)
**And** Lobster pipeline positions saved [NFR20]
**And** full blackboard state serialized (confidence map, open concerns, agent loop positions) [NFR21]
**And** pending solicitations preserved
**And** verification progress saved (last tested use case)
**And** system snapshot written to `.system/state/system-snapshot.json`
**And** all containers terminated gracefully, permanent agents shut down
**And** the UI transitions to "Stopped" state: nodes greyed, "System Stopped" banner, prominent [Resume] button
**And** 100% of state is preserved — no work lost [NFR21]

---

### Story 15.6: Resume from Stop

As a user,
I want to resume the system from a stopped state with all state restored,
So that the system continues exactly where it left off.

**Acceptance Criteria:**

**Given** the system was previously stopped with state persisted
**When** the user clicks "Resume"
**Then** the system performs the resume protocol [FR113]:
**And** Gateway restarts permanent agents
**And** system snapshot loaded from `.system/state/`
**And** blackboard restored (confidence map, concerns, archive)
**And** agent loops resume from last trigger point
**And** Lobster pipelines resume from last completed step (resume tokens) [NFR20]
**And** containers rebuilt and resume from checkpoints
**And** QA Verifier resumes from last tested use case
**And** pending solicitations re-displayed
**And** continuous loop resumes
**And** UI animates nodes back to life: containers spin up, "Restoring state..." overlay
**And** resume fidelity: 100% state recovery [NFR21]

---

## NFR Coverage Summary

All non-functional requirements are addressed across the epics:

| NFR | Addressed In |
|---|---|
| NFR1 | Story 1.4 (indexing performance) |
| NFR2 | Story 2.2 (impact analysis performance) |
| NFR3 | Story 11.3 (dashboard render performance) |
| NFR4 | Story 7.4, 11.7 (WebSocket propagation) |
| NFR5 | Story 3.1 (container spin-up time) |
| NFR6 | Story 5.1 (browser test latency) |
| NFR7 | Story 13.1, 14.3 (historical reasoning load time) |
| NFR8 | Story 4.1 (session-authenticated WebSocket) |
| NFR9 | Story 7.5 (container least-privilege) |
| NFR10 | Story 1.5, 8.1 (secure credential storage) |
| NFR11 | Story 11.7 (dashboard authentication) |
| NFR12 | Story 7.5 (sensitive files not mounted) |
| NFR13 | Story 1.4 (50 file support) |
| NFR14 | Story 3.4 (8 concurrent containers) |
| NFR15 | Story 3.4 (100 stories) |
| NFR16 | Story 11.4 (60fps with 30 nodes) |
| NFR17 | Story 14.1 (30+ days storage) |
| NFR18 | Story 1.4 (crash recovery) |
| NFR19 | Story 3.1 (worker isolation) |
| NFR20 | Story 15.5, 15.6 (pipeline resume) |
| NFR21 | Story 15.5, 15.6 (100% state recovery) |
| NFR22 | Story 3.3 (idempotent status updates) |
| NFR23 | Story 8.2 (atomic git ops) |
| NFR24 | Story 6.5 (smart skip-and-continue) |
| NFR25 | Story 6.7 (anti-blocking) |
| NFR26 | Story 4.1 (blackboard resilience) |
| NFR27 | Story 4.6, 12.2 (real-time feed latency) |
| NFR27a | Story 4.2, 12.1 (confidence map update latency) |
| NFR27b | Story 4.3 (atomic concern transitions) |
| NFR28 | Story 1.1, 4.1 (no Gateway modifications) |
| NFR29 | Story 3.2, 7.3 (standard BMAD definitions) |
| NFR30 | Story 7.1 (standard Lobster format) |
| NFR31 | Story 8.3 (gh CLI integration) |
| NFR32 | Story 7.1, 7.4 (stateless idempotent integration) |
| NFR33 | Story 2.1, 4.1 (native agentToAgent protocol) |
