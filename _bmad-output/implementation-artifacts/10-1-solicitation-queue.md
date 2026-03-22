# Story 10.1: Solicitation Queue — Non-Blocking Question System

Status: ready-for-dev

## Story

As a user,
I want questions from the system to queue without blocking any workflow,
so that the system stays productive regardless of my availability.

## Acceptance Criteria

**Given** any agent or the deliberation loop has a question for the user
**When** a solicitation is created
**Then** it is queued in `.system/solicitations/pending.json` [FR56]
**And** the system continues productive work on other tasks while solicitations are pending [FR57]
**And** the solicitation contains: asking agent, question text, context, priority (HIGH/MED/LOW), timestamp [FR98]
**And** if the system made a best-effort decision while waiting, it is noted on the solicitation [FR98]
**And** solicitations are displayed in the persistent solicitation bar [FR97]

## Tasks / Subtasks

- [ ] Task 1: Define solicitation data schema (AC: #3, #4)
  - [ ] Define the solicitation JSON schema:
    ```json
    {
      "id": "S-{next}",
      "agent": "source-of-truth|bmad-master|qa-guardian|system",
      "question": "text of the question",
      "context": "why this question is being asked",
      "priority": "HIGH|MED|LOW",
      "timestamp": "ISO-8601",
      "status": "pending|answered|dismissed|deferred",
      "best_effort_decision": null | {
        "decision": "description",
        "confidence": 72,
        "timestamp": "ISO-8601"
      },
      "deliberation_context": null | {
        "concern_id": "C-12",
        "positions": [...]
      }
    }
    ```

- [ ] Task 2: Implement solicitation creation API (AC: #1, #3)
  - [ ] Create a solicitation service module that any agent can call
  - [ ] Accept: agent name, question, context, priority
  - [ ] Assign unique solicitation ID (increment from last ID)
  - [ ] Write to `.system/solicitations/pending.json` (append to array)
  - [ ] Use file locking for concurrent access from multiple agents
  - [ ] Emit WebSocket event: `{ type: "solicitation.new", data: { id, agent, question, priority, context } }`

- [ ] Task 3: Implement non-blocking behavior (AC: #2)
  - [ ] After creating a solicitation, the calling agent continues its event-driven loop
  - [ ] No agent waits synchronously for a solicitation response
  - [ ] BMad Master continues processing other stories in the execution queue
  - [ ] Source of Truth continues heartbeat monitoring and spec analysis
  - [ ] QA Guardian continues assertion testing in other areas

- [ ] Task 4: Implement best-effort decision notation (AC: #4)
  - [ ] When an agent makes a best-effort decision while a related solicitation is pending:
    - Update the solicitation's `best_effort_decision` field
    - Log the decision to `.system/yolo-decisions.json`
  - [ ] Best-effort decisions include: what was decided, confidence level, reasoning
  - [ ] Dashboard shows best-effort indicator on the solicitation

- [ ] Task 5: Implement solicitation bar WebSocket feed (AC: #5)
  - [ ] Emit `solicitation.new` WebSocket events when solicitations are created
  - [ ] Emit updates when solicitations change status
  - [ ] Dashboard receives events and updates the solicitation bar in real-time
  - [ ] Sort solicitations by priority (HIGH first), then by timestamp (oldest first)

- [ ] Task 6: Implement solicitation persistence and recovery (AC: #1)
  - [ ] Solicitations persist in `.system/solicitations/pending.json`
  - [ ] On system restart, pending solicitations are loaded and re-displayed
  - [ ] Solicitation state is included in system snapshot for stop/resume
  - [ ] Handle file corruption: validate JSON on read, rebuild from logs if needed

- [ ] Task 7: Write tests for solicitation queue
  - [ ] Test solicitation creation with all required fields
  - [ ] Test concurrent solicitation creation from multiple agents
  - [ ] Test non-blocking behavior (agent continues after creating solicitation)
  - [ ] Test best-effort decision notation
  - [ ] Test WebSocket event emission
  - [ ] Test persistence and recovery

## Dev Notes

- Non-blocking solicitation is a core design principle of AutoKDA [FR56, FR57]. The system never waits for the user.
- Solicitations come from multiple sources: agents needing clarification, deliberation deadlocks, verification ambiguity, missing configuration.
- The solicitation bar is a persistent UI element across all dashboard views (defined in UX design).
- Solicitation priority levels: HIGH (blocking decision needed), MED (helpful but system can work around it), LOW (informational query).
- The solicitation bar shows the highest-priority pending solicitation inline, with overflow for additional items.
- YOLO mode auto-decision (Story 10.3) interacts with this — pending solicitations may get auto-decided after timeout.
- File-level locking is needed because multiple agents (running in different containers) may create solicitations simultaneously.

### Project Structure Notes

- `.system/solicitations/pending.json` — array of pending solicitations
- `.system/solicitations/resolved.json` — array of resolved solicitations
- Solicitation service module accessible by all permanent agents

### References

- [Source: architecture.md#C9 — Admin Dashboard, Solicitation Bar]
- [Source: architecture.md#WebSocket Message Schema — solicitation.new, solicitation.resolved]
- [Source: architecture.md#Data Flow — Query Flow, solicitation path]
- [Source: prd.md#FR56 — queue questions without blocking workflow]
- [Source: prd.md#FR57 — continue productive work while solicitations pending]
- [Source: prd.md#FR97 — persistent solicitation bar]
- [Source: prd.md#FR98 — solicitation metadata]
- [Source: ux-design.md#SolicitationBar — UI specification]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
