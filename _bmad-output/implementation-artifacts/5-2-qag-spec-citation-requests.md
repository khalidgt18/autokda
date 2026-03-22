# Story 5.2: QA Guardian — Spec Citation Requests

Status: ready-for-dev

## Story

As the QA Guardian,
I want to request spec citations from the Source of Truth agent for any aspect of the running system,
so that my testing is always grounded in the actual specification requirements.

## Acceptance Criteria

**Given** the QA Guardian is testing a feature area
**When** it needs to understand the spec requirements for that area
**Then** it queries the Source of Truth agent via the blackboard / `agentToAgent` protocol [FR21]
**And** receives exact file/section/paragraph citations
**And** uses the citations to formulate test assertions

## Tasks / Subtasks

- [ ] Task 1: Implement citation request client in QA Guardian (AC: #1, #2)
  - [ ] 1.1 Create `src/agents/qa-guardian/citation-client.js`
  - [ ] 1.2 Build query messages for Source of Truth: "What are the spec requirements for [feature area]?"
  - [ ] 1.3 Send queries via `agentToAgent` protocol
  - [ ] 1.4 Handle asynchronous response: continue other work while waiting

- [ ] Task 2: Parse and use citation responses (AC: #2, #3)
  - [ ] 2.1 Parse citation response: `{ citations: [{ file, section, heading_path, text, start_line, end_line }] }`
  - [ ] 2.2 Extract testable assertions from citation text
  - [ ] 2.3 Map assertions to test steps: "spec says X, so verify X in running system"
  - [ ] 2.4 Store citation-to-test mapping for evidence reports

- [ ] Task 3: Integrate with validation cycle (AC: #1)
  - [ ] 3.1 Before testing any feature area, request relevant citations
  - [ ] 3.2 Cache citations to avoid redundant queries for recently-requested areas
  - [ ] 3.3 Re-request citations when spec changes are detected (confidence map reset)

- [ ] Task 4: Write tests
  - [ ] 4.1 Test citation request is sent with correct query format
  - [ ] 4.2 Test citation response is parsed into testable assertions
  - [ ] 4.3 Test citation caching avoids redundant queries
  - [ ] 4.4 Test cache invalidation on spec change

## Dev Notes

- QA Guardian queries Source of Truth via `agentToAgent` — the same protocol used by all agents (NFR33).
- The citation response format is defined in Story 2.1: `{ query, citations: [...], answer_summary, confidence }`.
- Citations are the bridge between specs and testing — every test assertion should trace back to a spec citation.
- The QA Guardian should formulate queries that are broad enough to get comprehensive coverage but specific enough to get relevant results.
- This is the query side of the spec citation system; Story 2.1 is the answering side.

### Project Structure Notes

- Create: `src/agents/qa-guardian/citation-client.js`
- Integrate: `src/agents/qa-guardian/validator.js` (Story 5.1) — call citations before testing

### References

- [Source: architecture.md#C3 — QA Guardian: request spec citations via blackboard]
- [Source: architecture.md#DataFlow — query flow: any agent -> Source of Truth -> /specs/ -> cited answer]
- [Source: prd.md#FR21 — request spec citations via deliberation loop]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
