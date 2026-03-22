# Story 4.5: Blackboard — Resolved Archive

Status: ready-for-dev

## Story

As a user,
I want all resolved concerns archived with the full decision trail,
so that I have a complete audit history of every deliberation and its outcome.

## Acceptance Criteria

**Given** a concern has been resolved (via consensus or user decision)
**When** the resolution is recorded
**Then** the concern is archived in `.system/blackboard/resolved-archive.json` [FR27]
**And** the archive entry contains: the decision, each agent's contributions, evidence, timestamps, and links to resulting actions (stories created, specs updated)
**And** the archive is searchable and viewable in the dashboard [FR27a]

## Tasks / Subtasks

- [ ] Task 1: Implement archive writer (AC: #1, #2)
  - [ ] 1.1 Create `src/lib/resolved-archive.js` (or extend `concerns.js`)
  - [ ] 1.2 When a concern transitions to `resolved`, copy full concern data to archive
  - [ ] 1.3 Archive entry schema:
    ```json
    {
      "concern_id": "C-12",
      "title": "Checkout tax breakdown missing for multi-jurisdiction",
      "priority": "HIGH",
      "resolution_type": "consensus",
      "decision": "Create corrective story to fix multi-jurisdiction tax display",
      "positions": [
        { "agent": "qa-guardian", "position": "...", "evidence": [...] },
        { "agent": "source-of-truth", "position": "...", "evidence": [...] },
        { "agent": "bmad-master", "position": "...", "evidence": [...] }
      ],
      "lifecycle_log": [...],
      "linked_actions": [
        { "type": "story_created", "ref": "story-8.1" }
      ],
      "created": "2026-03-21T10:00:00Z",
      "resolved": "2026-03-21T10:15:00Z"
    }
    ```
  - [ ] 1.4 Remove resolved concern from `concerns.json` active list
  - [ ] 1.5 Append to `resolved-archive.json` array

- [ ] Task 2: Make archive searchable (AC: #3)
  - [ ] 2.1 Implement `searchArchive(query)` method
  - [ ] 2.2 Search by: concern ID, title text, agent name, date range, resolution type
  - [ ] 2.3 Return matching entries with relevance

- [ ] Task 3: WebSocket events for archive updates
  - [ ] 3.1 Emit `blackboard.resolved` event when concern is archived
  - [ ] 3.2 Event data: `{ concern_id, decision, linked_actions }`

- [ ] Task 4: Write tests
  - [ ] 4.1 Test concern moves from concerns.json to resolved-archive.json
  - [ ] 4.2 Test archive entry contains all required fields
  - [ ] 4.3 Test search by concern ID returns correct entry
  - [ ] 4.4 Test search by date range
  - [ ] 4.5 Test resolved concern no longer appears in active concerns

## Dev Notes

- The Resolved Archive is one of three blackboard structures (architecture.md#C4).
- The dashboard Concerns Board (FR92i, Epic 12) has a "Resolved" section that reads from this archive.
- The archive also stores contradiction resolutions from Story 2.7 (FR11h) — old content, new content, which won, reasoning.
- Archive entries should never be modified after creation — they are immutable audit records.
- Search functionality powers the dashboard's archive browsing (FR27a).

### Project Structure Notes

- Create: `src/lib/resolved-archive.js`
- Write: `.system/blackboard/resolved-archive.json`
- Modify: `.system/blackboard/concerns.json` — remove resolved concerns

### References

- [Source: architecture.md#C4 — Resolved Archive: every resolved concern with decision trail]
- [Source: prd.md#FR27 — resolved concerns archived with full audit trail]
- [Source: prd.md#FR27a — resolved archive searchable and viewable in dashboard]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
