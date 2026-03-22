# Story 5.1: QA Guardian — Holistic System Validation

Status: ready-for-dev

## Story

As the system,
I want the QA Guardian to continuously validate the entire running system against the full source of truth intent,
so that integration gaps and cross-feature issues are caught that per-story verification would miss.

## Acceptance Criteria

**Given** the QA Guardian is a permanent running instance with full OpenClaw capabilities
**When** it enters its validation cycle
**Then** it validates the entire system holistically, not story-by-story [FR18]
**And** uses browser automation (Chromium CDP), shell commands, database queries, API calls, and screenshot capture [FR19]
**And** compares observed behavior against spec intent and produces evidence-backed assessments [FR22]
**And** never modifies code or /specs/ — it only reads and tests [FR22g]
**And** E2E browser test actions execute with under 2 second latency per step [NFR6]

## Tasks / Subtasks

- [ ] Task 1: Initialize QA Guardian agent (AC: #1)
  - [ ] 1.1 Create `src/agents/qa-guardian/guardian.js` — main QA Guardian agent module
  - [ ] 1.2 Configure as permanent OpenClaw instance with Sonnet tier (routine) / Opus (complex analysis)
  - [ ] 1.3 Set up holistic validation mode: the guardian tests the system as a whole, not individual stories
  - [ ] 1.4 Maintain internal state: current test area, test plan, coverage progress

- [ ] Task 2: Configure OpenClaw capabilities (AC: #2)
  - [ ] 2.1 Enable browser automation via Chromium CDP
  - [ ] 2.2 Enable shell command execution
  - [ ] 2.3 Enable database query tools
  - [ ] 2.4 Enable API client tools (HTTP requests)
  - [ ] 2.5 Enable screenshot capture and storage to `.system/evidence/screenshots/`

- [ ] Task 3: Implement holistic validation logic (AC: #1, #3)
  - [ ] 3.1 Create `src/agents/qa-guardian/validator.js`
  - [ ] 3.2 Build test plan from spec sections (via Source of Truth citations)
  - [ ] 3.3 Test across feature boundaries — not isolated per story
  - [ ] 3.4 For each feature area:
    - Navigate UI and verify expected behavior
    - Check database state matches expectations
    - Hit API endpoints and validate responses
    - Capture screenshots as evidence
  - [ ] 3.5 Compare observed behavior against spec intent (LLM reasoning)
  - [ ] 3.6 Produce evidence-backed assessments: `{ area, status, confidence, evidence_refs, spec_citations }`

- [ ] Task 4: Enforce read-only constraints (AC: #4)
  - [ ] 4.1 Configure container workspace: no write access to `/src/`, `/tests/`, `/specs/`
  - [ ] 4.2 QA Guardian can only write to: blackboard (via `agentToAgent`), evidence directory
  - [ ] 4.3 Enforce via OpenClaw container mount configuration
  - [ ] 4.4 Log any attempted write violations

- [ ] Task 5: Performance - browser action latency (AC: #5)
  - [ ] 5.1 Configure Chromium CDP with performance optimizations
  - [ ] 5.2 Measure per-step latency
  - [ ] 5.3 Ensure each browser action (click, navigate, form fill) completes under 2 seconds
  - [ ] 5.4 Handle slow-loading pages with configurable wait timeouts

- [ ] Task 6: Write tests
  - [ ] 6.1 Test QA Guardian initializes with correct capabilities
  - [ ] 6.2 Test browser automation can navigate a page and capture screenshot
  - [ ] 6.3 Test database query execution and result capture
  - [ ] 6.4 Test API endpoint hit and response validation
  - [ ] 6.5 Test read-only constraint: write attempt fails

## Dev Notes

- QA Guardian is a permanent OpenClaw instance (architecture.md#C3). Model tier: Sonnet for routine testing, Opus for complex analysis.
- It has the broadest read access of any agent: specs (via SoT), docs, code (via git log), running software (full test access).
- It writes NOTHING except blackboard posts and evidence files. Never modifies code or specs (FR22g).
- Holistic validation means testing across feature boundaries — e.g., testing that checkout works end-to-end across user management, cart, payment, and order confirmation. This is different from per-story QA Verifier testing.
- OpenClaw provides Chromium CDP natively — no separate browser setup needed.
- Data boundary (architecture.md#SecurityArchitecture): QA Guardian reads everything, writes only blackboard and evidence.

### Project Structure Notes

- Create: `src/agents/qa-guardian/guardian.js` — main agent module
- Create: `src/agents/qa-guardian/validator.js` — holistic validation logic
- Write: `.system/evidence/screenshots/` — captured evidence
- Write: `.system/blackboard/` — via blackboard service (Story 4.1)

### References

- [Source: architecture.md#C3 — QA Guardian: continuously validate entire running system]
- [Source: architecture.md#SecurityArchitecture — QA Guardian data boundaries]
- [Source: prd.md#FR18 — continuously validate entire running system]
- [Source: prd.md#FR19 — use full OpenClaw capabilities]
- [Source: prd.md#FR22 — compare observed behavior against spec intent]
- [Source: prd.md#FR22g — never modifies code or /specs/]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
