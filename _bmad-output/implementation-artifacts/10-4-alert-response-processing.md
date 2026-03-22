# Story 10.4: Alert-to-Execution — User Response Processing

Status: ready-for-dev

## Story

As the system,
I want user responses to alerts to be processed through Source of Truth with contradiction checking before updating specs,
so that user decisions are safely integrated into the specification base.

## Acceptance Criteria

**Given** a user responds to an alert (deadlock escalation)
**When** the response is received
**Then** it is routed to the Source of Truth agent [FR28a1]
**And** Source of Truth cross-references the response against ALL existing spec content [FR28a1]
**And** if contradiction detected: Source of Truth creates a new solicitation showing old spec, new response, and asking which wins — /specs/ is NOT updated until resolved [FR28a2]
**And** if no contradiction: Source of Truth proceeds to update /specs/ [FR28a3]
**And** Source of Truth generates an impact report from its own spec update

## Tasks / Subtasks

- [ ] Task 1: Implement alert response routing to Source of Truth (AC: #1)
  - [ ] Handle `user.alert_response` WebSocket message: `{ type: "user.alert_response", data: { concern_id, decision } }`
  - [ ] Route the user's decision to Source of Truth via `agentToAgent` protocol
  - [ ] Include full context: concern ID, user's decision text, all agent positions from the concern
  - [ ] Source of Truth's event-driven loop processes the response on next cycle

- [ ] Task 2: Implement contradiction cross-reference (AC: #2)
  - [ ] Source of Truth receives the user response
  - [ ] Cross-reference the response content against ALL existing spec files in `/specs/`
  - [ ] Use the spec-index (`.system/spec-index.json`) to search for conflicting statements
  - [ ] Check for: direct contradictions, implicit contradictions, scope overlaps
  - [ ] Contradiction detection must be thorough — never silently overwrite conflicting specs [FR11f]

- [ ] Task 3: Implement contradiction solicitation (AC: #3)
  - [ ] If contradiction detected, create a new solicitation:
    ```json
    {
      "agent": "source-of-truth",
      "question": "Your response contradicts existing spec content",
      "context": "You said: '{user response}'. But specs/{file}.md §{section} says: '{existing content}'. Which should win?",
      "priority": "HIGH"
    }
    ```
  - [ ] Do NOT update `/specs/` until the contradiction is resolved
  - [ ] The original concern stays in "escalated" status until contradiction is resolved
  - [ ] Log the contradiction detection event

- [ ] Task 4: Implement spec update on no contradiction (AC: #4)
  - [ ] If no contradiction found, Source of Truth updates the relevant spec file in `/specs/`
  - [ ] Update content based on the user's decision
  - [ ] Re-compute SHA-256 hash and update `.system/spec-index.json`
  - [ ] Log the spec change in `.system/change-log.json`
  - [ ] Mark the originating concern as "resolved" in the blackboard
  - [ ] Log resolution in `.system/blackboard/resolved-archive.json` [FR11h]

- [ ] Task 5: Implement impact report generation from spec update (AC: #5)
  - [ ] After updating `/specs/`, Source of Truth generates an impact report
  - [ ] Impact report contains: affected stories, new requirements, recommended actions [FR7]
  - [ ] Send impact report to BMad Master via `agentToAgent` protocol
  - [ ] This triggers the injected story creation flow (Story 10.5)

- [ ] Task 6: Implement contradiction resolution flow (AC: #3)
  - [ ] When user responds to the contradiction solicitation:
    - "New wins": update spec with user response, log old content in resolved archive
    - "Old wins": keep existing spec, discard user response, resolve original concern differently
    - "Both wrong" / custom: apply user's revised answer, cross-reference again
  - [ ] All contradiction resolutions logged in Resolved Archive [FR11h]
  - [ ] After resolution, proceed with spec update and impact report

- [ ] Task 7: Write tests for alert response processing
  - [ ] Test response routing to Source of Truth
  - [ ] Test contradiction detection (true positive and true negative)
  - [ ] Test contradiction solicitation creation
  - [ ] Test spec update on no contradiction
  - [ ] Test impact report generation
  - [ ] Test contradiction resolution flow (new wins, old wins)

## Dev Notes

- This is the Alert-to-Execution flow from architecture.md, specifically the Source of Truth processing phase.
- Source of Truth (C1) is the sole writer to `/specs/` [FR11c]. User edits go through Source of Truth.
- Contradiction checking is a core safety mechanism — the system must never silently overwrite conflicting spec content [FR11d, FR11e, FR11f].
- All contradiction resolutions are logged in the Resolved Archive [FR11h].
- The impact report generated after spec update triggers BMad Master to re-plan (Story 10.5).
- The alert-to-execution flow: Deadlock -> Alert Panel -> User Response -> Source of Truth (this story) -> BMad Master (Story 10.5) -> New Stories -> Dev -> QA -> Merge -> QA Guardian re-test.
- Cross-referencing uses the spec-index built in Story 1.4, with the proactive analysis capabilities from Story 2.4.

### Project Structure Notes

- Spec updates in `/specs/*.md`
- Spec index in `.system/spec-index.json`
- Change log in `.system/change-log.json`
- Resolved archive in `.system/blackboard/resolved-archive.json`
- Impact reports sent via `agentToAgent` (not persisted separately)

### References

- [Source: architecture.md#Data Flow — Alert-to-Execution Flow]
- [Source: architecture.md#C1 — Source of Truth contradiction guard]
- [Source: architecture.md#WebSocket Message Schema — user.alert_response]
- [Source: prd.md#FR28a1 — cross-reference user response before applying]
- [Source: prd.md#FR28a2 — contradiction creates new solicitation]
- [Source: prd.md#FR28a3 — no contradiction proceeds to update specs]
- [Source: prd.md#FR11d-FR11f — contradiction guard rules]
- [Source: prd.md#FR11h — contradiction resolutions logged in Resolved Archive]
- [Source: prd.md#Alert-to-Execution Flow]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
