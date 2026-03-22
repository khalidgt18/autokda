# Story 9.1: Assertion Loop — Continuous Spec-to-Reality Comparison

Status: ready-for-dev

## Story

As the system,
I want the QA Guardian to continuously compare running software behavior against the full source of truth,
so that drift between what is deployed and what is specified is detected automatically.

## Acceptance Criteria

**Given** the QA Guardian is running and software is deployed to dev/prod
**When** it enters its assertion cycle
**Then** it compares running behavior against spec intent using browser automation, DB queries, API calls, and screenshots [FR52, FR55]
**And** the comparison is holistic (full system, not just recently changed areas)
**And** assertion results update the confidence map on the blackboard

## Tasks / Subtasks

- [ ] Task 1: Implement assertion cycle scheduling (AC: #1)
  - [ ] Define the QA Guardian assertion cycle within its event-driven loop
  - [ ] Cycle triggers: after new merge to main, after deployment, on confidence decay timer, when idle
  - [ ] Prioritize assertion targets: lowest confidence sections first, untested sections second [FR25d]
  - [ ] Track cycle state: which spec sections were last tested, when, by which cycle number
  - [ ] Persist cycle position in `.system/state/` for resume capability

- [ ] Task 2: Implement spec-to-reality comparison engine (AC: #1)
  - [ ] Query Source of Truth for spec citations on the target section
  - [ ] For each testable requirement in the citation:
    - Determine test approach: UI test, API test, DB test, or combination
    - Execute the test using OpenClaw capabilities (browser, shell, DB, API)
    - Compare actual behavior against spec intent
    - Record pass/fail with evidence
  - [ ] Use browser automation (Chromium CDP) for UI-facing requirements [FR55]
  - [ ] Use database queries for data-layer requirements
  - [ ] Use API calls for service-layer requirements
  - [ ] Capture screenshots as evidence at each comparison step [FR42]

- [ ] Task 3: Implement holistic coverage tracking (AC: #2)
  - [ ] Maintain a registry of all spec sections from the spec-index
  - [ ] Track which sections have been assertion-tested and when
  - [ ] Ensure every spec section is tested at least once per full cycle
  - [ ] Calculate coverage percentage: tested sections / total sections
  - [ ] Identify untested sections and prioritize them in the next cycle

- [ ] Task 4: Implement confidence map updates (AC: #3)
  - [ ] After each assertion test, update the confidence map on the blackboard
  - [ ] Increase confidence on pass (up to max based on evidence quality)
  - [ ] Decrease confidence on fail (proportional to deviation severity)
  - [ ] Set `NOT TESTED` for sections never assertion-tested [FR25c]
  - [ ] Update `last_tested` timestamp and `evidence_refs` per section
  - [ ] Calculate `decay_next_retest` based on confidence decay schedule
  - [ ] Emit blackboard WebSocket event: `{ type: "blackboard.confidence", data: { section_id, score, evidence_ref } }`

- [ ] Task 5: Implement evidence collection and storage (AC: #1)
  - [ ] Store assertion evidence in `.system/evidence/qag-run-{cycle}.json`
  - [ ] Evidence includes: screenshots, DB query results, API responses, browser logs
  - [ ] Link evidence to confidence map entries via `evidence_refs`
  - [ ] Maintain evidence history for trend analysis

- [ ] Task 6: Write tests for assertion loop
  - [ ] Test cycle scheduling and prioritization
  - [ ] Test spec-to-reality comparison with mock services
  - [ ] Test confidence map update logic (increase on pass, decrease on fail)
  - [ ] Test holistic coverage tracking
  - [ ] Test evidence storage and linking

## Dev Notes

- QA Guardian (C3) is a permanent OpenClaw instance that continuously validates the running system [FR18, FR52].
- Full OpenClaw capabilities: browser automation (Chromium CDP), shell, DB queries, API calls, screenshots [FR19, FR55].
- QA Guardian never modifies code or `/specs/` [FR22g]. It only reads and writes to the blackboard.
- The assertion loop is part of QA Guardian's event-driven loop: check new merges -> read blackboard -> test lowest confidence areas -> deep exploration -> post results -> sleep [FR28b].
- Confidence map schema from architecture.md: per-section with score 0-100%, status, last_tested, evidence_refs, decay_next_retest.
- The confidence map drives QA Guardian's test priority automatically [FR25d].
- Browser test latency: under 2 seconds per step [NFR6].
- Deep exploration testing (FR22f) is covered in Story 5.6, but the assertion loop here focuses on spec-to-reality validation.

### Project Structure Notes

- Assertion evidence in `.system/evidence/qag-run-{cycle}.json`
- Confidence map updates in `.system/blackboard/confidence-map.json`
- Cycle state in `.system/state/agent-loop-state.json` (QA Guardian section)

### References

- [Source: architecture.md#C3 — QA Guardian continuous validation]
- [Source: architecture.md#C4 — Shared Blackboard, Confidence Map schema]
- [Source: architecture.md#C3 — QA Guardian event-driven loop]
- [Source: prd.md#FR52 — continuously compare running software against spec]
- [Source: prd.md#FR55 — assertion loop uses full QA capabilities]
- [Source: prd.md#FR25d — confidence map drives QA Guardian test priority]
- [Source: prd.md#NFR6 — E2E browser test latency under 2s]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
