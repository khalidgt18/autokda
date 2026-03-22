# Story 11.5: Right Panel — Detail Drawer (Worker & Flow Line)

Status: ready-for-dev

## Story

As a user,
I want to click any node or flow line and see detailed information in the right panel,
so that I can drill down into any component's current state and reasoning.

## Acceptance Criteria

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

## Tasks / Subtasks

- [ ] Task 1: Create DetailDrawer container component (AC: #1)
  - [ ] 1.1 Create `src/components/dashboard/right-panel/DetailDrawer.tsx`
  - [ ] 1.2 Width: `minmax(380px, 500px)` per CSS Grid column spec
  - [ ] 1.3 Empty state: centered "Click a node or flow line to inspect" prompt text in Grey-400
  - [ ] 1.4 Header: selected item icon + name + close button (X)
  - [ ] 1.5 Listen for node/edge click events from React Flow and update selected item

- [ ] Task 2: Create Worker detail view with tabs (AC: #2)
  - [ ] 2.1 Create `src/components/dashboard/right-panel/WorkerDetail.tsx`
  - [ ] 2.2 Tab bar: [Reasoning] [Files] [Git] [Shell]
  - [ ] 2.3 Create `ReasoningTab.tsx` — real-time streaming text in terminal-like monospace view (JetBrains Mono), syntax highlighting for code blocks
  - [ ] 2.4 Create `FilesTab.tsx` — list of files read/written, each expandable to show content or diff
  - [ ] 2.5 Create `GitTab.tsx` — commits, diffs with green/red diff highlighting (use react-diff-viewer), branch status
  - [ ] 2.6 Create `ShellTab.tsx` — command log with output, commands in bold, output in regular weight

- [ ] Task 3: Implement metadata bar (AC: #3)
  - [ ] 3.1 Position below header, above tabs
  - [ ] 3.2 Display: story link (clickable, opens Story Board filtered), branch name, architecture context summary, token counter (formatted), elapsed time
  - [ ] 3.3 Compact horizontal layout, 12px font

- [ ] Task 4: Implement reasoning auto-scroll with "Jump to latest" (AC: #4)
  - [ ] 4.1 Auto-scroll reasoning tab to bottom as new content streams in
  - [ ] 4.2 Detect when user scrolls up — pause auto-scroll
  - [ ] 4.3 Show "Jump to latest" floating button (Indigo-600 bg, white text, sm size) when scrolled up
  - [ ] 4.4 Click "Jump to latest" resumes auto-scroll and scrolls to bottom
  - [ ] 4.5 Use `@tanstack/virtual` for virtualized list if reasoning log is very long

- [ ] Task 5: Implement real-time reasoning streaming (AC: #2)
  - [ ] 5.1 Subscribe to `container.reasoning` WebSocket messages for the selected container
  - [ ] 5.2 Render stream chunks with typewriter effect for "thinking" portions
  - [ ] 5.3 Tool calls appear as discrete blocks with distinct styling (Grey-800 bg, rounded border)
  - [ ] 5.4 File operations and git diffs rendered with appropriate formatting

- [ ] Task 6: Create FlowLineDetail view (AC: #5)
  - [ ] 6.1 Create `src/components/dashboard/right-panel/FlowLineDetail.tsx`
  - [ ] 6.2 Display: source agent → target agent header with icons
  - [ ] 6.3 Exchange ID, timestamp (absolute), latency
  - [ ] 6.4 Query section: full question text
  - [ ] 6.5 Response section: answer with spec citation (file, section, paragraph highlighted)
  - [ ] 6.6 "View full file" link that opens the spec in the left panel spec viewer

## Dev Notes

- **Streaming:** Use WebSocket `container.reasoning` messages with `stream_chunk` data. Buffer chunks and append to display.
- **Virtualization:** For long reasoning logs, use `@tanstack/virtual` to virtualize the list to maintain scroll performance.
- **Diff rendering:** Use `react-diff-viewer` library for git diffs in the Git tab.
- **Click handling:** Listen to React Flow `onNodeClick` and `onEdgeClick` events. Pass selected item to DetailDrawer via Zustand store.

### UX DESIGN DETAILS

- **Drawer width:** `minmax(380px, 500px)` per CSS Grid (UX1)
- **Reasoning tab styling:** Terminal-like monospace view — JetBrains Mono 14px/20px, Grey-900 (#111827) background, Grey-50 (#F9FAFB) text
- **Tool call blocks:** Grey-800 (#1F2937) background, rounded border, distinct from reasoning text
- **Git diffs:** Standard green (#10B981) / red (#EF4444) diff highlighting
- **Shell tab:** Commands in semibold JetBrains Mono, output in regular weight
- **Tab styling:** Active tab has Indigo-600 bottom border (2px), inactive tabs Grey-400 text
- **Metadata bar:** 12px/16px small font, Grey-400 text, horizontal layout with pipe separators
- **Jump to latest button:** Fixed position at bottom of reasoning tab, Indigo-600 bg, white text, rounded-md, py-1 px-3 (sm size)
- **Compact breakpoint (1024-1279px):** Drawer remains at minimum 380px width
- **Narrow breakpoint (<1024px):** Drawer becomes bottom sheet, 60% viewport height, slides up

### Project Structure Notes

- Create `src/components/dashboard/right-panel/DetailDrawer.tsx`
- Create `src/components/dashboard/right-panel/WorkerDetail.tsx`
- Create `src/components/dashboard/right-panel/tabs/ReasoningTab.tsx`
- Create `src/components/dashboard/right-panel/tabs/FilesTab.tsx`
- Create `src/components/dashboard/right-panel/tabs/GitTab.tsx`
- Create `src/components/dashboard/right-panel/tabs/ShellTab.tsx`
- Create `src/components/dashboard/right-panel/FlowLineDetail.tsx`
- Create `src/stores/detailDrawerStore.ts`

### References

- [Source: architecture.md#C9 — Right Panel — Detail Drawer]
- [Source: prd.md#FR82, FR83, FR86]
- [Source: ux-design.md#RightPanel-DetailDrawer — Worker Node Selected]
- [Source: ux-design.md#RightPanel-DetailDrawer — Flow Line Selected]
- [Source: ux-design.md#InteractionPatterns — Real-Time Updates]
- [Source: ux-design.md#TechnologyRecommendations — react-diff-viewer, @tanstack/virtual]
- [Source: ux-design.md#ResponsiveDesign — Panel Collapse Behavior]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
