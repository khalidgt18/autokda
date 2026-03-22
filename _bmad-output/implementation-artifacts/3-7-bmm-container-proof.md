# Story 3.7: BMad Master — Container Proof & Lifecycle Control

Status: ready-for-dev

## Story

As the system,
I want every ephemeral container to log its full reasoning chain and submit proof before it can be freed,
so that there is a complete audit trail and no work advances without evidence.

## Acceptance Criteria

**Given** an ephemeral container is executing its assigned work
**When** the container operates
**Then** it logs full reasoning chain: prompts, thinking, tool calls, file operations, and git diffs [FR31]
**And** logs are persisted to `.system/containers/history/{id}.json` after termination
**And** the container must submit proof of completion to BMad Master: git diffs, test output, screenshots, artifact hashes [FR32]
**And** containers cannot self-terminate — only BMad Master can free a container [FR33]
**And** proof format varies by persona but submission is mandatory (CR7)

## Tasks / Subtasks

- [ ] Task 1: Implement reasoning chain logger (AC: #1, #2)
  - [ ] 1.1 Create `src/agents/bmad-master/reasoning-logger.js`
  - [ ] 1.2 Capture from container via `sessions_send`: prompts received, thinking/reasoning steps, tool calls with inputs/outputs, file read/write operations, git commands and diffs
  - [ ] 1.3 Stream reasoning to `.system/containers/active/{id}.json` during execution
  - [ ] 1.4 On termination, move to `.system/containers/history/{id}.json`
  - [ ] 1.5 Emit `container.reasoning` WebSocket events for live dashboard streaming

- [ ] Task 2: Implement proof submission protocol (AC: #3, #5)
  - [ ] 2.1 Create `src/agents/bmad-master/proof-handler.js`
  - [ ] 2.2 Define proof schemas per persona:
    - Dev: git diffs, test output, files created/modified, commit hashes
    - Analyst: project brief artifact, source citations
    - PM: PRD artifact, requirement traceability
    - Architect: architecture document, decision records
    - SM: epic/story files, dependency graph
  - [ ] 2.3 Receive proof via `agentToAgent` from container
  - [ ] 2.4 Validate proof completeness (mandatory fields present)
  - [ ] 2.5 Store proof artifacts in `.system/evidence/`

- [ ] Task 3: Implement lifecycle control (AC: #4)
  - [ ] 3.1 Containers cannot call self-terminate — enforce via OpenClaw config
  - [ ] 3.2 Only BMad Master can issue termination command
  - [ ] 3.3 Termination flow: proof received -> validated -> BMad Master decides (approve/reject) -> terminate
  - [ ] 3.4 Handle hung containers: configurable timeout, force-terminate if exceeded
  - [ ] 3.5 Update container state to "terminated" with outcome (approved/rejected/timed-out)

- [ ] Task 4: Persist container history (AC: #2)
  - [ ] 4.1 On termination, consolidate active container state + reasoning log into history entry
  - [ ] 4.2 History entry includes: full reasoning chain, proof artifacts, outcome, duration, tokens consumed
  - [ ] 4.3 Remove from `.system/containers/active/`, write to `.system/containers/history/`
  - [ ] 4.4 Emit `container.terminated` WebSocket event

- [ ] Task 5: Write tests
  - [ ] 5.1 Test reasoning chain captures all event types
  - [ ] 5.2 Test proof validation rejects incomplete submissions
  - [ ] 5.3 Test container cannot self-terminate
  - [ ] 5.4 Test history persistence after termination
  - [ ] 5.5 Test hung container force-termination

## Dev Notes

- Container reasoning persistence is critical for the Historical Reasoning feature (Epic 14, FR114): "Container reasoning persisted after termination."
- The reasoning log is what populates the Detail Drawer (FR83) in the dashboard — live streaming during execution, historical load after termination.
- Proof format varies by persona but submission is always mandatory — this is Consistency Rule CR7 from architecture.md.
- WebSocket events: `container.reasoning` (live stream), `container.terminated` (lifecycle end) — defined in architecture.md#APIDesign.
- Container state schema (architecture.md#DataModel): `{ id, persona, story, branch, model_tier, status, started_at, tokens_consumed, last_checkpoint, reasoning_log }`.

### Project Structure Notes

- Create: `src/agents/bmad-master/reasoning-logger.js`
- Create: `src/agents/bmad-master/proof-handler.js`
- Write: `.system/containers/active/{id}.json` — live state
- Write: `.system/containers/history/{id}.json` — persisted after termination
- Write: `.system/evidence/` — proof artifacts

### References

- [Source: architecture.md#C5 — container lifecycle: reasoning persisted, proof submitted, only BMM frees]
- [Source: architecture.md#DataModel — container state schema]
- [Source: architecture.md#APIDesign — container.reasoning, container.terminated WebSocket messages]
- [Source: prd.md#FR31 — log full reasoning chain]
- [Source: prd.md#FR32 — every container must submit proof of completion]
- [Source: prd.md#FR33 — containers cannot self-terminate]
- [Source: prd.md#FR114 — container reasoning persisted after termination]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
