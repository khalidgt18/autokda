# Story 2.3: Source of Truth — YOLO Best-Effort Decisions

Status: ready-for-dev

## Story

As the system operating in YOLO mode,
I want the Source of Truth agent to make best-effort decisions when specs are silent,
so that the system can continue making progress without blocking on missing spec details.

## Acceptance Criteria

**Given** the system is in YOLO mode and an agent queries a topic not covered by specs
**When** the Source of Truth agent determines specs are silent on the query
**Then** it makes a best-effort decision with reasoning [FR9]
**And** logs the decision to `.system/yolo-decisions.json` with: query, decision, confidence level (0-100%), reasoning, timestamp, and requesting agent
**And** the decision is marked as "best-effort" for later user review
**And** in Supervised mode, the same scenario creates a solicitation instead of a best-effort decision

## Tasks / Subtasks

- [ ] Task 1: Detect spec silence in query handler (AC: #1)
  - [ ] 1.1 Extend `query-handler.js` to detect when citations are empty or insufficient
  - [ ] 1.2 Check system mode from `.system/config.json` or runtime state
  - [ ] 1.3 Branch: YOLO mode -> best-effort path; Supervised mode -> solicitation path

- [ ] Task 2: Implement best-effort decision logic (AC: #1, #2)
  - [ ] 2.1 Create `src/agents/source-of-truth/yolo-decider.js`
  - [ ] 2.2 Use LLM reasoning to generate best-effort answer from available context
  - [ ] 2.3 Assign confidence level (0-100%) based on available context proximity
  - [ ] 2.4 Include full reasoning chain in the decision

- [ ] Task 3: Log YOLO decisions (AC: #2, #3)
  - [ ] 3.1 Define yolo-decisions.json schema:
    ```json
    {
      "decisions": [
        {
          "id": "yolo-001",
          "query": "What page size for search results?",
          "decision": "Default to 20 items per page",
          "confidence": 65,
          "reasoning": "No explicit spec. Industry standard is 10-25...",
          "requesting_agent": "bmad-master",
          "timestamp": "2026-03-21T14:30:00Z",
          "reviewed": false,
          "user_override": null
        }
      ]
    }
    ```
  - [ ] 3.2 Append new decisions to `.system/yolo-decisions.json`
  - [ ] 3.3 Mark each decision as `reviewed: false` for YOLO Review Queue (Story 13.4)

- [ ] Task 4: Supervised mode fallback (AC: #4)
  - [ ] 4.1 When in Supervised mode and specs are silent, create solicitation instead
  - [ ] 4.2 Solicitation includes: the original query, context of what's being built, why the information is needed
  - [ ] 4.3 Write solicitation to `.system/solicitations/pending.json`

- [ ] Task 5: Write tests
  - [ ] 5.1 Test YOLO mode: query with no spec coverage returns best-effort decision
  - [ ] 5.2 Test Supervised mode: same query creates solicitation
  - [ ] 5.3 Test decision logged to yolo-decisions.json with all required fields
  - [ ] 5.4 Test confidence level assignment is reasonable (not always 100%)

## Dev Notes

- `.system/yolo-decisions.json` must NOT be mounted in worker containers (NFR12) — security boundary.
- The YOLO Review Queue dashboard view (FR107, Story 13.4) renders these decisions for user review.
- Mode state (YOLO vs Supervised) is toggled via `user.mode_toggle` WebSocket message (architecture.md#APIDesign).
- The best-effort decision is returned to the requesting agent as a response, but marked as best-effort so downstream consumers know it's not spec-backed.
- This is a Source of Truth agent responsibility (architecture.md#C1): "YOLO mode: best-effort decisions when specs are silent."

### Project Structure Notes

- Create: `src/agents/source-of-truth/yolo-decider.js`
- Modify: `src/agents/source-of-truth/query-handler.js` — add spec-silence detection and mode branching
- Write: `.system/yolo-decisions.json` — decision log

### References

- [Source: architecture.md#C1 — YOLO mode best-effort decisions, logged to yolo-decisions.json]
- [Source: architecture.md#SecurityArchitecture — yolo-decisions.json not mounted in workers]
- [Source: prd.md#FR9 — best-effort decisions when specs are silent]
- [Source: prd.md#FR72 — YOLO mode operation]
- [Source: ux-design.md#YOLOReviewQueue — dashboard view for reviewing YOLO decisions]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
