# Story 7.4: Status Sync Hook

Status: ready-for-dev

## Story

As the dashboard,
I want Lobster pipeline step events to update `bmm-workflow-status.yaml` and emit WebSocket events,
so that the dashboard has real-time visibility into pipeline progress.

## Acceptance Criteria

**Given** a Lobster pipeline step completes
**When** the post-step hook fires
**Then** `bmm-workflow-status.yaml` is updated with: step completion status, timestamps, and container state
**And** a WebSocket event is emitted to the dashboard
**And** the hook is idempotent — re-running it produces the same result [NFR32]
**And** WebSocket updates propagate within 2 seconds [NFR4]

## Tasks / Subtasks

- [ ] Task 1: Implement Lobster post-step hook handler (AC: #1)
  - [ ] Create Node.js module: `src/integration/status-sync.js`
  - [ ] Register as a Lobster post-step hook (follows Lobster hook interface)
  - [ ] Receive step completion event: `{ pipeline_id, step_name, status, timestamp, container_id }`
  - [ ] Parse step metadata to determine which story and which pipeline phase completed

- [ ] Task 2: Implement bmm-workflow-status.yaml update (AC: #1)
  - [ ] Read existing `bmm-workflow-status.yaml` from project root
  - [ ] Update the relevant story/pipeline entry with:
    - Step completion status (success, failed, timeout, skipped)
    - Timestamp of completion
    - Container state (active, terminated, replaced)
    - Current pipeline phase for the story
  - [ ] Write updated YAML back atomically (write to temp file, rename) [NFR22]
  - [ ] Handle concurrent updates: read-modify-write with file lock

- [ ] Task 3: Implement WebSocket event emission (AC: #2)
  - [ ] Connect to OpenClaw Gateway WebSocket at `ws://127.0.0.1:18789`
  - [ ] Emit `pipeline.step` event: `{ type: "pipeline.step", data: { pipeline_id, step, status, timestamp } }`
  - [ ] Also emit relevant `container.status` events when container state changes
  - [ ] Handle WebSocket connection failures gracefully (retry, log, don't crash)

- [ ] Task 4: Ensure idempotency (AC: #3)
  - [ ] If the same step completion event is processed twice, the result is identical
  - [ ] Use step+timestamp as idempotency key
  - [ ] Check if the step is already recorded before writing
  - [ ] No side effects beyond file write and WebSocket emit

- [ ] Task 5: Ensure propagation latency requirement (AC: #4)
  - [ ] Measure time from hook invocation to WebSocket event receipt at dashboard
  - [ ] Optimize: minimize file I/O, use efficient YAML serialization
  - [ ] Target: under 2 seconds total latency [NFR4]
  - [ ] Log latency metrics for monitoring

- [ ] Task 6: Write unit tests for status sync hook
  - [ ] Test YAML update with various step events
  - [ ] Test idempotency: duplicate events produce same result
  - [ ] Test atomic file write (no partial updates)
  - [ ] Test WebSocket event format matches schema
  - [ ] Test graceful handling of WebSocket connection failure

## Dev Notes

- This is part of the Integration Layer (C8), specifically the Status Sync Hook (~100-200 LOC).
- Deterministic Node.js code — no LLM calls [CR5].
- `bmm-workflow-status.yaml` is the central workflow tracking file used by BMad Master [FR17].
- The hook is registered as a Lobster post-step hook — it fires after each pipeline step completes.
- Atomic file writes are critical to avoid corrupt YAML if the process crashes mid-write [NFR22].
- WebSocket events follow the schema defined in architecture.md: `{ type: "pipeline.step", data: {...} }`.
- The Gateway WebSocket is at `ws://127.0.0.1:18789` [NFR28].
- This is the bridge between Lobster pipeline execution and the dashboard's real-time view.
- The Status Flow from architecture.md: `Lobster step event -> Status Sync Hook -> bmm-workflow-status.yaml -> WebSocket -> Dashboard`.

### Project Structure Notes

- `src/integration/status-sync.js` — status sync hook module
- `bmm-workflow-status.yaml` — project root, workflow tracking file
- Module exports: `onStepComplete(event)`, `updateStatus(pipelineId, step, status)`, `emitEvent(event)`

### References

- [Source: architecture.md#C8 — Integration Layer, Status Sync Hook]
- [Source: architecture.md#Status Flow diagram]
- [Source: architecture.md#WebSocket Message Schema — pipeline.step]
- [Source: architecture.md#C2 — BMad Master workflow tracking]
- [Source: prd.md#FR17 — bmm-workflow-status.yaml]
- [Source: prd.md#NFR4 — WebSocket updates within 2 seconds]
- [Source: prd.md#NFR22 — bmm-workflow-status.yaml consistent on hook failure]
- [Source: prd.md#NFR32 — stateless and idempotent]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
