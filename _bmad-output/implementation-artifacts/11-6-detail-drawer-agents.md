# Story 11.6: Right Panel — Detail Drawer (QA Verifier, QA Guardian, SoT, BMad Master)

Status: ready-for-dev

## Story

As a user,
I want specialized detail views for each agent type,
so that I can see the most relevant information for each component.

## Acceptance Criteria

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

## Tasks / Subtasks

- [ ] Task 1: Create QA Verifier detail view (AC: #1)
  - [ ] 1.1 Create `src/components/dashboard/right-panel/QAVerifierDetail.tsx`
  - [ ] 1.2 Use case checklist: each use case as a checklist item with status icon
  - [ ] 1.3 Status icons: PASS (green check), FAIL (red X with detail), RUNNING (blue spinner + live screenshot thumbnail), SKIPPED (grey dash + reason), PENDING (empty checkbox)
  - [ ] 1.4 Each completed use case expandable: screenshot thumbnail (click to full-size lightbox using react-medium-image-zoom), DB query results (table format), API response bodies (code blocks), timing data
  - [ ] 1.5 Overall verdict progress bar at top: filled segments for pass (green), fail (red), skip (grey), remaining (empty)
  - [ ] 1.6 Header: persona icon, story ID, "Progress: N/M UC" counter

- [ ] Task 2: Create QA Guardian detail view with tabs (AC: #2)
  - [ ] 2.1 Create `src/components/dashboard/right-panel/QAGuardianDetail.tsx`
  - [ ] 2.2 Testing tab: current test target name, methodology description, live evidence stream (screenshots, DB results, measurements)
  - [ ] 2.3 Deliberation tab: list of concerns this agent participates in, its posted positions, evidence links
  - [ ] 2.4 Coverage tab: mini confidence map — list of spec sections with confidence scores, sorted lowest first, with color indicators (green/yellow/red/grey)
  - [ ] 2.5 Drift detections section: list of active concerns with status badges

- [ ] Task 3: Create Source of Truth detail view with tabs (AC: #3)
  - [ ] 3.1 Create `src/components/dashboard/right-panel/SourceOfTruthDetail.tsx`
  - [ ] 3.2 Watch Log tab: chronological list of spec file events — timestamp, file affected, change type (added/modified/deleted), impact analysis (expandable), BMad Master's response
  - [ ] 3.3 Q&A History tab: every query received from any agent — timestamp, asking agent icon, question text, answer with spec citation (file, section, paragraph highlighted), response latency

- [ ] Task 4: Create BMad Master detail view with tabs (AC: #4)
  - [ ] 4.1 Create `src/components/dashboard/right-panel/BMadMasterDetail.tsx`
  - [ ] 4.2 Workflow tab: visual phase indicator bar — four segments (Analysis, Planning, Solutioning, Execution) with current phase highlighted. Active containers listed below.
  - [ ] 4.3 Dependencies tab: mini dependency graph (simplified tree view, not full React Flow). Shows which stories block which.
  - [ ] 4.4 Merges tab: ordered merge queue — each entry: story, branch, PR status (draft/ready/merged), merge order position
  - [ ] 4.5 Queue tab: execution queue — all pending stories with priority badge, assigned container (if any), status

- [ ] Task 5: Implement lightbox for screenshots (AC: #1)
  - [ ] 5.1 Install `react-medium-image-zoom` or similar lightbox library
  - [ ] 5.2 Screenshot thumbnails: small inline images (80px height)
  - [ ] 5.3 Click to expand to full-size lightbox overlay
  - [ ] 5.4 Alt text on screenshots generated from use case description (accessibility)

- [ ] Task 6: Wire all detail views to DetailDrawer container (AC: all)
  - [ ] 6.1 In `DetailDrawer.tsx`, switch rendered component based on selected node type
  - [ ] 6.2 Node type detection: check persona field from container state or agent type
  - [ ] 6.3 Pass WebSocket data streams to appropriate detail component

## Dev Notes

- **Data sources:** All data comes via WebSocket. QA Verifier progress from `container.status` with use case detail. QA Guardian from `blackboard.confidence` and `container.status`. SoT from `blackboard.concern` and spec change events. BMM from `pipeline.step` and `container.started/terminated`.
- **Screenshot storage:** Screenshots stored in `.system/evidence/screenshots/`. Dashboard fetches via HTTP endpoint or base64-encoded WebSocket data.
- **Phase indicator:** Four segments bar can use a simple div-based progress indicator with colored segments.

### UX DESIGN DETAILS

- **Use case status colors:** PASS=Emerald-500, FAIL=Red-500, RUNNING=Blue-400 with spinner, SKIPPED=Grey-400, PENDING=Grey-600
- **Progress bar segments:** Horizontally stacked colored segments proportional to count
- **Screenshot thumbnails:** 80px height, rounded-md, click to lightbox. Alt text required for accessibility (UX15).
- **DB query results:** Rendered as a compact table with Grey-800 bg, Grey-700 borders
- **API responses:** Rendered in JetBrains Mono code blocks
- **Phase indicator:** Four segments labeled "Anl / Pln / Sol / Exe" — active phase: Indigo-600 fill, completed: Emerald-500, pending: Grey-700
- **Tab styling:** Active tab Indigo-600 bottom border, inactive Grey-400 text
- **Card styling for list items:** Grey-900 bg, 1px Grey-700 border, rounded-lg, padding 12px (UX7)
- **Typography:** Headers 16px/24px Inter semibold, body 14px/20px Inter, metadata 12px/16px Inter (UX5)

### Project Structure Notes

- Create `src/components/dashboard/right-panel/QAVerifierDetail.tsx`
- Create `src/components/dashboard/right-panel/QAGuardianDetail.tsx`
- Create `src/components/dashboard/right-panel/SourceOfTruthDetail.tsx`
- Create `src/components/dashboard/right-panel/BMadMasterDetail.tsx`
- Create `src/components/shared/ScreenshotLightbox.tsx`
- Create `src/components/shared/PhaseIndicator.tsx`
- Create `src/components/shared/UseCaseChecklist.tsx`

### References

- [Source: architecture.md#C9 — Right Panel — Detail Drawer]
- [Source: prd.md#FR84, FR85, FR87, FR88]
- [Source: ux-design.md#RightPanel — QA Verifier Node Selected]
- [Source: ux-design.md#RightPanel — QA Guardian Node Selected]
- [Source: ux-design.md#RightPanel — Source of Truth Node Selected]
- [Source: ux-design.md#RightPanel — BMad Master Node Selected]
- [Source: ux-design.md#TechnologyRecommendations — react-medium-image-zoom]
- [Source: ux-design.md#Accessibility — Image evidence alt text]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
