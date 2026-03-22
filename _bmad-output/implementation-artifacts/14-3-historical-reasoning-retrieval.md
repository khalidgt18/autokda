# Story 14.3: Historical Reasoning Retrieval in Dashboard

Status: ready-for-dev

## Story

As a user,
I want to load full historical reasoning for any terminated container from the Timeline view,
so that I can understand what happened inside containers that no longer exist.

## Acceptance Criteria

**Given** the Timeline view shows a terminated container event
**When** the user clicks "Load Full Reasoning"
**Then** the Detail Drawer populates with the full reasoning chain as if the container were alive [FR116]
**And** all content is static (no streaming), with a "HISTORICAL" badge in the header
**And** the user can search within the reasoning (Ctrl+F)
**And** tool calls link to files, git diffs link to repository state at that time
**And** loading completes in under 5 seconds [NFR7]

## Tasks / Subtasks

- [ ] Task 1: Implement "Load Full Reasoning" trigger (AC: #1)
  - [ ] 1.1 In Timeline event cards for terminated containers, render [Load Full Reasoning] button
  - [ ] 1.2 On click: extract container ID from event data
  - [ ] 1.3 Show loading spinner in Detail Drawer while fetching
  - [ ] 1.4 Fetch historical reasoning from `.system/containers/history/{container-id}.json` via REST API or WebSocket request

- [ ] Task 2: Populate Detail Drawer with historical reasoning (AC: #1)
  - [ ] 2.1 Create `src/components/dashboard/right-panel/HistoricalReasoningView.tsx`
  - [ ] 2.2 Reuse WorkerDetail component (from Story 11.5) in "historical" mode
  - [ ] 2.3 All four tabs available: Reasoning, Files, Git, Shell
  - [ ] 2.4 Content pre-loaded (no streaming) — all entries rendered at once
  - [ ] 2.5 Reasoning tab shows complete reasoning chain in chronological order
  - [ ] 2.6 Files tab shows all files read/written during the container's lifetime
  - [ ] 2.7 Git tab shows all commits and diffs from the container's session
  - [ ] 2.8 Shell tab shows all commands run with their output

- [ ] Task 3: Display "HISTORICAL" badge (AC: #2)
  - [ ] 3.1 In Detail Drawer header, show "HISTORICAL" badge next to the container name
  - [ ] 3.2 Badge style: Amber-500 outline pill, 12px semibold, border-radius 9999px
  - [ ] 3.3 Disable auto-scroll behavior (not applicable for static content)

- [ ] Task 4: Implement in-drawer search (AC: #3)
  - [ ] 4.1 Add Ctrl+F handler when drawer is focused
  - [ ] 4.2 Show search bar at top of reasoning content
  - [ ] 4.3 Highlight matching terms in the reasoning text (yellow background on matches)
  - [ ] 4.4 Navigate between matches with up/down arrows or Enter/Shift+Enter
  - [ ] 4.5 Show match count "N of M matches"

- [ ] Task 5: Implement cross-references (AC: #4)
  - [ ] 5.1 Tool call entries that reference files: make file paths clickable — opens file in left panel spec/docs viewer
  - [ ] 5.2 Git diff entries: link to the repository state at that commit hash
  - [ ] 5.3 For git links: use `git show {commit}` output or link to GitHub if remote configured
  - [ ] 5.4 Spec citations in reasoning: link to spec file and section in left panel

- [ ] Task 6: Performance optimization (AC: #5)
  - [ ] 6.1 Target: complete load in under 5 seconds
  - [ ] 6.2 Lazy rendering: use `@tanstack/virtual` for the reasoning entries list
  - [ ] 6.3 Load file in chunks if larger than 5MB
  - [ ] 6.4 Cache recently loaded historical reasoning in memory (LRU cache, max 5 containers)
  - [ ] 6.5 Measure and log load times for monitoring

## Dev Notes

- **Data flow:** Timeline event -> click "Load Full Reasoning" -> fetch `.system/containers/history/{container-id}.json` -> parse reasoning entries -> populate Detail Drawer tabs.
- **Reuse:** The HistoricalReasoningView should reuse as much as possible from the live WorkerDetail component (Story 11.5). The main difference: no streaming, no auto-scroll, "HISTORICAL" badge, and search functionality.
- **Virtualization:** For containers with long reasoning chains (thousands of entries), virtualization via `@tanstack/virtual` is critical for maintaining scroll performance.
- **REST API needed:** A simple HTTP endpoint or WebSocket request-response pattern to fetch historical reasoning files. The Gateway can serve files from `.system/containers/history/`.

### UX DESIGN DETAILS

- **"HISTORICAL" badge:** Amber-500 (#F59E0B) outline pill, 12px semibold, positioned in drawer header next to container name
- **Loading spinner:** 16px, Indigo-500, centered in drawer while loading
- **Search bar:** Grey-900 bg, Grey-700 border, rounded-md, positioned at top of content area. Match highlight: Yellow-500 bg at 30% opacity.
- **Content styling:** Same as live WorkerDetail — JetBrains Mono for reasoning, syntax highlighting, diff rendering
- **Cross-reference links:** Teal-500 text, underline on hover
- **Typography:** Same as Story 11.5 detail drawer

### Project Structure Notes

- Create `src/components/dashboard/right-panel/HistoricalReasoningView.tsx`
- Create `src/components/dashboard/right-panel/ReasoningSearch.tsx`
- Create `src/services/historicalReasoning.ts` (fetch and cache service)

### References

- [Source: architecture.md#DataModel — .system/containers/history/]
- [Source: architecture.md#C9 — Detail Drawer]
- [Source: prd.md#FR116]
- [Source: ux-design.md#InteractionPatterns — Historical Reasoning Navigation]
- [Source: ux-design.md#TimelineView — Load Full Reasoning]
- [Source: ux-design.md#TechnologyRecommendations — @tanstack/virtual]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
