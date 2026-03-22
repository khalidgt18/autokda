# Story 10.2: Solicitation Response — Answer, Dismiss, Defer

Status: ready-for-dev

## Story

As a user,
I want to answer, dismiss, or defer solicitations directly from the solicitation bar,
so that I can manage questions at my own pace.

## Acceptance Criteria

**Given** pending solicitations are displayed in the solicitation bar
**When** the user interacts with a solicitation
**Then** "Answer" opens an inline text input [FR58]
**And** "Defer" moves the solicitation to the back of the queue
**And** "Dismiss" archives without answering (confirmation required in Supervised mode) [FR99]
**And** answers propagate to the requesting agent, triggering appropriate follow-up actions [FR59]
**And** resolved solicitations are moved to `.system/solicitations/resolved.json`

## Tasks / Subtasks

- [ ] Task 1: Implement answer action handler (AC: #1, #4)
  - [ ] Handle `user.solicitation_response` WebSocket message from dashboard: `{ type: "user.solicitation_response", data: { id, answer } }`
  - [ ] Validate solicitation ID exists in pending queue
  - [ ] Record the answer with timestamp
  - [ ] Route the answer to the requesting agent via `agentToAgent` protocol
  - [ ] Move solicitation from `pending.json` to `resolved.json` with status "answered"
  - [ ] Emit `solicitation.resolved` WebSocket event: `{ type: "solicitation.resolved", data: { id, answer, propagated_to } }`

- [ ] Task 2: Implement defer action handler (AC: #2)
  - [ ] Handle defer action from dashboard
  - [ ] Move the solicitation to the back of the pending queue (update position/sort order)
  - [ ] Do not change priority — deferred HIGH priority stays HIGH
  - [ ] Update timestamp to track when it was deferred
  - [ ] Emit WebSocket update to dashboard to reflect new queue order

- [ ] Task 3: Implement dismiss action handler (AC: #3)
  - [ ] Handle dismiss action from dashboard
  - [ ] In Supervised mode: require confirmation dialog before dismissing
  - [ ] Archive the solicitation to `resolved.json` with status "dismissed"
  - [ ] If a best-effort decision was made, it becomes the final decision
  - [ ] Notify the requesting agent that the solicitation was dismissed (agent proceeds with best-effort or default)

- [ ] Task 4: Implement answer propagation to agents (AC: #4)
  - [ ] Route answers to the correct agent based on solicitation's `agent` field
  - [ ] Source of Truth: answer may trigger spec updates (Story 10.4)
  - [ ] BMad Master: answer may unblock a pending decision or change priorities
  - [ ] QA Guardian: answer may clarify testing expectations
  - [ ] System/wizard: answer may provide configuration (environment details, etc.)
  - [ ] Agent's event-driven loop picks up the answer on next cycle

- [ ] Task 5: Implement resolved solicitation archiving (AC: #5)
  - [ ] Move resolved solicitations from `pending.json` to `resolved.json`
  - [ ] Resolved solicitation includes: original question, answer (if answered), resolution type, timestamps
  - [ ] Maintain resolved history for audit trail
  - [ ] Resolved solicitations are viewable in dashboard Timeline view

- [ ] Task 6: Write tests for solicitation response handling
  - [ ] Test answer action: validate propagation to correct agent
  - [ ] Test defer action: solicitation moves to back of queue
  - [ ] Test dismiss action: confirmation in Supervised mode, no confirmation in YOLO
  - [ ] Test resolved solicitation archiving
  - [ ] Test WebSocket event emission for all actions

## Dev Notes

- The solicitation bar is a persistent UI element defined in UX design. This story implements the backend handler for user interactions.
- Dashboard sends WebSocket messages to the Gateway, which routes them to the appropriate handler.
- Answer propagation uses `agentToAgent` protocol to route to the requesting agent [NFR33].
- In Supervised mode, dismissing a solicitation requires confirmation because the system may be waiting for the answer [FR99].
- Resolved solicitations contribute to the audit trail (FR118, Story 14.2).
- The solicitation bar shows the highest-priority pending solicitation inline. After resolution, the next highest-priority solicitation takes its place.
- YOLO mode auto-decision (Story 10.3) can also resolve solicitations — the response handler must handle both user-initiated and auto-initiated resolutions.

### Project Structure Notes

- `.system/solicitations/pending.json` — pending solicitation queue (modified)
- `.system/solicitations/resolved.json` — resolved solicitation archive (appended)
- WebSocket message handlers for `user.solicitation_response`

### References

- [Source: architecture.md#WebSocket Message Schema — user.solicitation_response, solicitation.resolved]
- [Source: architecture.md#C9 — Admin Dashboard, Solicitation Bar]
- [Source: prd.md#FR58 — user can answer solicitations at any time]
- [Source: prd.md#FR59 — answers propagate to requesting agent]
- [Source: prd.md#FR99 — user can answer, dismiss, or defer]
- [Source: prd.md#FR97 — persistent solicitation bar]
- [Source: ux-design.md#SolicitationBar — Answer/Defer/Dismiss actions]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
