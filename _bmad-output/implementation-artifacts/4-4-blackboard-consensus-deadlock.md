# Story 4.4: Blackboard — Consensus & Deadlock Resolution

Status: ready-for-dev

## Story

As the system,
I want consensus to trigger automatic action and deadlock to escalate to the user,
so that concerns always resolve and never stall indefinitely.

## Acceptance Criteria

**Given** a concern is in `investigating` status with positions from all three agents
**When** all three agents agree
**Then** the concern transitions to `consensus` and automatic action is taken: BMad Master creates a corrective story or Source of Truth updates specs [FR26d]
**And** the concern transitions to `resolved` with linked actions

**Given** a concern is in `investigating` status and agents cannot agree
**When** deadlock is determined
**Then** the concern transitions to `deadlock` then `escalated` [FR26e]
**And** the user is solicited via the alert panel with full context from all three agents
**And** the solicitation includes: Source of Truth citations, QA Guardian evidence, BMad Master analysis

## Tasks / Subtasks

- [ ] Task 1: Implement consensus detection (AC: #1, #2)
  - [ ] 1.1 Create `src/lib/consensus-engine.js`
  - [ ] 1.2 After each new position, evaluate if all three agents agree
  - [ ] 1.3 Agreement criteria: all agents' positions recommend the same action category (e.g., "fix code", "update spec", "no action needed")
  - [ ] 1.4 On consensus: transition concern to `consensus` status

- [ ] Task 2: Trigger automatic action on consensus (AC: #1, #2)
  - [ ] 2.1 Determine action type from consensus: create corrective story, update spec, or other
  - [ ] 2.2 If "create story": BMad Master creates new story in `/docs/stories/`, tagged with concern ID
  - [ ] 2.3 If "update spec": Source of Truth updates the relevant spec file
  - [ ] 2.4 Link action to concern: `linked_actions: [{ type: "story_created", ref: "story-8.1" }]`
  - [ ] 2.5 Transition concern to `resolved`

- [ ] Task 3: Implement deadlock detection (AC: #3)
  - [ ] 3.1 Detect deadlock conditions: all three agents have posted but positions conflict
  - [ ] 3.2 Time-based deadlock: configurable timeout after last position if no consensus
  - [ ] 3.3 Transition concern: `investigating` -> `deadlock` -> `escalated` (two-step, both logged)

- [ ] Task 4: Escalate deadlocked concerns to user (AC: #3, #4, #5)
  - [ ] 4.1 On escalation, create alert in `.system/solicitations/pending.json` with type "deadlock_alert"
  - [ ] 4.2 Alert includes full context from all three agents:
    - Source of Truth: spec citations and interpretation
    - QA Guardian: test evidence, screenshots, observations
    - BMad Master: feasibility analysis, impact assessment
  - [ ] 4.3 Emit `alert.deadlock` WebSocket event for Alert Panel UI
  - [ ] 4.4 When user responds, transition concern to `resolved` with user's decision

- [ ] Task 5: Write tests
  - [ ] 5.1 Test consensus detection when all agents agree
  - [ ] 5.2 Test automatic story creation on consensus
  - [ ] 5.3 Test deadlock detection when agents disagree
  - [ ] 5.4 Test escalation includes all three agents' context
  - [ ] 5.5 Test user response resolves escalated concern
  - [ ] 5.6 Test time-based deadlock trigger

## Dev Notes

- Consensus and deadlock are the resolution mechanisms for the blackboard deliberation system. Every concern must eventually resolve — there's no "stuck" state.
- The Alert Panel UI (FR93-FR96, Epic 12 Story 12.4) displays escalated concerns. This story implements the backend logic.
- Stories created from consensus are NOT tagged as "injected" — they come from deliberation, not user alerts. Stories from deadlock resolution (user decision) may be tagged injected.
- The consensus engine needs to be smart about what constitutes "agreement" — exact wording won't match, but the recommended action category should.
- WebSocket event: `{ type: "alert.deadlock", data: { concern_id, positions: [...], evidence: [...] } }` (architecture.md#APIDesign).

### Project Structure Notes

- Create: `src/lib/consensus-engine.js`
- Modify: `src/lib/concerns.js` — integrate consensus/deadlock detection
- Write: `.system/solicitations/pending.json` — deadlock alerts
- Emit: WebSocket `alert.deadlock` events

### References

- [Source: architecture.md#C4 — consensus triggers automatic action, deadlock escalates to user]
- [Source: architecture.md#APIDesign — alert.deadlock WebSocket message schema]
- [Source: prd.md#FR26d — consensus triggers automatic action]
- [Source: prd.md#FR26e — deadlock escalates to user via alert panel]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
