# Story 6.6: BMad Master — Approve/Reject Based on Evidence

Status: ready-for-dev

## Story

As the system,
I want the BMad Master to approve or reject container work based on QA Verifier evidence,
so that only verified code advances to PR creation.

## Acceptance Criteria

**Given** the BMad Master receives a QA Verifier evidence report
**When** it evaluates the results
**Then** if all use cases pass: container is freed, PR is created for the branch [FR45]
**And** if any use cases fail: a new Dev container spins up on the same branch to fix the issues [FR45]
**And** the reject decision includes specific failure details for the new Dev container
**And** verification results are linked to the story for dashboard display

## Tasks / Subtasks

- [ ] Task 1: Implement evidence report evaluation logic (AC: #1, #2)
  - [ ] In the BMad Master proof inbox handler, receive `verification_report` messages
  - [ ] Read the full evidence report from `.system/evidence/{story-id}-report.json`
  - [ ] Evaluate results: check summary for any failures
  - [ ] Decision logic: all pass (including skipped with environmental reason) -> approve; any fail -> reject
  - [ ] Handle edge cases: all skipped (no conclusive results), mixed pass/skip/fail

- [ ] Task 2: Implement approval flow (AC: #1)
  - [ ] On approval: update story frontmatter status to "validated"
  - [ ] Free the QA Verifier container: move state from `.system/containers/active/` to `.system/containers/history/`
  - [ ] Emit `container.terminated` WebSocket event with `outcome: "approved"`
  - [ ] Trigger PR creation (Story 8.3): call `gh pr create` with story branch
  - [ ] Update `bmm-workflow-status.yaml` with approval status and timestamp
  - [ ] Increment story `verification_runs` count in frontmatter

- [ ] Task 3: Implement rejection flow (AC: #2, #3)
  - [ ] On rejection: extract specific failure details from the evidence report
  - [ ] Package failure context: failed use cases, spec citations, screenshots showing deviation, expected vs actual
  - [ ] Free the QA Verifier container (move to history)
  - [ ] Spin up a new Dev container on the same branch with: failure context, original story file, instruction to fix specific failures
  - [ ] Emit `container.terminated` WebSocket event with `outcome: "rejected"`
  - [ ] Update story frontmatter status back to "in-dev"

- [ ] Task 4: Link verification results to story (AC: #4)
  - [ ] Update story frontmatter with `last_verification` timestamp and result summary
  - [ ] Store verification run reference in story: `verification_evidence: ".system/evidence/{story-id}-report.json"`
  - [ ] Emit WebSocket event for dashboard: `{ type: "pipeline.step", data: { pipeline_id, step: "gate-decision", status: "approved"|"rejected" } }`

- [ ] Task 5: Implement retry tracking and limits (AC: #2)
  - [ ] Track number of verification attempts per story (`verification_runs` in frontmatter)
  - [ ] Configurable max retries (default: 3) before escalating to solicitation
  - [ ] On max retries exceeded: flag story, create solicitation "Story X has failed verification N times"
  - [ ] Each retry cycle: Dev container fix -> proof -> citations -> QA Verifier -> evidence report -> evaluate

- [ ] Task 6: Write tests for approve/reject flow
  - [ ] Test approval flow with all-pass evidence report
  - [ ] Test rejection flow with failures, verify Dev container gets failure details
  - [ ] Test max retry escalation
  - [ ] Test story frontmatter updates on approve and reject
  - [ ] Test WebSocket events emitted correctly

## Dev Notes

- This is the gate-decision step in the Lobster pipeline (C8 Integration Layer). The pipeline YAML defines: `on_pass: create-pr`, `on_fail: retry-dev`.
- BMad Master (C2) owns the approve/reject decision. It uses the evidence report, not just pass/fail counts — it can reason about the evidence quality.
- Story frontmatter schema includes: `status`, `verification_runs`, `last_verification` fields (AR3).
- The PR creation on approval connects to Story 8.3 (PR Creation via gh CLI).
- The new Dev container on rejection connects back to the Lobster pipeline's retry-dev path.
- Container state transitions must be tracked for dashboard display (Stories 11.4, 11.5).
- `bmm-workflow-status.yaml` must be updated for status sync (Story 7.4).
- In YOLO mode, ambiguous results (all skipped) may auto-approve with flag [FR47].

### Project Structure Notes

- Logic lives in BMad Master's proof inbox handler
- Updates to: story frontmatter in `/docs/stories/`, `bmm-workflow-status.yaml`, `.system/containers/`
- No new directories — uses existing `.system/` structure

### References

- [Source: architecture.md#C2 — BMad Master approve/reject]
- [Source: architecture.md#C7 — Verification Gate Protocol]
- [Source: architecture.md#Lobster Pipeline Interface — gate-decision step]
- [Source: architecture.md#Story Frontmatter schema]
- [Source: prd.md#FR45 — approve or reject based on evidence]
- [Source: prd.md#Container Lifecycle step 10]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
