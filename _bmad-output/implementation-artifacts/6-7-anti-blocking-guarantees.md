# Story 6.7: Verification Gate — Anti-Blocking Guarantees

Status: ready-for-dev

## Story

As the system,
I want verification timeouts and fallback paths so that no single failure blocks the pipeline,
so that the system always has a path forward.

## Acceptance Criteria

**Given** a QA Verifier is running a verification
**When** the verification exceeds the configurable timeout (default 5 minutes)
**Then** the QA Verifier is force-terminated, flagged, and a replacement is spun up [FR46]

**Given** BMad Master's validation hangs or is ambiguous
**When** the validation timeout is exceeded
**Then** in YOLO mode: best-effort accept with flag [FR47]
**And** in Supervised mode: solicitation to user for decision [FR47]

**Given** any container or verification failure
**When** BMad Master evaluates next steps
**Then** no single failure blocks the overall pipeline — BMad Master always has a path forward: retry, replace, flag, or solicit [FR48, NFR25]

## Tasks / Subtasks

- [ ] Task 1: Implement QA Verifier timeout enforcement (AC: #1)
  - [ ] Read verification timeout from `.system/config.json` (default: 300 seconds / 5 minutes)
  - [ ] Start a timeout timer when QA Verifier container is launched
  - [ ] On timeout expiry: force-terminate the container via Docker API / Lobster pipeline control
  - [ ] Move container state to `.system/containers/history/` with status "timeout"
  - [ ] Log timeout event to container reasoning chain
  - [ ] Emit `container.terminated` WebSocket event with `outcome: "timeout"`

- [ ] Task 2: Implement QA Verifier replacement on timeout (AC: #1)
  - [ ] After force-terminating a timed-out QA Verifier, spin up a replacement
  - [ ] Replacement receives same verification context (citations, proof artifacts, dev env access)
  - [ ] Track replacement count per story to prevent infinite replacement loops
  - [ ] Configurable max replacements (default: 2) before escalating
  - [ ] On max replacements exceeded: treat as ambiguous result, proceed to validation fallback

- [ ] Task 3: Implement BMad Master validation timeout (AC: #2)
  - [ ] Set a timeout on BMad Master's evaluation of evidence reports
  - [ ] On timeout or ambiguous results (e.g., all tests skipped, partial evidence):
    - [ ] Check current mode: YOLO or Supervised
    - [ ] YOLO mode: accept with flag, log to `.system/yolo-decisions.json` with confidence level and context
    - [ ] Supervised mode: create solicitation with full context for user decision

- [ ] Task 4: Implement YOLO mode best-effort acceptance (AC: #2)
  - [ ] Define "best-effort accept" semantics: story advances to PR but flagged for review
  - [ ] Log decision: `{ story_id, decision: "best-effort-accept", reason, confidence, evidence_ref, timestamp }`
  - [ ] Story enters YOLO Review Queue (FR107) for later user review
  - [ ] PR created with "[YOLO]" prefix in title for visibility

- [ ] Task 5: Implement Supervised mode solicitation fallback (AC: #2)
  - [ ] Create solicitation with: story reference, evidence summary, specific ambiguity description
  - [ ] Solicitation priority: HIGH (verification decision pending)
  - [ ] Include context: what passed, what failed, what was skipped, and why
  - [ ] System continues other work while waiting for user decision
  - [ ] When user responds: propagate decision (approve/reject/retry) to BMad Master

- [ ] Task 6: Implement pipeline non-blocking guarantee (AC: #3)
  - [ ] BMad Master must always have a next action for any state:
    - [ ] Container crash -> spin replacement
    - [ ] Verification timeout -> replace or escalate
    - [ ] All tests skipped -> retry with different approach or escalate
    - [ ] Validation ambiguous -> YOLO accept or solicit
    - [ ] Max retries exceeded -> solicit user
  - [ ] No story in "stuck" state longer than timeout * max_retries
  - [ ] BMad Master continues processing other stories in execution queue while one is blocked

- [ ] Task 7: Write tests for anti-blocking mechanisms
  - [ ] Test QA Verifier timeout and force-termination
  - [ ] Test replacement spin-up after timeout
  - [ ] Test max replacement limit and escalation
  - [ ] Test YOLO mode best-effort acceptance
  - [ ] Test Supervised mode solicitation creation
  - [ ] Test pipeline continues processing other stories during any blocking event

## Dev Notes

- Anti-blocking is architecturally critical — the system must never reach a state where no progress is possible [NFR25].
- Verification timeout is configurable via Config tab (Story 1.5), stored in `.system/config.json` under system parameters.
- YOLO decisions are logged to `.system/yolo-decisions.json` and visible in the YOLO Review Queue (FR107, Story 13.4).
- The BMad Master's event-driven loop (C2) must handle all failure modes gracefully. Its loop: check execution queue -> check proof inbox -> read blackboard -> post analysis -> sleep.
- Force-termination uses Docker container management — the integration layer handles the Docker API calls.
- Container crash recovery is separate from verification timeout — crash = unexpected failure, timeout = expected safeguard.
- Solicitations created here follow the solicitation system (Epic 10).

### Project Structure Notes

- Timeout configuration in `.system/config.json` under `system_parameters.verification_timeout`
- YOLO decisions logged to `.system/yolo-decisions.json`
- Solicitations created in `.system/solicitations/pending.json`
- Container history in `.system/containers/history/`

### References

- [Source: architecture.md#C7 — Verification Gate Protocol, Anti-blocking guarantees]
- [Source: architecture.md#C2 — BMad Master event-driven loop]
- [Source: prd.md#FR46 — verification timeout]
- [Source: prd.md#FR47 — BMad Master validation timeout with fallback]
- [Source: prd.md#FR48 — no single failure blocks pipeline]
- [Source: prd.md#NFR25 — no single failure blocks pipeline]
- [Source: prd.md#Container Lifecycle step 11 — anti-blocking]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
