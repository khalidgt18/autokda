# Story 13.1: Timeline View

Status: ready-for-dev

## Story

As a user,
I want a chronological timeline of all system events that is filterable and searchable,
so that I can audit every action the system has taken.

## Acceptance Criteria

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

## Tasks / Subtasks

- [ ] Task 1: Create TimelineView component (AC: #1)
  - [ ] 1.1 Create `src/components/views/TimelineView.tsx`
  - [ ] 1.2 Header: "TIMELINE" with [Filter: All] dropdown and [Search: ___] input
  - [ ] 1.3 Vertical timeline layout: time flows top (newest) to bottom (oldest)
  - [ ] 1.4 Each event rendered as a card on the timeline with connector line

- [ ] Task 2: Implement event cards (AC: #2)
  - [ ] 2.1 Create `src/components/views/timeline/TimelineEvent.tsx`
  - [ ] 2.2 Layout: timestamp (left margin), agent icon (color-coded), description text, category tags (right)
  - [ ] 2.3 Timestamp: absolute time (HH:MM:SS + date), Grey-400 text, 12px/16px
  - [ ] 2.4 Agent icon: use shared `AgentIcon` component with agent-specific colors
  - [ ] 2.5 Description: 14px/20px Inter, Grey-50 text

- [ ] Task 3: Implement category tags (AC: #3)
  - [ ] 3.1 Create `src/components/views/timeline/CategoryTag.tsx`
  - [ ] 3.2 Tags as clickable pills: border-radius 9999px, padding 2px 8px, 12px semibold
  - [ ] 3.3 Outline variant: colored border + colored text
  - [ ] 3.4 Category colors: container=Blue-400, verification=Amber-400, blackboard=Purple-400, confidence=Emerald-400, story=Indigo-400, spec-change=Teal-400, deployment=Green-400, solicitation=Yellow-400, alert=Red-400, git=Grey-400
  - [ ] 3.5 Clicking a tag filters the timeline to that category

- [ ] Task 4: Implement filters (AC: #4)
  - [ ] 4.1 Create `src/components/views/timeline/TimelineFilter.tsx`
  - [ ] 4.2 Agent filter dropdown: checkboxes for each agent type
  - [ ] 4.3 Event type filter: checkboxes for each category
  - [ ] 4.4 Date range picker: start date and end date inputs
  - [ ] 4.5 Active filters shown as removable pills below header

- [ ] Task 5: Implement free-text search (AC: #5)
  - [ ] 5.1 Search input in header, activated by `/` keyboard shortcut
  - [ ] 5.2 Searches: event descriptions, agent names, story IDs, content
  - [ ] 5.3 Results highlight matching terms (bold or background highlight)
  - [ ] 5.4 Debounced search (300ms delay) to avoid excessive filtering
  - [ ] 5.5 Results link to relevant detail view

- [ ] Task 6: Implement "Load Full Reasoning" button (AC: #6)
  - [ ] 6.1 For terminated container events, show [Load Full Reasoning] button
  - [ ] 6.2 Click triggers fetch of historical reasoning from `.system/containers/history/{container-id}.json`
  - [ ] 6.3 Loading spinner while fetching
  - [ ] 6.4 On load: populate Detail Drawer with full reasoning chain, static content (no streaming)
  - [ ] 6.5 "HISTORICAL" badge in drawer header (Amber-500 outline pill)

- [ ] Task 7: Implement infinite scroll (AC: #7)
  - [ ] 7.1 Use `@tanstack/virtual` for virtualized list
  - [ ] 7.2 Load events in pages of 50
  - [ ] 7.3 Scroll down to load older events
  - [ ] 7.4 Show loading indicator at bottom while fetching

- [ ] Task 8: Performance — historical reasoning load time (AC: #8)
  - [ ] 8.1 Target: under 5 seconds for full reasoning load
  - [ ] 8.2 Lazy-load reasoning data only when requested
  - [ ] 8.3 Consider pagination of large reasoning logs

## Dev Notes

- **Data sources:** System events aggregated from multiple WebSocket event types: `container.started`, `container.terminated`, `blackboard.concern`, `blackboard.confidence`, `pipeline.step`, `solicitation.new`, `solicitation.resolved`, `alert.deadlock`. Historical events from `.system/` directory files.
- **Historical reasoning integration:** When "Load Full Reasoning" is clicked, the Detail Drawer (from Story 11.5) is populated with static historical data. Reuse the same WorkerDetail component but in "historical" mode (no streaming, all content pre-loaded).
- **Search implementation:** Client-side search for currently loaded events. For deep historical search, may need a server-side search endpoint.

### UX DESIGN DETAILS

- **Vertical timeline:** Time flows top (newest) to bottom (oldest). Connector line: 2px Grey-700 vertical line left of cards.
- **Event cards:** Grey-900 bg, 1px Grey-700 border, rounded-lg, padding 12px (UX7)
- **Category tags:** Outline pills, 12px semibold, clickable for filtering
- **Search input:** Grey-900 bg, Grey-700 border, rounded-md, placeholder "Search events..."
- **"Load Full Reasoning" button:** Ghost style, Blue-400 text, hover Grey-800 bg
- **"HISTORICAL" badge:** Amber-500 outline pill in drawer header
- **Loading spinner:** 16px, Indigo-500, centered
- **Sticky header:** View title and filters stick to top on scroll
- **Typography:** Event description 14px/20px Inter, timestamps 12px/16px Inter Grey-400
- **Infinite scroll:** Loading indicator at bottom: small spinner + "Loading more events..." text

### Project Structure Notes

- Create `src/components/views/TimelineView.tsx`
- Create `src/components/views/timeline/TimelineEvent.tsx`
- Create `src/components/views/timeline/CategoryTag.tsx`
- Create `src/components/views/timeline/TimelineFilter.tsx`
- Create `src/stores/timelineStore.ts`

### References

- [Source: architecture.md#C9 — Secondary Views, Timeline]
- [Source: prd.md#FR104, FR116, FR117]
- [Source: ux-design.md#TimelineView]
- [Source: ux-design.md#InteractionPatterns — Historical Reasoning Navigation]
- [Source: ux-design.md#ComponentTokens — Cards, Badges/Pills]
- [Source: ux-design.md#TechnologyRecommendations — @tanstack/virtual]
- [Source: ux-design.md#KeyboardShortcuts — / to focus search]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
