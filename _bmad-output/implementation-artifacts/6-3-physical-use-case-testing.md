# Story 6.3: QA Verifier — Physical Use Case Testing

Status: ready-for-dev

## Story

As the QA Verifier,
I want to physically test every use case cited in the spec against running software,
so that verification is based on actual reality, not just code review.

## Acceptance Criteria

**Given** the QA Verifier container is running with spec citations and dev environment access
**When** it executes its test plan
**Then** it navigates UI like a human: clicks elements, fills forms, verifies visual outputs, follows multi-step workflows [FR38, FR39]
**And** checks database state to verify data effects [FR40]
**And** hits API endpoints to verify responses match spec expectations [FR41]
**And** captures screenshots at each verification step as evidence [FR42]
**And** each use case is tested against the specific spec citation provided

## Tasks / Subtasks

- [ ] Task 1: Implement test plan generation from verification checklist (AC: #5)
  - [ ] Read the verification checklist from `.system/evidence/{story-id}-checklist.json`
  - [ ] For each checklist item, determine the test approach: UI test, API test, DB test, or combination
  - [ ] Generate an ordered test plan that minimizes environment setup (group related tests)
  - [ ] Store test plan in container's working memory

- [ ] Task 2: Implement browser automation testing (AC: #1)
  - [ ] Use OpenClaw's Chromium CDP capabilities to navigate the running dev environment
  - [ ] Implement page navigation: go to URL, wait for load, verify page content
  - [ ] Implement form interactions: click elements, fill input fields, select dropdowns, submit forms
  - [ ] Implement visual verification: check for expected text, elements, layouts
  - [ ] Implement multi-step workflow testing: login -> navigate -> action -> verify result
  - [ ] Handle dynamic content loading (wait for AJAX, animations, transitions)

- [ ] Task 3: Implement database state verification (AC: #2)
  - [ ] Connect to the database using credentials from environment config
  - [ ] Execute read-only queries to verify data effects of UI/API actions
  - [ ] Compare actual DB state against expected state from spec citations
  - [ ] Capture query results as structured evidence (query, expected, actual, pass/fail)

- [ ] Task 4: Implement API endpoint testing (AC: #3)
  - [ ] Hit API endpoints using HTTP client with dev environment base URL
  - [ ] Verify response status codes, headers, and body structure
  - [ ] Compare API responses against spec expectations
  - [ ] Test error scenarios and edge cases specified in citations
  - [ ] Capture full request/response pairs as evidence

- [ ] Task 5: Implement screenshot capture at each step (AC: #4)
  - [ ] Capture full-page screenshots before and after each test action
  - [ ] Store screenshots in `.system/evidence/screenshots/{story-id}/{step-N}.png`
  - [ ] Annotate screenshots with test step description and pass/fail status
  - [ ] Capture targeted element screenshots for specific UI verifications

- [ ] Task 6: Implement per-use-case result tracking (AC: #5)
  - [ ] Track pass/fail status for each use case in the checklist
  - [ ] Link each result to the specific spec citation it validates
  - [ ] Collect all evidence artifacts (screenshots, DB results, API responses) per use case
  - [ ] Update checklist status from "pending" to "pass"/"fail"/"skipped"

- [ ] Task 7: Write tests for the testing framework
  - [ ] Test browser automation against a mock web page
  - [ ] Test DB query execution and result comparison
  - [ ] Test API endpoint testing with mock server
  - [ ] Test screenshot capture and storage

## Dev Notes

- The QA Verifier uses OpenClaw's native browser automation (Chromium CDP) — no custom browser automation framework needed [NFR28].
- Browser test action latency target: under 2 seconds per step [NFR6].
- Database access uses the database connection details from `.system/config.json` (configured in Story 1.3/1.5).
- API base URL comes from the dev environment URL in `.system/config.json`.
- All evidence artifacts stored under `.system/evidence/` (screenshots in `screenshots/`, DB results in `db-results/`, API responses in `api-responses/`).
- The QA Verifier persona (qa-verifier.agent.yaml) defines the testing approach and capabilities.
- This story implements the core testing capabilities used by the Verification Gate Protocol (C7).
- The QA Verifier never modifies code or specs — read-only access to source, full test access to running software.

### Project Structure Notes

- `.system/evidence/screenshots/{story-id}/` — screenshot evidence per story
- `.system/evidence/db-results/{story-id}/` — database query evidence
- `.system/evidence/api-responses/{story-id}/` — API response evidence
- Evidence files follow naming: `{step-N}-{description}.{ext}`

### References

- [Source: architecture.md#C6 — QA Verifier]
- [Source: architecture.md#C7 — Verification Gate Protocol]
- [Source: prd.md#FR38 — physically test every use case]
- [Source: prd.md#FR39 — navigate UI like a human]
- [Source: prd.md#FR40 — check database state]
- [Source: prd.md#FR41 — hit API endpoints]
- [Source: prd.md#FR42 — capture screenshots]
- [Source: prd.md#NFR6 — E2E browser test latency under 2s per step]
- [Source: ux-design.md#VerificationEvidence — evidence display in dashboard]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
