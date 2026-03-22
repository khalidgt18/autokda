# Story 6.5: QA Verifier — Smart Execution (Skip & Continue)

Status: ready-for-dev

## Story

As the QA Verifier,
I want to skip blocked test paths and continue testing other use cases,
so that a single failure does not prevent verification of the remaining functionality.

## Acceptance Criteria

**Given** the QA Verifier is testing use cases sequentially
**When** a test path is blocked (environment issue, dependency not ready, UI not accessible)
**Then** it skips the blocked use case, flags it with the reason [FR44]
**And** proceeds to test the next use case
**And** attempts the skipped use case again later if time permits
**And** the evidence report shows skipped use cases with reasons [NFR24]

## Tasks / Subtasks

- [ ] Task 1: Implement blocked-path detection (AC: #1)
  - [ ] Detect environment issues: page not loading (timeout), service unavailable (5xx), connection refused
  - [ ] Detect dependency issues: required data not present, prerequisite workflow not completed
  - [ ] Detect UI accessibility issues: element not found, element not interactable, page crash
  - [ ] Classify blocking reasons into categories: environment, dependency, ui, unknown

- [ ] Task 2: Implement skip-and-flag logic (AC: #1, #2)
  - [ ] When a use case test encounters a blocking condition, catch the error/timeout
  - [ ] Record the skip: `{ use_case_id, skip_reason, category, timestamp, attempt: 1 }`
  - [ ] Mark the use case as "skipped" in the test plan tracker
  - [ ] Log the skip event to container reasoning chain
  - [ ] Proceed immediately to the next use case in the test plan

- [ ] Task 3: Implement retry logic for skipped use cases (AC: #3)
  - [ ] After completing all non-skipped use cases, check remaining time against timeout
  - [ ] If time permits, retry skipped use cases in order
  - [ ] On retry, re-check the blocking condition first (has the environment recovered?)
  - [ ] Track retry attempts: increment attempt counter, update timestamp
  - [ ] If retry succeeds, update status from "skipped" to "pass"/"fail"
  - [ ] If retry still blocked, keep as "skipped" with updated attempt count

- [ ] Task 4: Implement smart execution order optimization (AC: #2, #3)
  - [ ] Group use cases by dependency area (e.g., all checkout tests together)
  - [ ] If one test in a group is blocked, skip remaining tests in that group immediately (likely same root cause)
  - [ ] Prioritize independent test groups before retrying blocked groups
  - [ ] Track which groups are blocked vs. which individual tests are blocked

- [ ] Task 5: Update evidence report with skip information (AC: #4)
  - [ ] Skipped use cases in the evidence report must include: skip_reason, category, attempt_count, last_attempt_time
  - [ ] Evidence report summary must show: `{ total, passed, failed, skipped }` separately
  - [ ] Skipped use cases are distinct from failures — they indicate test infrastructure issues, not code defects

- [ ] Task 6: Write tests for smart execution
  - [ ] Test skip-on-timeout behavior (mock slow page load)
  - [ ] Test skip-on-error behavior (mock 500 response)
  - [ ] Test retry logic with time budget
  - [ ] Test evidence report includes skip reasons correctly

## Dev Notes

- Smart execution is a key anti-blocking mechanism [FR44, NFR24]. The QA Verifier must never get stuck on a single failing test.
- The QA Verifier operates under a configurable timeout (default 5 minutes, FR46). Smart execution must work within this time budget.
- Skip categories help BMad Master distinguish between code issues (failures) and environment issues (skips) when making approve/reject decisions (Story 6.6).
- The evidence report schema (Story 6.4) already includes `skip_reason` field per use case.
- Container reasoning chain (FR31) should log each skip decision for historical review.
- This pattern is similar to how test runners handle flaky tests — but applied at the use-case level with environment awareness.

### Project Structure Notes

- Smart execution logic lives within the QA Verifier container's execution engine
- No new files/directories — modifies the test plan execution flow from Story 6.3
- Skip tracking is part of the per-use-case result tracking

### References

- [Source: architecture.md#C6 — QA Verifier smart execution]
- [Source: architecture.md#C7 — Anti-blocking guarantees]
- [Source: prd.md#FR44 — smart skip-and-continue]
- [Source: prd.md#NFR24 — QA Verifier smart skip-and-continue]
- [Source: prd.md#NFR25 — no single failure blocks pipeline]
- [Source: prd.md#FR46 — verification timeout]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
