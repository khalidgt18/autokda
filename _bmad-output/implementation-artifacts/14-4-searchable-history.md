# Story 14.4: Searchable History

Status: ready-for-dev

## Story

As a user,
I want to search historical data by agent, story, time range, and content,
so that I can find specific decisions, actions, or reasoning across the system's history.

## Acceptance Criteria

**Given** the Timeline or history views are active
**When** the user enters search criteria
**Then** historical reasoning is searchable by: agent name, story ID, time range, and free-text content [FR117]
**And** search results highlight matching terms
**And** results link to the relevant detail view (container reasoning, blackboard post, verification evidence)

## Tasks / Subtasks

- [ ] Task 1: Create search service for historical data (AC: #1)
  - [ ] 1.1 Create `src/services/historySearch.ts`
  - [ ] 1.2 Search across: `.system/audit-trail.jsonl`, `.system/containers/history/*.json`, `.system/blackboard/history.jsonl`
  - [ ] 1.3 Search fields: agent name, story ID, time range (start/end ISO timestamps), free-text content
  - [ ] 1.4 Implement server-side search endpoint (Node.js) for efficient large-file searching
  - [ ] 1.5 Return: matching entries with surrounding context, file source, entry index

- [ ] Task 2: Implement search UI in Timeline view (AC: #1)
  - [ ] 2.1 Enhance Timeline search input (from Story 13.1) to support structured search
  - [ ] 2.2 Search input with syntax hints: "agent:source-of-truth", "story:2.1", "after:2026-03-20"
  - [ ] 2.3 Advanced search dropdown: separate fields for agent (dropdown), story ID (text), date range (pickers), content (text)
  - [ ] 2.4 Debounced search (500ms) to avoid excessive API calls

- [ ] Task 3: Implement search result highlighting (AC: #2)
  - [ ] 3.1 Highlight matching terms in search results
  - [ ] 3.2 Use `<mark>` elements with Yellow-500 at 30% opacity background
  - [ ] 3.3 Bold matching agent names and story IDs
  - [ ] 3.4 Show surrounding context (50 chars before and after match)

- [ ] Task 4: Implement result linking (AC: #3)
  - [ ] 4.1 Each search result includes a link icon
  - [ ] 4.2 Container reasoning results: click opens Historical Reasoning view in Detail Drawer (Story 14.3)
  - [ ] 4.3 Blackboard post results: click opens Blackboard Feed scrolled to that post (or Concerns Board if concern-related)
  - [ ] 4.4 Verification evidence results: click opens Verification Evidence view filtered to that run
  - [ ] 4.5 Spec change results: click opens spec file in left panel
  - [ ] 4.6 Link navigation preserves search state (back button returns to results)

- [ ] Task 5: Implement search indexing for performance (AC: #1)
  - [ ] 5.1 Build lightweight in-memory index of recent events (last 24 hours) for fast search
  - [ ] 5.2 For older events, use line-by-line scanning of JSONL files with early termination
  - [ ] 5.3 Index key fields: agent, story_id, event_type, timestamp
  - [ ] 5.4 Rebuild index on startup from existing JSONL files
  - [ ] 5.5 Target: search results returned within 2 seconds for most queries

## Dev Notes

- **Search architecture:** Two tiers: (1) In-memory index for recent events (fast, ~sub-second), (2) JSONL file scanning for historical events (slower, use streaming read with regex matching).
- **JSONL scanning:** Read files line by line (Node.js `readline` module). Parse each line, check filters, collect matches. Stream results back to client.
- **Search scope:** Searches across audit trail events, container reasoning logs, and blackboard history. Each source contributes different types of results.
- **API design:** REST endpoint `GET /api/search?q={text}&agent={name}&story={id}&from={date}&to={date}` returns paginated results.

### Project Structure Notes

- Create `src/services/historySearch.ts`
- Create `src/api/searchEndpoint.ts` (Express/Fastify route handler)
- Create `src/components/views/timeline/AdvancedSearch.tsx`
- Enhance `src/stores/timelineStore.ts` with search state

### References

- [Source: architecture.md#DataModel — .system/ directory structure]
- [Source: prd.md#FR117]
- [Source: ux-design.md#TimelineView — Search/Filter]
- [Source: ux-design.md#KeyboardShortcuts — / to focus search]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
