# Story 15.2: YOLO Mode with Auto-Approval

Status: ready-for-dev

## Story

As a user,
I want the system to operate in YOLO mode where all gates auto-approve and best-effort decisions are logged,
so that the system can run fully autonomously when I am not available.

## Acceptance Criteria

**Given** the system is in YOLO mode
**When** a pipeline reaches an approval gate
**Then** the gate auto-approves and the pipeline continues [FR72]
**And** all auto-approval decisions are logged with context
**And** best-effort decisions on ambiguous situations are logged to yolo-decisions.json with confidence levels
**And** the YOLO Review Queue accumulates decisions for later user review

## Tasks / Subtasks

- [ ] Task 1: Implement YOLO mode gate behavior (AC: #1)
  - [ ] 1.1 In `src/services/operatingMode.ts`, add YOLO mode logic
  - [ ] 1.2 When mode is YOLO and pipeline reaches approval gate: automatically approve without user interaction
  - [ ] 1.3 Gate auto-approval executes immediately — no delay, no banner shown
  - [ ] 1.4 Pipeline continues to create-pr step automatically

- [ ] Task 2: Implement auto-approval logging (AC: #2)
  - [ ] 2.1 Create `src/services/yoloLogger.ts`
  - [ ] 2.2 On every auto-approval, log: story ID, gate type, timestamp, QA Verifier results summary, approval context
  - [ ] 2.3 Log entry written to `.system/yolo-decisions.json`
  - [ ] 2.4 Also emit audit trail event (Story 14.2) with category "yolo-auto-approve"

- [ ] Task 3: Implement best-effort decision logging (AC: #3)
  - [ ] 3.1 When Source of Truth makes best-effort decisions (spec is silent), log to `.system/yolo-decisions.json`
  - [ ] 3.2 Each decision entry: `{ id, agent, question, spec_context, decision, confidence, timestamp, reviewed: false }`
  - [ ] 3.3 Confidence level: 0-100% indicating how confident the system is in the best-effort answer
  - [ ] 3.4 Atomic file writes (write to temp, rename) to prevent corruption

- [ ] Task 4: Implement YOLO Review Queue accumulation (AC: #4)
  - [ ] 4.1 YOLO Review Queue (Story 13.4) reads from `.system/yolo-decisions.json`
  - [ ] 4.2 New decisions pushed via WebSocket to dashboard in real-time
  - [ ] 4.3 YOLO Queue tab badge updates with unreviewed count (decisions where `reviewed: false`)
  - [ ] 4.4 When user accepts or overrides a decision, update `reviewed: true` in the file

- [ ] Task 5: Handle ambiguous verification outcomes in YOLO mode
  - [ ] 5.1 When QA Verifier results are ambiguous (partial pass, edge cases unclear)
  - [ ] 5.2 In YOLO mode: accept with flag, log as best-effort decision with lower confidence
  - [ ] 5.3 In Supervised mode (for comparison): would create solicitation instead
  - [ ] 5.4 Flag entry includes: what was ambiguous, what was auto-decided, evidence

## Dev Notes

- **YOLO decisions file:** `.system/yolo-decisions.json` is NOT mounted in worker containers (NFR12). Only the Gateway/integration layer reads and writes this file.
- **Confidence calculation:** When Source of Truth makes a best-effort decision, it assesses confidence based on: how much relevant spec context exists (more context = higher confidence), how ambiguous the question is, whether similar questions have been answered before.
- **Security:** YOLO decisions and escalations are sensitive — they contain system decisions that bypass human review. Access restricted per NFR12.
- **Mode interaction with Story 15.1:** Both modes use the same pipeline gate mechanism. The difference is behavior at the gate: Supervised pauses, YOLO auto-approves.

### Project Structure Notes

- Create `src/services/yoloLogger.ts`
- Update `src/services/operatingMode.ts` with YOLO mode logic
- File: `.system/yolo-decisions.json` (created on first YOLO decision)

### References

- [Source: architecture.md#C1 — Source of Truth, YOLO mode best-effort decisions]
- [Source: architecture.md#C7 — Verification Gate Protocol, gate-decision on_timeout yolo path]
- [Source: architecture.md#DataModel — yolo-decisions.json]
- [Source: prd.md#FR72]
- [Source: prd.md#FR9 — best-effort decisions]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
