# Story 12.3: Concerns Board View

Status: ready-for-dev

## Story

As a user,
I want a dedicated view showing all concerns grouped by lifecycle status,
so that I can see the deliberation state and respond to deadlocked concerns.

## Acceptance Criteria

**Given** the Concerns Board view tab is selected
**When** the view renders
**Then** concerns are grouped by lifecycle status: Deadlocked at top (most urgent), then investigating, then open [FR92f]
**And** within each group, sorted by priority (HIGH first) then recency
**And** each concern card shows: ID, priority badge, title, status, each agent's latest one-line position
**And** deadlocked concerns show "Needs Your Input" red banner with [Respond] button [FR92h]
**And** each card expands inline to show full history: all agent posts, evidence, lifecycle transitions [FR92g]
**And** Archive button switches to Resolved Archive view with full decision trail [FR92i]
**And** filter by priority, agent, keyword, date range

## Tasks / Subtasks

- [ ] Task 1: Create ConcernsBoardView component (AC: #1)
  - [ ] 1.1 Create `src/components/views/ConcernsBoardView.tsx`
  - [ ] 1.2 Header: "CONCERNS BOARD" with [Archive] and [Filter] buttons right-aligned
  - [ ] 1.3 Group concerns by lifecycle status with section headers
  - [ ] 1.4 Section order: Deadlocked (red header), Investigating (blue header), Open (yellow header)
  - [ ] 1.5 Subscribe to Zustand store for concerns data from WebSocket

- [ ] Task 2: Implement concern cards with sorting (AC: #2, #3)
  - [ ] 2.1 Create `src/components/views/concerns/ConcernCard.tsx`
  - [ ] 2.2 Within each group: sort by priority (HIGH > MED > LOW), then by recency (newest first)
  - [ ] 2.3 Card shows: concern ID (e.g., "#13"), priority badge, title, status badge
  - [ ] 2.4 Each agent's latest one-line position below title
  - [ ] 2.5 Card styling: Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px
  - [ ] 2.6 Priority badges: HIGH (Red-500 filled pill), MED (Amber-500 filled pill), LOW (Grey-400 filled pill)

- [ ] Task 3: Implement deadlocked concern banner (AC: #4)
  - [ ] 3.1 Deadlocked cards show prominent red banner: "NEEDS YOUR INPUT"
  - [ ] 3.2 Red-500 background on banner, white text, uppercase, 12px semibold
  - [ ] 3.3 [Respond] button: Red-600 bg, white text, opens Alert Panel (Story 12.4)
  - [ ] 3.4 Card border: Red-500 left border (4px) for deadlocked concerns

- [ ] Task 4: Implement expandable card history (AC: #5)
  - [ ] 4.1 [Expand] button on each card toggles inline expansion
  - [ ] 4.2 Expanded view shows: full chronological history of all agent posts
  - [ ] 4.3 Each post: timestamp, agent icon + name, full position text, evidence attachments (screenshots as thumbnails, citations as links)
  - [ ] 4.4 Lifecycle transitions shown as dividers with timestamps (e.g., "open → investigating at 14:01:00")
  - [ ] 4.5 Smooth expand/collapse animation (200ms height transition)

- [ ] Task 5: Implement Resolved Archive view (AC: #6)
  - [ ] 5.1 Create `src/components/views/concerns/ResolvedArchive.tsx`
  - [ ] 5.2 [Archive] button switches main content to resolved concerns
  - [ ] 5.3 Same card layout but showing resolved concerns
  - [ ] 5.4 Each resolved card includes: decision text, agent contributions, evidence, timestamps, linked actions (stories created, specs updated)
  - [ ] 5.5 Back button to return to active concerns
  - [ ] 5.6 Data from `.system/blackboard/resolved-archive.json` via WebSocket

- [ ] Task 6: Implement filters (AC: #7)
  - [ ] 6.1 Create `src/components/views/concerns/ConcernsFilter.tsx`
  - [ ] 6.2 Filter dropdown with: priority (checkboxes: HIGH, MED, LOW), agent (checkboxes: SoT, BMM, QAG), keyword search (text input), date range picker
  - [ ] 6.3 Active filters shown as removable pills below header
  - [ ] 6.4 Filters applied client-side

## Dev Notes

- **Data source:** Concerns data from `.system/blackboard/concerns.json` and `resolved-archive.json` via WebSocket `blackboard.concern` events. Structure per architecture.md: `concerns[]` with `id`, `priority`, `status`, `title`, `created`, `positions[]`, `lifecycle_log[]`.
- **Alert Panel integration:** The [Respond] button on deadlocked concerns opens the Alert Panel (Story 12.4). Implement as a callback/event that triggers the Alert Panel overlay.
- **Real-time updates:** Concern status transitions arrive via WebSocket. Cards should animate status changes (background color transition 200ms).

### UX DESIGN DETAILS

- **Section headers:**
  - Deadlocked: Red-500 text, Red-500/20 background bar
  - Investigating: Blue-400 text, Blue-400/20 background bar
  - Open: Yellow-400 text, Yellow-400/20 background bar
- **Concern cards:** Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px. (UX7)
- **Priority badges:** Filled pills, border-radius 9999px, padding 2px 8px, 12px semibold. HIGH=Red-500, MED=Amber-500, LOW=Grey-400 (UX component tokens)
- **"Needs Your Input" banner:** Red-500 bg, white text, uppercase, full width within card
- **Agent position text:** 14px/20px Inter, Grey-300 text, preceded by agent icon
- **Expanded history:** Grey-800 bg area within card, 12px/16px Inter, lifecycle transition dividers with Grey-600 line and timestamp
- **Typography:** Card title 14px/20px Inter semibold, metadata 12px/16px Inter
- **Hover:** Card border transitions to priority color (200ms)

### Project Structure Notes

- Create `src/components/views/ConcernsBoardView.tsx`
- Create `src/components/views/concerns/ConcernCard.tsx`
- Create `src/components/views/concerns/ResolvedArchive.tsx`
- Create `src/components/views/concerns/ConcernsFilter.tsx`
- Create `src/stores/concernsStore.ts`

### References

- [Source: architecture.md#C4 — Shared Blackboard, Open Concerns, Resolved Archive]
- [Source: prd.md#FR92f, FR92g, FR92h, FR92i]
- [Source: ux-design.md#ConcernsBoard]
- [Source: ux-design.md#ComponentTokens — Cards, Badges/Pills]
- [Source: ux-design.md#InteractionPatterns — Click-to-Drill-Down]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
