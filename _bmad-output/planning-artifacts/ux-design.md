---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-03-core-experience
  - step-04-emotional-response
  - step-05-inspiration
  - step-06-design-system
  - step-07-defining-experience
  - step-08-visual-foundation
  - step-09-design-directions
  - step-10-user-journeys
  - step-11-component-strategy
  - step-12-ux-patterns
  - step-13-responsive-accessibility
  - step-14-complete
inputDocuments:
  - "prd.md"
  - "system-spec-distillate.md"
workflowType: ux-design
---

# UX Design Specification - AutoKDA

**Author:** Khalid
**Date:** 2026-03-21

---

## Design Philosophy

Imagine you are the conductor of an orchestra that never stops playing. Dozens of musicians come and go — some play a movement, bow, and leave — but three principals sit permanently in the first chairs, conferring in low voices, watching the score, watching the audience, watching each other. You need to hear every instrument, follow every passage, read the principals' deliberations, and step in only when they cannot agree. Your podium is the AutoKDA dashboard.

The design philosophy rests on five pillars:

**1. Total Situational Awareness.** The user must possess complete, sharp, detailed knowledge of system state at any instant. Not summaries. Not progress bars. The real thing — every container's reasoning, every blackboard post, every confidence score, every concern lifecycle transition. The dashboard is not a status page; it is the cockpit of a living system.

**2. Progressive Disclosure Without Loss.** The three-panel layout presents the high-level orchestra at a glance (center node graph), the source material on the left (specs and docs), and infinite depth on the right (detail drawer). Every click drills deeper. Nothing is hidden — it is layered.

**3. Non-Blocking Asynchrony.** The system never waits for the user. The UX mirrors this: solicitations queue, alerts accumulate, the blackboard streams. The user participates when present. The interface never guilts, never blocks, never demands immediate attention — but it never hides urgency either.

**4. Evidence Over Assertion.** Every claim in the UI is backed by traceable evidence: spec citations, screenshots, database query results, git diffs, timestamps. The user never sees "test passed" without being one click from the screenshot that proves it.

**5. Temporal Navigation.** The system runs for days, weeks. The UX must let the user travel through time — load historical reasoning from terminated containers, scroll the blackboard back to last Tuesday, replay a verification run from three days ago. The present is the default view; the past is always reachable.

## Information Architecture

### Primary Navigation Model

The dashboard uses a **persistent shell** with tab-based view switching. The shell contains the global controls (mode toggle, pause/resume, stop) and the solicitation bar. Views occupy the remaining viewport.

```
+------------------------------------------------------------------+
| [AutoKDA]  [Mode: YOLO/Supervised]  [Pause|Resume]  [Stop]       |
|  Tabs: [Dashboard] [Confidence] [Concerns] [Stories] [Timeline]  |
|        [Cost] [YOLO Queue] [Evidence] [Config]                   |
+------------------------------------------------------------------+
|                                                                    |
|                     < Active View Area >                           |
|                                                                    |
+------------------------------------------------------------------+
| SOLICITATION BAR: [!] 3 pending questions                  [>>]  |
+------------------------------------------------------------------+
```

### View Hierarchy

| View | Purpose | Primary FR Coverage |
|---|---|---|
| Dashboard (default) | Three-panel core layout + blackboard feed | FR74-FR92 |
| Confidence Map | Heatmap of spec-section confidence | FR92a-FR92e, FR25 |
| Concerns Board | All open/investigating/resolved concerns | FR92f-FR92i, FR26-FR27a |
| Story Board | Kanban of all stories | FR105 |
| Timeline | Chronological event audit trail | FR104, FR114-FR118 |
| Cost & Resources | Token, container, budget tracking | FR106 |
| YOLO Review Queue | Best-effort decisions awaiting review | FR107 |
| Verification Evidence | QA Verifier run results | FR108 |
| Config | System configuration | FR100-FR103 |

### Information Flow

```
User's Eyes
    |
    +-- Shell (always visible)
    |     +-- Global controls (FR109-FR113)
    |     +-- Solicitation bar (FR97-FR99)
    |     +-- Tab navigation
    |
    +-- Dashboard View
    |     +-- Left Panel: Document Explorer
    |     |     +-- /specs/ browser (FR74)
    |     |     +-- /docs/ viewer (FR75-FR76)
    |     +-- Center Panel: Live System Map (FR77-FR82)
    |     +-- Right Panel: Detail Drawer (FR83-FR88)
    |     +-- Bottom Strip: Blackboard Feed (FR89-FR92)
    |
    +-- Secondary Views (FR92a-FR108)
    |
    +-- Alert Panel (overlay, FR93-FR96)
```

## Component Specifications

### Global Shell

The shell is a fixed container that persists across all views. Height: 48px top bar + 40px tab bar + 48px solicitation bar at bottom. The active view occupies everything between.

#### Top Bar

```
+------------------------------------------------------------------+
| [A] AutoKDA          SUPERVISED  [||Pause] [Resume>] [Stop!]     |
|                       ^^^^^^^^                                    |
|                     mode toggle                                   |
+------------------------------------------------------------------+
```

- **Logo/Title:** Left-aligned. "AutoKDA" in semibold. Clicking returns to Dashboard view.
- **Mode Toggle:** Center. A segmented control: `SUPERVISED | YOLO`. The active segment is filled. SUPERVISED = indigo fill. YOLO = amber fill. Switching triggers a confirmation dialog: "Switch to YOLO mode? All approval gates will auto-approve." Toggle takes effect on next pipeline step (FR73, FR109).
- **Pause Button:** Splits into dropdown on hover: "Pause All" (global) or "Pause Container..." (opens picker). Icon: `||`. Disabled state when already paused (FR111).
- **Resume Button:** Mirrors pause. "Resume All" or "Resume Container..." (FR111).
- **Stop Button:** Red outline button. Triggers confirmation: "Stop all system activity? Full state will be persisted for resume." On confirm, system serializes all state (FR112). Button changes to "Resume System" after stop (FR113).

#### Tab Bar

Horizontal tab strip below the top bar. Each tab shows a dot badge for pending items (e.g., Concerns tab shows red badge with count of deadlocked concerns, YOLO Queue shows amber badge with unreviewed decision count).

#### Solicitation Bar (FR97-FR99)

Pinned to the bottom of the viewport. Always visible across all views.

```
+------------------------------------------------------------------+
| [!] "Dev env details needed: hosting, DB, runtime" — Source of   |
|     Truth, HIGH, 2 min ago, no best-effort yet                   |
|     [Answer] [Defer] [Dismiss]                    [3 more >>]    |
+------------------------------------------------------------------+
```

- Shows the highest-priority pending solicitation inline.
- **Agent icon** + name of asking agent(s). If from blackboard escalation, shows all three agent icons.
- **Priority badge:** HIGH (red), MED (amber), LOW (grey).
- **Timestamp:** Relative ("2 min ago") with absolute on hover.
- **Best-effort indicator:** If system made a YOLO decision while waiting, shows: "System decided: 25 items (confidence: 72%)" with an amber tag.
- **Actions:** `[Answer]` opens an inline text input that expands the bar to ~120px. `[Defer]` moves it to the back of the queue. `[Dismiss]` archives without answering (confirmation required in Supervised mode).
- **Overflow:** `[N more >>]` expands to a full solicitation list panel sliding up from the bottom (max 50% viewport height), scrollable, sortable by priority/time.

