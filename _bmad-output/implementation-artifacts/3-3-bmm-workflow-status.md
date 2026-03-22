# Story 3.3: BMad Master — Workflow Status Tracking

Status: ready-for-dev

## Story

As a user,
I want the BMad Master to track workflow progress in a structured status file,
so that the dashboard and other agents can read the current state of all pipelines.

## Acceptance Criteria

**Given** the BMad Master is orchestrating BMAD phases and managing containers
**When** any workflow state changes (container started, step completed, phase transition)
**Then** BMad Master updates `bmm-workflow-status.yaml` with: current phase, active containers, step completion status, and timestamps [FR17]
**And** the status file is consistently updated even if the status hook fails (idempotent writes) [NFR22]
**And** status changes emit WebSocket events to the dashboard [NFR4]
**And** status updates propagate to dashboard within 2 seconds [NFR4]

## Tasks / Subtasks

- [ ] Task 1: Define workflow status YAML schema (AC: #1)
  - [ ] 1.1 Create initial `bmm-workflow-status.yaml` schema:
    ```yaml
    current_phase: implementation
    phases:
      analysis:
        status: completed
        started_at: "2026-03-21T10:00:00Z"
        completed_at: "2026-03-21T10:15:00Z"
        container_id: container-analyst-001
      planning:
        status: completed
        started_at: "2026-03-21T10:15:30Z"
        completed_at: "2026-03-21T10:45:00Z"
        container_id: container-pm-001
      solutioning:
        status: completed
        containers: [container-architect-001, container-sm-001]
      implementation:
        status: active
        active_stories: [story-2.1, story-3.1]
    active_containers:
      - id: container-dev-001
        persona: dev
        story: story-2.1
        branch: story/2.1
        status: executing
        started_at: "2026-03-21T11:00:00Z"
    execution_queue:
      - story-4.1
      - story-4.2
    last_updated: "2026-03-21T11:05:00Z"
    ```

- [ ] Task 2: Implement status writer (AC: #1, #2)
  - [ ] 2.1 Create `src/agents/bmad-master/status-tracker.js`
  - [ ] 2.2 Implement `updatePhase()`, `updateContainer()`, `updateQueue()` methods
  - [ ] 2.3 Use idempotent writes: read-modify-write with atomic file operations
  - [ ] 2.4 Handle write failures gracefully — retry once, log error, continue

- [ ] Task 3: Emit WebSocket events on status changes (AC: #3, #4)
  - [ ] 3.1 After each status file write, emit WebSocket event via `sessions_send`
  - [ ] 3.2 Event type: `pipeline.step` with data: `{ pipeline_id, step, status, timestamp }`
  - [ ] 3.3 Measure and verify propagation time < 2 seconds

- [ ] Task 4: Integrate with phase orchestrator and container manager
  - [ ] 4.1 Hook into phase transitions (Story 3.2) to update phase status
  - [ ] 4.2 Hook into container lifecycle (Story 3.1) to update active containers
  - [ ] 4.3 Update execution queue when stories are added/completed

- [ ] Task 5: Write tests
  - [ ] 5.1 Test status YAML reflects correct phase after transition
  - [ ] 5.2 Test active containers list updates on start/stop
  - [ ] 5.3 Test idempotent writes — same update applied twice has same result
  - [ ] 5.4 Test WebSocket event emitted on status change

## Dev Notes

- `bmm-workflow-status.yaml` lives at project root (architecture.md#DataModel directory tree).
- This is the primary source of truth for pipeline state — the dashboard reads it for Story Board Kanban view (FR105) and Timeline (FR104).
- The Status Sync Hook (C8, ~100-200 LOC) is a Lobster post-step hook that also writes to this file. Both BMad Master and the hook write to the same file — coordinate via atomic writes.
- WebSocket message schema: `{ type: "pipeline.step", data: { pipeline_id, step, status, timestamp } }` (architecture.md#APIDesign).
- YAML format is required (not JSON) — consistent with BMAD V6 conventions.

### Project Structure Notes

- Create: `src/agents/bmad-master/status-tracker.js`
- Write: `bmm-workflow-status.yaml` — project root
- Emit: WebSocket events via `sessions_send`

### References

- [Source: architecture.md#C2 — track workflow via bmm-workflow-status.yaml]
- [Source: architecture.md#C8 — Status Sync Hook updates same file]
- [Source: architecture.md#APIDesign — pipeline.step WebSocket message schema]
- [Source: prd.md#FR17 — track workflow progress via bmm-workflow-status.yaml]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
