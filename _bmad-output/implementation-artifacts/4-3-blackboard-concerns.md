# Story 4.3: Blackboard — Structured Concerns with Lifecycle

Status: ready-for-dev

## Story

As a permanent agent,
I want to create and participate in structured concerns with a defined lifecycle,
so that issues are tracked through a consistent process and circular discussions are prevented.

## Acceptance Criteria

**Given** any permanent agent identifies an issue
**When** it creates or posts to a concern
**Then** concerns are stored in `.system/blackboard/concerns.json` [FR26]
**And** each concern has: ID, priority (HIGH/MED/LOW), status, title, creation time, and agent positions with evidence
**And** lifecycle is strict: `open` -> `investigating` -> `consensus` -> `resolved` OR `open` -> `investigating` -> `deadlock` -> `escalated` -> `resolved` [FR26a]
**And** concerns cannot regress or loop — they only move forward [FR26b]
**And** each agent can post its position and evidence asynchronously [FR26c]
**And** agents use all their tools (spec search, browser testing, git history, DB queries) to support positions [FR26f]
**And** concern lifecycle transitions are atomic — no partial state visible [NFR27b]

## Tasks / Subtasks

- [ ] Task 1: Define concern data structure (AC: #1, #2)
  - [ ] 1.1 Create `src/lib/concerns.js` — concern lifecycle manager
  - [ ] 1.2 Define concern schema:
    ```json
    {
      "id": "C-12",
      "priority": "HIGH",
      "status": "open",
      "title": "Checkout tax breakdown missing for multi-jurisdiction",
      "created": "2026-03-21T10:00:00Z",
      "created_by": "qa-guardian",
      "positions": [],
      "lifecycle_log": [],
      "linked_actions": []
    }
    ```
  - [ ] 1.3 Define position schema: `{ agent, posted, position (text), evidence (array of refs) }`
  - [ ] 1.4 Auto-increment concern IDs: C-1, C-2, C-3...

- [ ] Task 2: Implement concern creation (AC: #1, #5)
  - [ ] 2.1 Any permanent agent can create a concern via `createConcern({ priority, title, initial_position })`
  - [ ] 2.2 Initial status is always "open"
  - [ ] 2.3 Creator's position is the first entry in positions array
  - [ ] 2.4 Emit `blackboard.concern` WebSocket event on creation

- [ ] Task 3: Implement position posting (AC: #5, #6)
  - [ ] 3.1 `addPosition(concern_id, { agent, position, evidence })` method
  - [ ] 3.2 Positions are appended — never modified or deleted
  - [ ] 3.3 Multiple positions from same agent are allowed (new evidence)
  - [ ] 3.4 Emit WebSocket event on each new position

- [ ] Task 4: Implement lifecycle state machine (AC: #3, #4, #7)
  - [ ] 4.1 Define valid transitions:
    - `open` -> `investigating` (when second agent posts position)
    - `investigating` -> `consensus` (when all three agents agree)
    - `investigating` -> `deadlock` (when agents cannot agree after threshold)
    - `deadlock` -> `escalated` (automatically, triggers alert)
    - `consensus` -> `resolved` (after automatic action taken)
    - `escalated` -> `resolved` (after user responds)
  - [ ] 4.2 Reject any invalid transition (e.g., `investigating` -> `open`)
  - [ ] 4.3 Log every transition in `lifecycle_log`: `{ from, to, at, triggered_by }`
  - [ ] 4.4 Use atomic file operations for transitions (read-lock-validate-write-unlock)

- [ ] Task 5: Write tests
  - [ ] 5.1 Test concern creation sets status to open
  - [ ] 5.2 Test valid lifecycle progression: open -> investigating -> consensus -> resolved
  - [ ] 5.3 Test deadlock path: open -> investigating -> deadlock -> escalated -> resolved
  - [ ] 5.4 Test regression rejection: investigating -> open throws error
  - [ ] 5.5 Test atomic transitions: no partial state visible
  - [ ] 5.6 Test multiple positions from multiple agents

## Dev Notes

- Concern lifecycle is defined in architecture.md#C4 with exact JSON schema.
- The lifecycle is strict and forward-only — this is a critical design constraint (FR26b). The state machine must enforce this.
- Deadlock detection needs a configurable threshold: e.g., 3 positions with no agreement, or time-based (positions from all agents but no consensus after N minutes).
- Consensus means all three agents agree on a course of action. The determination of consensus vs deadlock may involve the BMad Master's judgment.
- Atomic transitions (NFR27b) are critical — a concern must never be in a partial state (e.g., status changed but lifecycle_log not updated).
- The concern lifecycle drives the Concerns Board UI (FR92f-FR92i, Epic 12) and Alert Panel (FR93-FR96).

### Project Structure Notes

- Create: `src/lib/concerns.js` — concern lifecycle manager
- Write: `.system/blackboard/concerns.json`
- Emit: WebSocket events via `blackboard.concern`

### References

- [Source: architecture.md#C4 — Open Concerns JSON schema, lifecycle rules]
- [Source: prd.md#FR26 — any permanent agent can create a concern]
- [Source: prd.md#FR26a — concerns follow strict lifecycle]
- [Source: prd.md#FR26b — concerns cannot regress or loop]
- [Source: prd.md#FR26c — each agent can post position and evidence asynchronously]
- [Source: prd.md#FR26f — each agent uses all tools to support position]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