### Dashboard View (Default) — Three-Panel Layout

This is the primary view. It divides the active view area into three columns plus a bottom strip.

```
+------------------+---------------------------+-------------------+
|                  |                           |                   |
|   LEFT PANEL     |      CENTER PANEL         |   RIGHT PANEL     |
|   Document       |      Live System Map      |   Detail Drawer   |
|   Explorer       |      (React Flow)         |                   |
|                  |                           |                   |
|   250px min      |      flex: 1              |   380px min       |
|   350px max      |      (fills remaining)    |   500px max       |
|   resizable      |                           |   resizable       |
|                  |                           |                   |
+------------------+---------------------------+-------------------+
|                  BLACKBOARD FEED                                 |
|                  160px height, resizable                         |
+------------------------------------------------------------------+
```

Total layout: CSS Grid with `grid-template-columns: minmax(250px, 350px) 1fr minmax(380px, 500px)` and `grid-template-rows: 1fr minmax(120px, 200px)`. Panel dividers are draggable for user customization.

#### Left Panel: Document Explorer (FR74-FR76)

Split vertically into two sections with a draggable divider. Default split: 50/50.

**Top Section: /specs/ Browser**

```
+--------------------+
| SPECIFICATIONS  [+]|
|--------------------|
| > product-vision.md|
|   * modified 2m ago|
|   [yellow dot]     |
| > business-model.md|
|   last processed   |
| > compliance.md    |
|   last processed   |
| v technical.md     |  <-- expanded, showing sections
|   |-- 1. Runtime   |
|   |-- 2. Perf      |
|   `-- 3. Security  |
|--------------------|
| [Drop files here]  |
+--------------------+
```

- **File tree:** Collapsible directory listing. Each file shows:
  - Name (monospace font)
  - Last-modified timestamp (relative)
  - **Change indicator:** Yellow dot if file changed since last Source of Truth processing. Green check if processed. Pulsing yellow if Source of Truth is currently indexing it.
- **Inline editor:** Clicking a file opens it in-place using CodeMirror 6 with Markdown syntax highlighting, live preview toggle (split or tab), and standard editing keybindings. Saves trigger a spec change that Source of Truth detects on next heartbeat (FR74).
- **Drag-drop upload:** The bottom area accepts file drops. Dragging over highlights the entire top section with a dashed blue border and "Drop to add to /specs/" message.
- **[+] button:** Opens a file creation dialog (name + initial content).

**Bottom Section: /docs/ Artifact Viewer**

```
+--------------------+
| ARTIFACTS     [v]  |
|--------------------|
| project-brief.md   |
|   by: Analyst       |
|   status: Done      |
| prd.md              |
|   by: PM            |
|   status: Done      |
| architecture.md     |
|   by: Architect     |
|   status: In Review |
| stories/            |
|   story-2.1.md      |
|     status: Verifying|
|     [injected] tag  |
|   story-3.1.md      |
|     status: In Dev  |
+--------------------+
```

- **Read-only.** Files open in a Markdown renderer (not editor). No editing controls.
- **Metadata per file:** Authoring agent (icon + name), timestamp, status badge.
- **Status badges:** Color-coded pills:
  - `Drafted` (grey), `In Dev` (blue), `Verifying` (amber), `In Review` (purple), `Validated` (green), `Done` (green, filled), `Obsolete` (strikethrough, grey).
- **Injected tag:** Stories created from mid-flight spec changes show an "injected" pill (amber outline) linking to the triggering spec change in the Timeline view (FR76).

#### Center Panel: Live System Map (FR77-FR82)

The heart of the dashboard. A React Flow canvas showing the living topology of the system.

```
+-------------------------------------------------------+
|                                                       |
|  [Source of Truth]---[BLACKBOARD]---[QA Guardian]     |
|         |                |               |            |
|         +--------[BMad Master]--------+               |
|                  /    |    \                           |
|                 /     |     \                          |
|          [Analyst] [Dev-1] [Dev-2]                     |
|                       |                                |
|                  [QA Verifier]                         |
|                                                       |
|                              [zoom +/-] [fit] [mini]  |
+-------------------------------------------------------+
```

**Permanent Nodes (always visible, top row):**

Three nodes pinned to the top of the canvas in a horizontal arrangement. Between them, a visual "blackboard" element — a rounded rectangle with a subtle texture (like a chalkboard) — connects all three with bidirectional lines. When any agent posts to the blackboard, a pulse animation travels along its connection line to the blackboard center, then ripples outward to the other two agents.

Each permanent node is a card (180px x 120px) with:
- **Header:** Agent icon (distinctive per persona) + name
- **Status indicator:** Colored dot + label
  - `idle` = grey, dim pulse
  - `thinking` = amber, slow pulse
  - `executing` = green, steady glow
  - `verifying` = blue, sweep animation
  - `blackboard-active` = purple, bright pulse
  - `blocked` = red, urgent pulse
- **Current activity:** One line of text, e.g., "Indexing specs/compliance.md" or "Deliberating Concern #12"
- **Mini metrics:** Token count (formatted: "12.4K"), elapsed time since last action

**Blackboard Visualization:**

The blackboard sits visually between the three permanent nodes as a shared element — not a node itself, but a glowing area. It shows a mini counter: "3 open concerns | Confidence: 74%". The glow color reflects system health: green (>80% confidence, 0 deadlocks), amber (50-80% or concerns investigating), red (<50% or deadlock active).

**Ephemeral Nodes (appear/disappear with container lifecycle):**

Positioned below the permanent nodes, arranged by story dependency (left-to-right = dependency order, top-to-bottom = parallel tracks). Slightly smaller cards (160px x 100px).

- **Spin-up animation:** Node fades in over 300ms with a subtle expand effect. Connection line draws from BMad Master to new node.
- **Active state:** Card shows persona icon, status, assigned story ID, branch name, mini progress indicator.
- **QA Verifier nodes:** Visually distinct — bordered with a verification badge icon. Shows "Testing use case 3/7" with a small progress bar.
- **Termination animation:** Node dims, shrinks over 500ms, then fades out. A ghost outline remains for 3 seconds with a checkmark (approved) or X (rejected).

**Flow Lines (FR80):**

Animated directional lines (SVG paths with CSS animation) between nodes. Each line carries a floating label:
- BMad Master → Dev: "Story 2.1 assigned"
- Dev → BMad Master: "Proof submitted"
- BMad Master → QA Verifier: "Verification: use case 3/7"
- Any → Source of Truth: "Query: checkout tax rules?"
- Source of Truth → Any: "Citation: business-model.md section 4.3"

Labels appear on hover by default. When a message is actively being sent, the label shows persistently with a traveling dot animation along the line.

**Canvas Controls (bottom-right overlay):**
- Zoom in/out buttons
- Fit-to-view button
- Minimap toggle (React Flow minimap in bottom-right corner, 150px x 100px)
- Pan: click-drag on canvas background

#### Right Panel: Detail Drawer (FR83-FR88)

Context-sensitive panel that updates based on what is selected in the center panel. When nothing is selected, shows a prompt: "Click a node or flow line to inspect."

**Header:** Selected item icon + name + close button (X). Below header: contextual tabs when applicable.

**Worker Node Selected (FR83):**

```
+-------------------+
| [Dev] Story 2.1   |
| Branch: story/2.1 |
| Status: Executing |
|===================|
| [Reasoning] [Files|
|  |Git] [Shell]    |
|-------------------|
| > Thinking...     |
| Reading arch.md   |
| sections 2.1-2.3  |
| ...               |
| Deciding: use     |
| PostgreSQL JSONB  |
| for flexible      |
| schema per spec   |
| section 4.2       |
|                   |
| > Tool: write_file|
| src/models/order  |
| .ts               |
| [diff view]       |
|                   |
| > Shell: npm test |
| 14 passed, 0 fail |
+-------------------+
```

- **Reasoning tab:** Real-time streaming text of the container's internal reasoning. Styled as a terminal-like monospace view with syntax highlighting for code blocks. Auto-scrolls to bottom. User can scroll up to pause auto-scroll (with "Jump to latest" button appearing).
- **Files tab:** List of files being read/written. Each entry expandable to show the content or diff.
- **Git tab:** Running list of git operations: commits, diffs, branch status. Diffs rendered with standard green/red diff highlighting.
- **Shell tab:** Shell command log with output. Commands in bold, output in regular weight.
- **Metadata bar:** At the top, below header: assigned story link, branch name, injected architecture context summary, token consumption counter, elapsed time.

**QA Verifier Node Selected (FR84):**

```
+-------------------+
| [QA] Verifier     |
| Story 2.1         |
| Progress: 5/7 UC  |
|===================|
| Use Cases:        |
| [x] UC1: Login    |
|     PASS (2.1s)   |
|     [screenshot]  |
| [x] UC2: Browse   |
|     PASS (3.4s)   |
|     [screenshot]  |
| [x] UC3: Cart     |
|     FAIL          |
|     Expected: tax |
|     Actual: total |
|     [screenshot]  |
|     [DB query log]|
| [~] UC4: Checkout |
|     RUNNING...    |
|     [live screen] |
| [ ] UC5: ...      |
| [ ] UC6: ...      |
| [ ] UC7: ...      |
+-------------------+
```

- **Use case list:** Each use case from the spec citations displayed as a checklist item.
- **Status per use case:** PASS (green check), FAIL (red X with detail), RUNNING (blue spinner with live screenshot thumbnail), SKIPPED (grey dash with reason), PENDING (empty checkbox).
- **Evidence inline:** Each completed use case expandable to show: screenshot thumbnail (click to full-size lightbox), DB query results, API response bodies, timing data.
- **Overall verdict progress bar** at top: filled segments for pass (green), fail (red), skip (grey), remaining (empty).

**QA Guardian Node Selected (FR85):**

```
+-------------------+
| [QA Guardian]     |
| Holistic Testing  |
|===================|
| [Testing] [Delib] |
| [Coverage]        |
|-------------------|
| CURRENT TEST:     |
| Checkout flow     |
| multi-jurisdiction|
|                   |
| Latest Evidence:  |
| - Screenshot: tax |
|   breakdown miss  |
| - DB: orders tbl  |
|   has tax_detail  |
|   column = null   |
|                   |
| DRIFT DETECTIONS: |
| - Concern #12:    |
|   Tax breakdown   |
|   (investigating) |
| - Concern #13:    |
|   Page load time  |
|   (deadlock!)     |
+-------------------+
```

- **Testing tab:** Current test target, methodology, live evidence stream.
- **Deliberation tab:** Concerns this agent is participating in, with its posted positions and evidence.
- **Coverage tab:** Mini confidence map — list of spec sections with confidence scores, sorted by lowest first. Shows gaps.

**Source of Truth Node Selected (FR87):**

Two tabs: Watch Log and Q&A History.

- **Watch Log tab:** Chronological list of spec file events. Each entry: timestamp, file affected, change type (added/modified/deleted), impact analysis sent (expandable), BMad Master's response.
- **Q&A History tab:** Every query received from any agent. Each entry: timestamp, asking agent, question text, answer with spec citation (file, section, paragraph highlighted), response latency.

**BMad Master Node Selected (FR88):**

```
+-------------------+
| [BMad Master]     |
| Phase: Execution  |
|===================|
| [Workflow] [Deps] |
| [Merges] [Queue]  |
|-------------------|
| WORKFLOW PHASE:   |
| [====|---|---|-]  |
|  Anl  Pln Sol Exe |
|                   |
| ACTIVE:           |
| - Dev-1: Story 2.1|
|   branch: epic/1  |
| - Dev-2: Story 3.1|
|   branch: epic/2  |
|                   |
| MERGE QUEUE:      |
| 1. story/1.1 (PR) |
| 2. story/1.2 (wait|
|    for 1.1)       |
|                   |
| BLOCKED:          |
| - Story 4.1: deps |
|   on 2.1, 3.1     |
+-------------------+
```

- **Workflow tab:** Visual phase indicator (Analysis, Planning, Solutioning, Execution) with progress. Current phase highlighted.
- **Dependencies tab:** Mini dependency graph of stories (simplified tree view, not full React Flow). Shows which stories block which.
- **Merges tab:** Merge queue ordered by BMad Master's dependency-aware sequence. Each entry shows: story, branch, PR status (draft/ready/merged), merge order position.
- **Queue tab:** Execution queue — all pending stories with priority, assigned container (if any), status.

**Flow Line Selected (FR86):**

```
+-------------------+
| Source of Truth    |
|   --> BMad Master  |
| Exchange #47      |
|===================|
| TIME: 14:23:07    |
| LAT:  1.2s        |
|                   |
| QUERY:            |
| "What are the     |
| exact requirements|
| for multi-state   |
| tax display?"     |
|                   |
| RESPONSE:         |
| Citation:         |
| business-model.md |
| section 4.3, p2:  |
| "Order confirm    |
| must display      |
| itemized tax      |
| breakdown by      |
| jurisdiction..."  |
|                   |
| [View full file]  |
+-------------------+
```

- Full exchange content with exact citations, timestamps, and latency.
- Links to source files (opens in left panel spec viewer).

#### Blackboard Feed (FR89-FR92)

Pinned to the bottom of the Dashboard view. A horizontal strip, 160px default height, resizable upward.

```
+------------------------------------------------------------------+
| BLACKBOARD FEED                                    [filter] [^]  |
|------------------------------------------------------------------|
| 14:25 [QA Guardian] Concern #12 CREATED: "Payment checkout —    |
|       tax breakdown missing for multi-jurisdiction" [OPEN]       |
|       Priority: HIGH  [yellow background]                        |
|                                                                  |
| 14:26 [Source of Truth] Concern #12 POSITION: "Spec requires    |
|       itemized tax. See business-model.md §4.3" [INVESTIGATING] |
|       [blue background]                                          |
|                                                                  |
| 14:27 [BMad Master] Concern #12 POSITION: "Story 3.2 marked    |
|       Done. QA Verifier missed multi-juris path. Recommend      |
|       corrective story." [INVESTIGATING]                         |
|       [blue background]                                          |
|                                                                  |
| 14:28 [BMad Master] Concern #12 CONSENSUS: Creating Story 8.1  |
|       "Fix multi-jurisdiction tax display" [CONSENSUS]           |
|       [green background]                                         |
|                                                                  |
| 14:30 [QA Guardian] Confidence Update: business-model §4.3     |
|       74% → 35%  [red indicator]                                 |
+------------------------------------------------------------------+
```

- **Real-time streaming:** New posts appear at the bottom with a brief highlight animation (fade-in over 200ms).
- **Agent tagging:** Each post prefixed with agent icon (color-coded: Source of Truth = teal, BMad Master = indigo, QA Guardian = emerald) and name.
- **Timestamps:** Absolute time (HH:MM:SS), relative on hover.
- **Concern lifecycle coloring:**
  - `open` = yellow-50 background, yellow-400 left border
  - `investigating` = blue-50 background, blue-400 left border
  - `consensus` = green-50 background, green-400 left border
  - `deadlock` / `escalated` = red-50 background, red-400 left border, pulsing
  - `resolved` = grey-50 background, grey-300 left border
- **Confidence map updates:** Shown as inline entries with directional arrow and color indicator.
- **Filter button:** Opens a dropdown to filter by agent, concern ID, or post type.
- **Expand [^] button:** Expands the feed to take 50% of the viewport height for extended reading.
- **Scroll:** Infinite scroll upward through history. "Jump to latest" floating button when scrolled up.

### Alert Panel (FR93-FR96)

An overlay panel that activates when a concern reaches `deadlock` status. Slides in from the right as a modal-width panel (600px) overlaying the detail drawer, or as a banner at the top of the Dashboard view in compact mode.

```
+----------------------------------------------------------+
| [!] ALERT: Concern #13 — DEADLOCK — Needs Your Input    |
|----------------------------------------------------------|
|                                                          |
| CONCERN: "Checkout page loads in 4.2s. No spec target.  |
|           Acceptable?"                                   |
|                                                          |
| --- Source of Truth ---                                   |
| No performance target in specs for checkout.             |
| Spec says "fast checkout experience" — no number.        |
| Citation: specs/product-vision.md §3.2, paragraph 4     |
| [View in context]                                        |
|                                                          |
| --- QA Guardian ---                                       |
| Measured: 4.2s average over 10 runs.                     |
| Screenshots: [thumb1] [thumb2] [thumb3]                  |
| Network trace: 2.1s server, 2.1s render                  |
|                                                          |
| --- BMad Master ---                                       |
| Setting a target is a product decision.                  |
| Both 3s and 5s are equally implementable.                |
| Resource impact: ~2 story points if optimization needed. |
|                                                          |
|----------------------------------------------------------|
| YOUR RESPONSE:                                           |
| [                                                    ]   |
| [                                                    ]   |
|                                                          |
| Note: Source of Truth will cross-reference your response  |
| against existing specs before applying changes.          |
|                                                          |
|            [Submit Response]    [Defer for Later]         |
+----------------------------------------------------------+
```

- **Agent sections:** Each of the three permanent agents' positions displayed in dedicated sections with their icon and color.
- **Evidence inline:** Screenshots as thumbnails (click to lightbox), citations as links to spec viewer, measurements as formatted data.
- **Response input:** Multi-line text area. Placeholder text: "Your decision — e.g., 'Under 3 seconds. Add to specs.'"
- **Contradiction warning:** If Source of Truth detects a contradiction with existing specs after submission, a follow-up alert appears within this same panel: showing old spec, new response, asking which wins (FR11d-FR11f).
- **Archive:** After resolution, the alert moves to the Resolved Archive accessible from the Concerns Board. A brief "Resolved" toast notification appears.
- **Badge:** When alerts are pending and the user is on a different view, the Dashboard tab shows a red pulsing badge.

### Confidence Map View (FR92a-FR92e, FR25)

A dedicated full-view heatmap of every specification section and its confidence score.

```
+------------------------------------------------------------------+
| CONFIDENCE MAP                    Overall: 74% [=========--]     |
|------------------------------------------------------------------|
|                                                                    |
| specs/product-vision.md                                           |
| +----+----+----+----+----+----+                                   |
| |§1.1|§1.2|§2.1|§2.2|§3.1|§3.2|                                  |
| | 92%| 88%| 95%| 76%| 45%|GREY|                                  |
| |GRN |GRN |GRN |YLW |RED |GREY|                                  |
| +----+----+----+----+----+----+                                   |
|                                                                    |
| specs/business-model.md                                           |
| +----+----+----+----+----+----+----+                              |
| |§1.1|§2.1|§3.1|§3.2|§4.1|§4.2|§4.3|                             |
| | 98%| 91%| 85%| 82%| 90%| 88%| 35%|                             |
| |GRN |GRN |GRN |GRN |GRN |GRN |RED |                             |
| +----+----+----+----+----+----+----+                              |
|                                                                    |
| specs/compliance.md                                               |
| +----+----+----+----+                                             |
| |§1.1|§1.2|§2.1|§2.2|                                            |
| | 77%| 80%|GREY| 65%|                                            |
| |YLW |GRN |GREY|YLW |                                            |
| +----+----+----+----+                                             |
|                                                                    |
+------------------------------------------------------------------+
```

- **Layout:** Each spec file as a labeled row. Sections as rectangular cells in a grid within each row.
- **Color gradient:** Continuous gradient applied to each cell:
  - `> 80%` = green-500 to green-300 range
  - `50-80%` = yellow-500 to yellow-300 range
  - `< 50%` = red-500 to red-300 range
  - `NOT TESTED` = grey-200 with diagonal stripe pattern
- **Overall score:** Prominently displayed in the top-right. Large font (24px). Weighted average across all sections. Accompanied by a horizontal progress bar with the same color gradient.
- **Untested highlighting:** Grey-striped sections are also listed in a dedicated "Untested Sections" sidebar (right side, 250px) sorted by file, so the user never misses coverage gaps (FR92d).
- **Drill-down:** Clicking any cell opens a slide-over panel:
  - Section name and current score
  - Last test date + QA Guardian evidence (screenshots, measurements)
  - Source of Truth citation for this section
  - Linked stories (which stories implement this section)
  - Confidence history chart (sparkline showing score over time)
  - Linked concerns (open or resolved)

### Concerns Board (FR92f-FR92i, FR26-FR27a)

A dedicated view showing all concerns in their lifecycle state.

```
+------------------------------------------------------------------+
| CONCERNS BOARD                          [Archive] [Filter]       |
|------------------------------------------------------------------|
|                                                                    |
| --- DEADLOCKED (1) --- [red section header]                      |
| +--------------------------------------------------------------+ |
| | #13 [HIGH] Checkout page load time — no spec target          | |
| | Status: DEADLOCK — NEEDS YOUR INPUT                          | |
| | SoT: "No target in spec"  QAG: "4.2s measured"              | |
| | BM: "Product decision"    [Expand] [Respond]                 | |
| +--------------------------------------------------------------+ |
|                                                                    |
| --- INVESTIGATING (2) --- [blue section header]                   |
| +--------------------------------------------------------------+ |
| | #14 [MED] Search results ranking differs from spec intent    | |
| | SoT: gathering citations  QAG: running comparison tests     | |
| | BM: awaiting positions    [Expand]                           | |
| +--------------------------------------------------------------+ |
| +--------------------------------------------------------------+ |
| | #15 [LOW] Footer links missing privacy policy page           | |
| | ...                                                          | |
| +--------------------------------------------------------------+ |
|                                                                    |
| --- OPEN (1) --- [yellow section header]                          |
| +--------------------------------------------------------------+ |
| | #16 [MED] API rate limiting not implemented                  | |
| | Created by: QA Guardian, 5 min ago                           | |
| | [Expand]                                                     | |
| +--------------------------------------------------------------+ |
|                                                                    |
+------------------------------------------------------------------+
```

- **Grouped by lifecycle status:** Deadlocked at top (most urgent), then investigating, then open. Within each group, sorted by priority (HIGH first) then recency.
- **Concern cards:** Compact view showing ID, priority badge, title, current status, each agent's latest one-line position.
- **"Needs Your Input" flag:** Deadlocked concerns show a prominent red banner with direct `[Respond]` button that opens the Alert Panel.
- **Expand:** Each card expands inline to show full history: every agent post in chronological order, evidence attachments, lifecycle transitions with timestamps.
- **Archive button:** Switches to the Resolved Archive view — same layout but showing resolved concerns with decision, evidence, resulting actions (stories created, specs updated), and full agent contribution trail (FR27, FR27a).
- **Filter:** By priority, agent, keyword, date range.

### Story Board View (FR105)

Standard Kanban board with seven columns.

```
+--------+--------+--------+--------+--------+--------+--------+
|Backlog |In Dev  |Verify  |In Rev  |Valid   |Done    |Obsolete|
|--------|--------|--------|--------|--------|--------|--------|
|[S-4.1] |[S-2.1] |[S-1.2] |        |[S-1.1] |        |        |
| deps:  | Dev-1  | QA-V   |        | merged |        |        |
| 2.1,3.1| epic/1 | testing|        | to main|        |        |
|        |        |        |        |        |        |        |
|[S-5.1] |[S-3.1] |        |        |        |        |        |
|        | Dev-2  |        |        |        |        |        |
|        | epic/2 |        |        |        |        |        |
|        |        |        |        |        |        |        |
|[S-8.1] |        |        |        |        |        |        |
|injected|        |        |        |        |        |        |
|from #12|        |        |        |        |        |        |
+--------+--------+--------+--------+--------+--------+--------+
```

- **Columns:** `Backlog` | `In Dev` | `Verifying` | `In Review` | `Validated` | `Done` | `Obsolete`
- **Story cards:** Each card shows:
  - Story ID and title (truncated)
  - Assigned container icon (if active)
  - Branch name
  - Verification status (pass/fail count if in verifying)
  - Dependency indicators (blocked-by list)
  - `injected` tag with link to originating concern/change (FR76)
  - Priority indicator
- **Cards are not manually draggable** — positions reflect system state. BMad Master drives all transitions.
- **Click:** Opens story detail in a slide-over panel showing full story content, linked spec sections, verification evidence, git history for the branch.

### Timeline View (FR104, FR114-FR118)

Chronological audit trail of all system events.

```
+------------------------------------------------------------------+
| TIMELINE                    [Filter: All] [Search: ________]     |
|------------------------------------------------------------------|
| |                                                                 |
| | 14:30  [QA Guardian] Confidence update: §4.3 → 35%            |
| |        [confidence]                                             |
| |                                                                 |
| | 14:28  [BMad Master] Story 8.1 created (injected from #12)    |
| |        [story] [concern]                                        |
| |                                                                 |
| | 14:27  [BMad Master] Concern #12: consensus reached            |
| |        [blackboard]                                             |
| |                                                                 |
| | 14:25  [QA Guardian] Concern #12 created                       |
| |        [blackboard]                                             |
| |                                                                 |
| | 14:20  [Dev-1] Container terminated — Story 2.1 proof accepted |
| |        [container] [Load Full Reasoning]                        |
| |                                                                 |
| | 14:15  [QA Verifier] Verification complete: 7/7 pass           |
| |        [verification] [View Evidence]                           |
| |                                                                 |
| | 14:00  [Dev-1] Container spun up — Story 2.1, branch epic/1   |
| |        [container]                                              |
| |                                                                 |
+------------------------------------------------------------------+
```

- **Vertical timeline:** Time flows top (newest) to bottom (oldest). Each event is a card on the timeline with timestamp, agent icon, description, and category tags.
- **Category tags:** Clickable pills for filtering: `container`, `verification`, `blackboard`, `confidence`, `story`, `spec-change`, `deployment`, `solicitation`, `alert`, `git`.
- **Filters:** Dropdown for agent, event type. Date range picker. Free-text search (FR117) that searches event descriptions, agent names, story IDs, and content.
- **Historical reasoning access (FR116):** Terminated container events show a `[Load Full Reasoning]` button. Clicking loads the complete reasoning chain (prompts, thinking, tool calls, file ops, git diffs) in the Detail Drawer, as if the container were still alive. Data loads from persisted logs (FR114). Target load time: < 5 seconds (NFR7).
- **Infinite scroll:** Loads events in pages of 50. Scroll down to load older events.

### Cost & Resources View (FR106)

```
+------------------------------------------------------------------+
| COST & RESOURCES                                                  |
|------------------------------------------------------------------|
|                                                                    |
| TOTAL SPEND: $47.23          RUNNING RATE: $2.10/hr              |
|                                                                    |
| TOKEN CONSUMPTION:                                                 |
| +------------------+--------+--------+--------+--------+          |
| | Agent            | Opus   | Sonnet | Haiku  | Total  |          |
| |------------------|--------|--------|--------|--------|          |
| | Source of Truth   | 45.2K  | —      | —      | 45.2K  |          |
| | BMad Master       | 12.1K  | 38.4K  | —      | 50.5K  |          |
| | QA Guardian       | —      | 62.1K  | 15.3K  | 77.4K  |          |
| | Dev containers    | —      | 142.8K | —      | 142.8K |          |
| | QA Verifiers      | —      | 28.3K  | 45.1K  | 73.4K  |          |
| | Other ephemeral   | 8.2K   | 22.1K  | 12.0K  | 42.3K  |          |
| +------------------+--------+--------+--------+--------+          |
|                                                                    |
| CONTAINER UPTIME:                                                  |
| Source of Truth:  47h 23m (permanent)                             |
| BMad Master:      47h 23m (permanent)                             |
| QA Guardian:      47h 23m (permanent)                             |
| Dev containers:   Total 18h 45m across 12 instances              |
| QA Verifiers:     Total 4h 12m across 8 instances                |
|                                                                    |
| BUDGET:                                                            |
| Budget cap: $200.00    Used: $47.23    Remaining: $152.77         |
| [===============|--------------------------------------------]     |
|                                                                    |
+------------------------------------------------------------------+
```

- **Table:** Token consumption broken down by agent (or agent category) and model tier (Opus/Sonnet/Haiku). Sortable columns.
- **Container uptime:** Permanent agents show continuous uptime. Ephemeral containers show aggregate time across all instances.
- **Budget bar:** Visual progress bar toward budget cap. Color shifts from green to amber at 70%, red at 90%.
- **Cost trend chart:** Small sparkline chart showing hourly/daily spend rate over the project lifetime.
- **Estimated remaining cost:** Based on current run rate and remaining stories.

### YOLO Review Queue (FR107)

```
+------------------------------------------------------------------+
| YOLO REVIEW QUEUE                          [Accept All Shown]    |
|------------------------------------------------------------------|
|                                                                    |
| +--------------------------------------------------------------+ |
| | DECISION #7                           Confidence: 72%        | |
| | Agent: Source of Truth                                        | |
| | Question: "Search pagination — spec says 'user preferences'  | |
| |           but no default. Assumed 20 items per page."         | |
| | Context: specs/product-vision.md §5.2 — silent on page size  | |
| | Decision: Default to 20 results per page                     | |
| |                                                               | |
| |            [Accept]  [Override: ____________]                 | |
| +--------------------------------------------------------------+ |
|                                                                    |
| +--------------------------------------------------------------+ |
| | DECISION #6                           Confidence: 85%        | |
| | ...                                                          | |
| +--------------------------------------------------------------+ |
|                                                                    |
+------------------------------------------------------------------+
```

- **Decision cards:** Each shows the decision ID, asking agent, original question, spec context, the system's best-effort decision, and confidence percentage.
- **Confidence badge:** Color-coded: green >80%, amber 50-80%, red <50%.
- **Actions:** `[Accept]` confirms the decision. `[Override]` opens an inline text input for the user's preferred answer — override propagates through Source of Truth like a regular solicitation response.
- **Bulk action:** `[Accept All Shown]` for rapid triage of high-confidence decisions.

### Verification Evidence View (FR108)

```
+------------------------------------------------------------------+
| VERIFICATION EVIDENCE                    [Filter by story]       |
|------------------------------------------------------------------|
|                                                                    |
| RUN #14 — Story 2.1 — 2026-03-21 14:15                          |
| Verdict: PASS (7/7 use cases)                                     |
| +--------------------------------------------------------------+ |
| | UC1: User login with valid credentials                       | |
| | Result: PASS | Duration: 2.1s                                | |
| | [Screenshot: login page] [Screenshot: dashboard after login] | |
| | Spec citation: product-vision.md §2.1                        | |
| +--------------------------------------------------------------+ |
| | UC2: User browses product catalog                            | |
| | Result: PASS | Duration: 3.4s                                | |
| | [Screenshot: catalog page] [API: GET /products → 200]        | |
| | [DB: SELECT count(*) FROM products → 47]                     | |
| +--------------------------------------------------------------+ |
| | UC3: Add to cart                                             | |
| | Result: PASS | Duration: 1.8s                                | |
| | ...                                                          | |
| +--------------------------------------------------------------+ |
|                                                                    |
| RUN #13 — Story 2.1 — 2026-03-21 13:45                          |
| Verdict: FAIL (5/7 — 2 failures)                                 |
| ...                                                               |
+------------------------------------------------------------------+
```

- **Runs listed chronologically:** Most recent first. Each run shows story, timestamp, overall verdict, use case count.
- **Use case detail:** Expandable cards per use case. Each shows: result, duration, evidence (screenshots as thumbnails, API responses formatted as code blocks, DB query results as tables, browser interaction logs).
- **Spec citation links:** Each use case links to the Source of Truth citation it was verifying. Clicking opens the spec section in the left panel.
- **Failure detail:** Failed use cases show expected vs actual behavior, with specific deviation highlighted.
- **Filter:** By story, by result (pass/fail), by date range.

### Config Tab (FR100-FR103)

A form-based view organized into sections.

```
+------------------------------------------------------------------+
| CONFIGURATION                                       [Save]       |
|------------------------------------------------------------------|
|                                                                    |
| --- GitHub Integration ---                                        |
| Remote URL:    [https://github.com/user/repo.git    ]            |
| Auth Method:   [SSH Key v]  Token: [**********]                  |
|                                                                    |
| --- Environments ---                                              |
| DEV:                                                              |
|   Hosting:     [Railway      ]                                   |
|   Database:    [PostgreSQL   ]                                   |
|   Runtime:     [Node.js 20   ]                                   |
|   URL:         [https://dev.example.com              ]           |
| PROD:                                                             |
|   Hosting:     [Vercel       ]                                   |
|   Domain:      [example.com  ]                                   |
|   Deploy:      [GitHub Actions]                                  |
|                                                                    |
| --- Model Preferences ---                                         |
| Architecture:  [Opus   v]                                        |
| Development:   [Sonnet v]                                        |
| Validation:    [Haiku  v]                                        |
| Budget Cap:    [$200.00     ] per [month v]                      |
|                                                                    |
| --- System Parameters ---                                         |
| Heartbeat interval:        [60    ] seconds                      |
| Max concurrent containers: [8     ]                              |
| Verification timeout:      [300   ] seconds                      |
| Blackboard poll interval:  [5     ] seconds                      |
| YOLO auto-decide timeout:  [600   ] seconds                      |
|                                                                    |
+------------------------------------------------------------------+
```

- **Validation:** Required fields marked with asterisk. Inline validation (e.g., GitHub URL format, numeric ranges).
- **Save button:** Persists configuration. Changes to heartbeat interval, max containers, etc., take effect immediately.
- **Sensitive fields:** Tokens/keys masked by default with show/hide toggle. Not stored in plain text in UI state.

### Approval Gate Banner (FR110)

When the system is in Supervised mode and a pipeline step requires approval, a banner appears at the top of the active view area (below the tab bar).

```
+------------------------------------------------------------------+
| [!] APPROVAL NEEDED: Story 2.1 — Dev container requests merge   |
|     to main. QA Verifier: 7/7 PASS.                             |
|     [Approve]  [Reject]  [Inspect Evidence]                     |
+------------------------------------------------------------------+
```

- **Dismiss behavior:** Approving or rejecting dismisses the banner. Inspect opens the Verification Evidence View filtered to this story.
- **Stacking:** Multiple pending approvals stack vertically (max 3 visible, with "+N more" overflow).

## Interaction Patterns

### Real-Time Updates

All data flows from system to dashboard via WebSocket (NFR4, NFR27). The UI never polls.

- **Node graph updates:** Nodes appear/disappear, status changes, flow line labels update — all animated within 2 seconds of the underlying state change.
- **Blackboard feed:** Posts stream in real-time with <1 second latency (NFR27).
- **Confidence map:** Score changes animate (number transition + color fade) within 2 seconds (NFR27a).
- **Detail drawer:** When viewing a live container, reasoning streams character-by-character (typewriter effect) for the "thinking" portion, tool calls appear as discrete blocks.

### Click-to-Drill-Down

The primary interaction model. Every visible element is a doorway to deeper information:

| Click Target | Opens |
|---|---|
| Node in center panel | Detail Drawer with live/historical data |
| Flow line in center panel | Full exchange in Detail Drawer |
| Spec file in left panel | Inline CodeMirror editor |
| Doc file in left panel | Read-only Markdown renderer |
| Confidence map cell | Drill-down slide-over |
| Concern card | Expanded history inline |
| Story card on Kanban | Story detail slide-over |
| Timeline event | Event detail; terminated containers offer "Load Full Reasoning" |
| Verification use case | Evidence detail with screenshots |
| Solicitation in bar | Inline answer input |

### Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `1-9` | Switch to view tab by position |
| `Esc` | Close Detail Drawer / dismiss overlay |
| `Space` | Toggle pause/resume (global) |
| `/` | Focus search in current view |
| `?` | Open keyboard shortcut reference |
| `Ctrl+S` | Save spec file (when editor is focused) |
| `Ctrl+Enter` | Submit solicitation response |

### State Persistence (FR112-FR113)

When the user clicks Stop:
1. Confirmation dialog with current system state summary (active containers, pending solicitations, pipeline positions, blackboard state).
2. On confirm, the UI shows a "Saving state..." overlay with a progress indicator.
3. After save completes, the dashboard transitions to a "Stopped" state: all nodes greyed out, a "System Stopped" banner replaces the top bar controls, and a `[Resume]` button is prominent.
4. On Resume: "Restoring state..." overlay, then nodes animate back to life. Containers that were active spin back up. Pipelines resume from last completed step.

### Historical Reasoning Navigation (FR116-FR117)

From the Timeline view:
1. User finds a terminated container event (e.g., "Dev-1 terminated, Story 2.1").
2. Clicks `[Load Full Reasoning]`.
3. Loading spinner (target: <5s per NFR7).
4. Detail Drawer populates with the full reasoning chain as if the container were still alive — but all content is static (no streaming). A "HISTORICAL" badge appears in the drawer header.
5. User can search within the reasoning (Ctrl+F within drawer).
6. Cross-references: tool calls link to files (opens in left panel), git diffs link to the repository state at that point in time.

## Visual Design System

### Color Palette

**Primary Colors:**
- Indigo-600 (`#4F46E5`): Primary actions, Supervised mode indicator, BMad Master
- Amber-500 (`#F59E0B`): YOLO mode indicator, warnings, investigating concerns
- Emerald-500 (`#10B981`): Success, passing tests, high confidence, QA Guardian
- Teal-500 (`#14B8A6`): Source of Truth agent
- Red-500 (`#EF4444`): Failures, deadlocks, low confidence, stop actions
- Grey-400 (`#9CA3AF`): Inactive, resolved, untested

**Semantic Colors:**
- Background: Grey-950 (`#030712`) — dark mode primary
- Surface: Grey-900 (`#111827`) — cards, panels
- Surface elevated: Grey-800 (`#1F2937`) — modals, drawers
- Border: Grey-700 (`#374151`)
- Text primary: Grey-50 (`#F9FAFB`)
- Text secondary: Grey-400 (`#9CA3AF`)
- Text muted: Grey-500 (`#6B7280`)

**Agent Colors (consistent across all views):**
- Source of Truth: Teal-500 icon, teal-900 background on tags
- BMad Master: Indigo-500 icon, indigo-900 background on tags
- QA Guardian: Emerald-500 icon, emerald-900 background on tags
- Ephemeral Dev: Blue-400 icon
- QA Verifier: Amber-400 icon with verification badge

### Typography

- **Font family:** `Inter` (UI), `JetBrains Mono` (code, reasoning, terminal output)
- **Scale:**
  - Display: 24px / 32px line-height (overall confidence score, stopped state)
  - Heading 1: 20px / 28px (view titles)
  - Heading 2: 16px / 24px (section headers)
  - Body: 14px / 20px (primary content)
  - Small: 12px / 16px (timestamps, metadata, badges)
  - Micro: 10px / 14px (node card mini-metrics)

### Spacing

Based on a 4px grid:
- `xs`: 4px
- `sm`: 8px
- `md`: 12px
- `lg`: 16px
- `xl`: 24px
- `2xl`: 32px
- `3xl`: 48px

Panel gutters: 1px (border-only separation with subtle grey-700 border). Draggable dividers: 4px wide hit target, 1px visible line.

### Component Tokens

**Cards (node cards, concern cards, story cards, decision cards):**
- Background: Grey-900
- Border: 1px Grey-700, rounded-lg (8px)
- Padding: 12px
- Hover: Border transitions to agent color (200ms)
- Selected: Border 2px agent color, subtle glow (box-shadow with agent color at 20% opacity)

**Badges/Pills:**
- Border-radius: 9999px (full round)
- Padding: 2px 8px
- Font: Small (12px), semibold
- Colors: Filled variant (colored bg + white text) for status; outline variant (colored border + colored text) for tags

**Buttons:**
- Primary: Indigo-600 bg, white text, rounded-md, py-2 px-4
- Danger: Red-600 bg, white text
- Ghost: Transparent bg, grey-300 text, hover grey-800 bg
- Sizes: sm (py-1 px-3, 12px text), md (py-2 px-4, 14px text)

**Status Indicators:**
- Dot: 8px circle, color per status, with CSS animation per state:
  - `idle`: grey, opacity pulse (1s)
  - `thinking`: amber, slow pulse (2s)
  - `executing`: green, steady
  - `verifying`: blue, horizontal sweep
  - `blackboard-active`: purple, bright pulse (0.5s)
  - `blocked`: red, urgent pulse (0.3s)
  - `waiting-for-approval`: amber, slow blink (1.5s)

### Animation Specifications

- **Node appear:** `opacity 0→1, scale 0.8→1` over 300ms, ease-out
- **Node terminate:** `opacity 1→0.3, scale 1→0.9` over 500ms, then fade to 0 over 200ms
- **Ghost outline after termination:** Dashed border, grey-600, persists 3 seconds then fades
- **Flow line pulse:** SVG dash-offset animation, 2s cycle, direction indicates data flow
- **Blackboard glow:** Radial gradient centered on blackboard element, color per system health, 3s gentle pulse cycle
- **Feed entry appear:** `opacity 0→1, translateY 8px→0` over 200ms
- **Confidence score transition:** Number counter animation (500ms), background color crossfade (500ms)
- **Panel resize:** Real-time during drag, no animation needed (follows cursor)

### Dark Mode

The dashboard ships dark mode only. The visual density, the always-on nature of the system, and the terminal-like reasoning displays all favor a dark palette. The dark background allows the colorful status indicators, agent colors, and confidence heatmap cells to stand out with maximum contrast.

If a light mode is later needed, all colors reference design tokens and can be inverted via a theme layer.

## Responsive Design

### Target Viewport

AutoKDA's dashboard is a professional operations tool. The primary target is desktop with a large monitor (1920x1080 minimum). The three-panel layout requires horizontal space.

### Breakpoints

| Breakpoint | Width | Layout Adaptation |
|---|---|---|
| Full (default) | >= 1440px | Three-panel + blackboard feed |
| Standard | 1280-1439px | Three-panel, narrower left/right panels (min widths) |
| Compact | 1024-1279px | Two-panel: left panel collapses to icon rail + overlay, center + right remain |
| Narrow | < 1024px | Single panel with bottom nav tabs. Warning: "Best experienced on a wider display." |

### Panel Collapse Behavior

- **Left panel:** At compact breakpoint, collapses to a 48px icon rail showing folder icons for /specs/ and /docs/. Clicking an icon opens the full panel as an overlay (slides out from left, 350px wide, with a scrim behind it).
- **Right panel (Detail Drawer):** At narrow breakpoint, becomes a bottom sheet (slides up from bottom, 60% viewport height). At compact breakpoint, remains as a right panel but at minimum width (380px).
- **Blackboard feed:** At compact breakpoint, becomes a collapsible bar (click to expand overlay). At narrow breakpoint, becomes a dedicated tab.

### Scrolling Strategy

- **Left panel:** Each section (specs browser, docs viewer) independently scrollable.
- **Center panel:** React Flow canvas handles its own pan/zoom. No page-level scroll.
- **Right panel:** Vertical scroll for all content. Reasoning tab auto-scrolls unless user scrolls up.
- **Blackboard feed:** Independent vertical scroll. Newest at bottom.
- **Secondary views (Timeline, Story Board, etc.):** Standard page-level vertical scroll with sticky headers.

## Accessibility

### WCAG 2.1 AA Compliance Targets

- **Color contrast:** All text meets 4.5:1 ratio against its background. The dark theme naturally provides high contrast for light text. Colored badges use both color and text label (never color alone to convey meaning).
- **Keyboard navigation:** All interactive elements reachable via Tab. Focus ring: 2px solid white with 2px offset (high visibility on dark backgrounds). Tab order follows visual layout: top bar → tabs → left panel → center panel → right panel → blackboard feed → solicitation bar.
- **Screen reader support:** All nodes in the center panel have aria-labels describing agent name, status, and current activity. Flow lines have aria-descriptions of the exchange. Status changes announced via aria-live regions (polite for routine updates, assertive for alerts and deadlocks).
- **Reduced motion:** When `prefers-reduced-motion` is detected, all animations (node pulse, flow line animation, blackboard glow, feed entry transitions) are disabled. Static indicators replace animated ones (e.g., colored border replaces pulsing dot).
- **Focus management:** When Alert Panel activates (deadlock), focus moves to the alert panel. When dismissed, focus returns to the element that was focused before.
- **Image evidence:** All screenshots in verification evidence have alt text generated from the use case description (e.g., "Screenshot: Login page after submitting valid credentials — expected dashboard visible").

### Semantic Structure

- Dashboard view: `<main>` with `role="application"` (complex widget). Panels are `<section>` elements with `aria-label`.
- Blackboard feed: `role="log"` with `aria-live="polite"`.
- Solicitation bar: `role="alertdialog"` when expanded for response input.
- Node graph: `role="img"` with `aria-label` providing a text summary of system state (e.g., "System map: 3 permanent agents active, 2 ephemeral workers, 1 QA verifier. 1 deadlocked concern."). Individual nodes accessible via Tab within the canvas.
- Config form: Standard `<form>` with `<fieldset>` grouping and `<label>` associations.

## Technology Recommendations

| Concern | Recommendation | Rationale |
|---|---|---|
| Framework | React 18+ | PRD specifies React. SPA with complex state. |
| Node Graph | React Flow | PRD specifies. Handles nodes, edges, animations, minimap. |
| Code/Spec Editor | CodeMirror 6 | PRD specifies. Markdown mode, live preview, lightweight. |
| Styling | Tailwind CSS 3 | PRD specifies. Utility-first, dark mode support, design tokens. |
| State Management | Zustand or Jotai | Lightweight, works well with WebSocket-driven updates. Avoid Redux overhead. |
| WebSocket | Native WebSocket + reconnect wrapper | Gateway uses ws://127.0.0.1:18789. Auto-reconnect with exponential backoff. |
| Virtualization | @tanstack/virtual | For long lists (timeline, blackboard history, reasoning logs). |
| Charts | Recharts or lightweight SVG | Cost sparklines, confidence history. Minimal charting needs. |
| Screenshot Lightbox | react-medium-image-zoom or similar | For verification evidence screenshot viewing. |
| Diff Rendering | react-diff-viewer | For git diff display in Detail Drawer. |

## FR Coverage Matrix

Every dashboard-related FR from the PRD is addressed in this design:

| FR | Component | Section |
|---|---|---|
| FR74 | /specs/ browser | Left Panel: Document Explorer |
| FR75 | /docs/ viewer | Left Panel: Document Explorer |
| FR76 | Injected story tags | Left Panel + Story Board |
| FR77 | React Flow node graph | Center Panel: Live System Map |
| FR78 | Permanent nodes + blackboard viz | Center Panel: Permanent Nodes |
| FR79 | Ephemeral node lifecycle | Center Panel: Ephemeral Nodes |
| FR80 | Animated flow lines | Center Panel: Flow Lines |
| FR81 | Node card data | Center Panel: node card specification |
| FR82 | Click to inspect | Center Panel + Right Panel |
| FR83 | Worker detail drawer | Right Panel: Worker Node Selected |
| FR84 | QA Verifier detail | Right Panel: QA Verifier Node Selected |
| FR85 | QA Guardian detail | Right Panel: QA Guardian Node Selected |
| FR86 | Flow line detail | Right Panel: Flow Line Selected |
| FR87 | Source of Truth detail | Right Panel: Source of Truth Node Selected |
| FR88 | BMad Master detail | Right Panel: BMad Master Node Selected |
| FR89 | Blackboard real-time feed | Blackboard Feed |
| FR90 | Agent-tagged posts | Blackboard Feed |
| FR91 | Scrollable history | Blackboard Feed |
| FR92 | Concern color-coding | Blackboard Feed |
| FR92a | Confidence heatmap | Confidence Map View |
| FR92b | Color gradient | Confidence Map View |
| FR92c | Section drill-down | Confidence Map View: drill-down |
| FR92d | Untested highlighting | Confidence Map View: untested sidebar |
| FR92e | Overall confidence score | Confidence Map View: header |
| FR92f | Concerns list | Concerns Board |
| FR92g | Expandable history | Concerns Board |
| FR92h | Deadlock flag | Concerns Board |
| FR92i | Resolved archive | Concerns Board: Archive |
| FR93 | Alert panel activation | Alert Panel |
| FR94 | Three-agent context | Alert Panel |
| FR95 | User response propagation | Alert Panel |
| FR96 | Resolved alert archive | Alert Panel + Concerns Board |
| FR97 | Solicitation bar | Global Shell: Solicitation Bar |
| FR98 | Solicitation metadata | Solicitation Bar |
| FR99 | Answer/dismiss/defer | Solicitation Bar |
| FR100 | GitHub config | Config Tab |
| FR101 | Environment config | Config Tab |
| FR102 | Model/budget config | Config Tab |
| FR103 | System parameters | Config Tab |
| FR104 | Timeline view | Timeline View |
| FR105 | Kanban story board | Story Board View |
| FR106 | Cost & resources | Cost & Resources View |
| FR107 | YOLO review queue | YOLO Review Queue |
| FR108 | Verification evidence | Verification Evidence View |
| FR109 | Mode toggle | Global Shell: Top Bar |
| FR110 | Approval gates | Approval Gate Banner |
| FR111 | Pause/resume | Global Shell: Top Bar |
| FR112 | Stop with persistence | Global Shell: Stop Button |
| FR113 | Resume from stop | Global Shell: Resume |
| FR114-FR115 | Persisted reasoning/blackboard | Timeline View + Detail Drawer |
| FR116 | Historical reasoning load | Timeline View: Load Full Reasoning |
| FR117 | Searchable history | Timeline View: Search/Filter |
| FR118 | Full audit trail | Timeline View |
