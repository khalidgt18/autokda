# Story 9.2: Drift Detection & Deliberation Escalation

Status: ready-for-dev

## Story

As the system,
I want the QA Guardian to detect drift and raise it as a concern on the blackboard,
so that spec-to-reality deviations are tracked through the deliberation process.

## Acceptance Criteria

**Given** the QA Guardian detects a difference between running software and spec intent
**When** drift is confirmed
**Then** it raises a concern on the blackboard with: description, evidence (screenshots, measurements, DB results), and priority [FR53]
**And** the concern includes spec citations from Source of Truth
**And** confidence map scores are lowered for affected sections
**And** the concern enters the standard lifecycle (open -> investigating -> ...)

## Tasks / Subtasks

- [ ] Task 1: Implement drift classification (AC: #1)
  - [ ] Define drift types: behavioral (feature works differently than spec), missing (feature absent), extra (feature present but not in spec), performance (meets functional spec but not performance)
  - [ ] Classify drift severity: HIGH (core functionality deviated), MED (secondary feature), LOW (cosmetic/minor)
  - [ ] Map drift severity to concern priority: HIGH/MED/LOW

- [ ] Task 2: Implement concern creation for drift (AC: #1, #2)
  - [ ] When drift is confirmed, create a new concern on the blackboard
  - [ ] Concern format follows `.system/blackboard/concerns.json` schema:
    ```json
    {
      "id": "C-{next}",
      "priority": "{HIGH|MED|LOW}",
      "status": "open",
      "title": "{drift description}",
      "created": "{timestamp}",
      "positions": [{
        "agent": "qa-guardian",
        "posted": "{timestamp}",
        "position": "{detailed drift description with evidence}",
        "evidence": ["{screenshot paths}", "{measurement data}"]
      }]
    }
    ```
  - [ ] Assign unique concern ID (increment from last ID in concerns.json)
  - [ ] Append to `.system/blackboard/concerns.json`

- [ ] Task 3: Request and include spec citations (AC: #2)
  - [ ] Query Source of Truth for the spec sections relevant to the drifted feature
  - [ ] Include spec citation in the concern: "specs/{file}.md section {heading} states: '{quote}'"
  - [ ] Spec citations provide the ground truth for the deliberation process
  - [ ] If Source of Truth responds, add its position to the concern automatically

- [ ] Task 4: Update confidence map on drift (AC: #3)
  - [ ] Lower confidence scores for affected spec sections
  - [ ] Severity mapping: HIGH drift -> confidence drops to 0-20%, MED -> drops by 30-50%, LOW -> drops by 10-20%
  - [ ] Update `last_tested` timestamp and add evidence reference
  - [ ] Emit blackboard confidence update WebSocket event

- [ ] Task 5: Ensure concern lifecycle compliance (AC: #4)
  - [ ] New concern enters at "open" status
  - [ ] Log lifecycle event: `{ from: null, to: "open", at: timestamp }`
  - [ ] Concern follows the standard lifecycle from Epic 4: open -> investigating -> consensus/deadlock
  - [ ] Concerns cannot regress [FR26b]
  - [ ] Emit blackboard concern WebSocket event: `{ type: "blackboard.concern", data: { concern_id, status, agent, position } }`

- [ ] Task 6: Write tests for drift detection and escalation
  - [ ] Test drift classification by type and severity
  - [ ] Test concern creation with correct schema
  - [ ] Test confidence map score reduction
  - [ ] Test concern lifecycle compliance
  - [ ] Test WebSocket event emission

## Dev Notes

- Drift detection is a core responsibility of QA Guardian (C3) [FR53].
- The blackboard concern lifecycle is defined in Epic 4 (Story 4.3): open -> investigating -> consensus -> resolved, or -> deadlock -> escalated -> resolved [FR26a].
- Concerns only move forward, never regress [FR26b].
- Each permanent agent can post positions to concerns asynchronously [FR26c].
- When QA Guardian creates a drift concern, Source of Truth and BMad Master will independently read it and contribute their positions.
- Consensus triggers automatic action (e.g., BMad Master creates a fix story) [FR26d].
- Deadlock triggers user solicitation via alert panel [FR26e].
- The confidence map drives test prioritization — lowering confidence for drifted areas ensures they get re-tested sooner [FR25d].

### Project Structure Notes

- Concerns in `.system/blackboard/concerns.json`
- Confidence map in `.system/blackboard/confidence-map.json`
- Drift evidence in `.system/evidence/` (shared with assertion loop evidence)

### References

- [Source: architecture.md#C3 — QA Guardian drift detection]
- [Source: architecture.md#C4 — Shared Blackboard, Open Concerns schema]
- [Source: architecture.md#C4 — Concern lifecycle]
- [Source: prd.md#FR53 — detect drift and raise in deliberation loop]
- [Source: prd.md#FR26 — any permanent agent can create a concern]
- [Source: prd.md#FR26a — concerns follow strict lifecycle]
- [Source: prd.md#FR26b — concerns cannot regress]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
