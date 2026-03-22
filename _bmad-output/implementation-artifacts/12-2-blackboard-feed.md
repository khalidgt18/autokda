# Story 12.2: Blackboard Feed — Real-Time Stream

Status: ready-for-dev

## Story

As a user,
I want a persistent real-time feed showing all blackboard activity,
so that I can follow the deliberation between the three permanent agents.

## Acceptance Criteria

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

## Tasks / Subtasks

- [ ] Task 1: Create BlackboardFeed component (AC: #1)
  - [ ] 1.1 Create `src/components/dashboard/blackboard/BlackboardFeed.tsx`
  - [ ] 1.2 Position: bottom strip of Dashboard view, 160px default height
  - [ ] 1.3 Resizable upward via drag handle at top edge (row-resize cursor)
  - [ ] 1.4 Header bar: "BLACKBOARD FEED" label, [filter] button, [^] expand button
  - [ ] 1.5 Semantic HTML: `role="log"` with `aria-live="polite"` (UX17)

- [ ] Task 2: Implement real-time post rendering (AC: #1, #2)
  - [ ] 2.1 Create `src/components/dashboard/blackboard/FeedPost.tsx`
  - [ ] 2.2 Subscribe to WebSocket `blackboard.concern` and `blackboard.confidence` events
  - [ ] 2.3 New posts appear at bottom with fade-in animation: `opacity 0→1, translateY 8px→0` over 200ms
  - [ ] 2.4 Each post: timestamp, agent icon (color-coded), agent name, post content
  - [ ] 2.5 Confidence map updates shown as inline entries with directional arrow and color indicator

- [ ] Task 3: Implement agent tagging (AC: #2)
  - [ ] 3.1 Use shared `AgentIcon` component from Story 11.2
  - [ ] 3.2 SoT icon: Teal-500 (#14B8A6), teal-900 background on tags
  - [ ] 3.3 BMM icon: Indigo-500 (#4F46E5), indigo-900 background on tags
  - [ ] 3.4 QAG icon: Emerald-500 (#10B981), emerald-900 background on tags

- [ ] Task 4: Implement timestamps (AC: #3)
  - [ ] 4.1 Display absolute time format: HH:MM:SS
  - [ ] 4.2 On hover tooltip: relative time (e.g., "2 min ago")
  - [ ] 4.3 Timestamp font: 12px/16px Inter, Grey-400 color

- [ ] Task 5: Implement infinite scroll history (AC: #4)
  - [ ] 5.1 Use `@tanstack/virtual` for virtualized list
  - [ ] 5.2 Load older posts in pages of 50 when scrolling up
  - [ ] 5.3 Newest posts at bottom, oldest at top
  - [ ] 5.4 Fetch historical blackboard data from `.system/blackboard/` via API

- [ ] Task 6: Implement "Jump to latest" button (AC: #5)
  - [ ] 6.1 Detect when user scrolls up from bottom
  - [ ] 6.2 Show floating "Jump to latest" button (Indigo-600 bg, white text, rounded-md, py-1 px-3)
  - [ ] 6.3 Click scrolls to bottom and resumes auto-scroll
  - [ ] 6.4 Hide button when at bottom

- [ ] Task 7: Implement concern lifecycle color-coding (AC: #6)
  - [ ] 7.1 Apply background + left border colors to posts based on concern status:
  - [ ] 7.2 `open`: yellow-50 bg (dark mode: yellow-900/20), yellow-400 left border (4px)
  - [ ] 7.3 `investigating`: blue-50 bg (dark mode: blue-900/20), blue-400 left border
  - [ ] 7.4 `consensus`: green-50 bg (dark mode: green-900/20), green-400 left border
  - [ ] 7.5 `deadlock` / `escalated`: red-50 bg (dark mode: red-900/20), red-400 left border, pulsing animation
  - [ ] 7.6 `resolved`: grey-50 bg (dark mode: grey-900/20), grey-300 left border

- [ ] Task 8: Implement filter dropdown (AC: #7)
  - [ ] 8.1 Create `src/components/dashboard/blackboard/FeedFilter.tsx`
  - [ ] 8.2 Filter options: by agent (checkboxes), by concern ID (text input), by post type (concern update, confidence change, position, etc.)
  - [ ] 8.3 Active filters shown as pills below header
  - [ ] 8.4 Filter applied client-side on feed data

- [ ] Task 9: Implement expand button (AC: #8)
  - [ ] 9.1 [^] button expands feed to 50% of viewport height
  - [ ] 9.2 Toggle behavior: click again to collapse to default 160px
  - [ ] 9.3 Smooth height transition (200ms)

## Dev Notes

- **Data source:** WebSocket messages `blackboard.concern` and `blackboard.confidence`. Historical data fetched from `.system/blackboard/` files via REST endpoint or initial WebSocket batch.
- **Virtualization:** Critical for performance — blackboard can accumulate thousands of posts. Use `@tanstack/virtual` with dynamic row heights.
- **Latency target:** Under 1 second from agent post to UI display (NFR27). Minimize processing between WebSocket receipt and DOM update.
- **Dark mode color adaptation:** The UX spec references light color names (yellow-50, blue-50) for backgrounds — in dark mode, use dark variants (e.g., yellow-900 at 20% opacity) to maintain the visual language while respecting the dark palette.

### UX DESIGN DETAILS

- **Feed strip:** 160px default height, resizable upward. Grey-900 background, Grey-700 top border.
- **Post entry animation:** `opacity 0→1, translateY 8px→0` over 200ms (UX animation specs)
- **Concern lifecycle colors (dark mode adapted):**
  - open: bg yellow-900/20, left-border 4px yellow-400
  - investigating: bg blue-900/20, left-border 4px blue-400
  - consensus: bg green-900/20, left-border 4px green-400
  - deadlock/escalated: bg red-900/20, left-border 4px red-400, CSS pulsing animation
  - resolved: bg grey-800, left-border 4px grey-600
- **Agent tag badges:** Agent icon + name, teal-900/indigo-900/emerald-900 background pills
- **Typography:** Post content 14px/20px Inter, timestamps 12px/16px Inter Grey-400
- **Expand:** 50% viewport height when expanded
- **Scroll:** Independent vertical scroll. Newest at bottom.
- **Compact breakpoint:** Feed becomes collapsible bar (click to expand overlay)
- **Narrow breakpoint:** Feed becomes a dedicated tab
- **Reduced motion (UX16):** Feed entry transitions disabled; posts appear instantly

### Project Structure Notes

- Create `src/components/dashboard/blackboard/BlackboardFeed.tsx`
- Create `src/components/dashboard/blackboard/FeedPost.tsx`
- Create `src/components/dashboard/blackboard/FeedFilter.tsx`
- Create `src/stores/blackboardStore.ts`

### References

- [Source: architecture.md#C4 — Shared Blackboard]
- [Source: architecture.md#C9 — Blackboard Feed]
- [Source: architecture.md#WebSocketMessageSchema — blackboard events]
- [Source: prd.md#FR89, FR90, FR91, FR92]
- [Source: ux-design.md#BlackboardFeed]
- [Source: ux-design.md#AnimationSpecifications — Feed entry appear]
- [Source: ux-design.md#InteractionPatterns — Real-Time Updates]
- [Source: ux-design.md#TechnologyRecommendations — @tanstack/virtual]
- [Source: ux-design.md#ResponsiveDesign — Blackboard feed at breakpoints]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
