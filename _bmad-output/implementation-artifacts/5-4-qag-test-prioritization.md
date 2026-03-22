# Story 5.4: QA Guardian — Test Prioritization & QA Verifier Instruction

Status: ready-for-dev

## Story

As the system,
I want the QA Guardian to prioritize testing and instruct ephemeral QA Verifiers,
so that the most critical areas are tested first and QA Verifiers focus on the right things.

## Acceptance Criteria

**Given** the QA Guardian is running and stories are being developed
**When** it evaluates what to test next
**Then** it prioritizes based on story priority and injected story urgency [FR22a]
**And** it can instruct ephemeral QA Verifiers with: focus areas, critical edge cases, and retest priorities after fixes [FR22b]
**And** instructions are sent via `agentToAgent` protocol

## Tasks / Subtasks

- [ ] Task 1: Implement test priority engine (AC: #1)
  - [ ] 1.1 Create `src/agents/qa-guardian/priority-engine.js`
  - [ ] 1.2 Priority factors:
    1. Story priority (from story frontmatter)
    2. Injected story urgency (higher priority for alert-driven stories)
    3. Confidence map scores (lowest confidence first, from Story 4.2)
    4. Time since last test (decay schedule)
    5. Recent changes (newly merged code)
  - [ ] 1.3 Output: ordered list of test targets with priority scores
  - [ ] 1.4 Update priority queue when new stories merge or confidence changes

- [ ] Task 2: Implement QA Verifier instruction system (AC: #2, #3)
  - [ ] 2.1 Create `src/agents/qa-guardian/verifier-instructor.js`
  - [ ] 2.2 Generate instruction packages for QA Verifiers:
    ```json
    {
      "story_id": "story-2.1",
      "focus_areas": ["checkout flow", "multi-jurisdiction tax"],
      "critical_edge_cases": [
        "Empty cart checkout attempt",
        "Multi-state shipping address"
      ],
      "retest_priorities": [
        { "area": "tax display", "reason": "Previously failed, fix merged" }
      ],
      "known_issues": ["Story 3.1 dependency not yet merged — skip payment gateway tests"]
    }
    ```
  - [ ] 2.3 Send instructions via `agentToAgent` to QA Verifier containers
  - [ ] 2.4 Instructions complement (don't replace) the spec citations from Source of Truth

- [ ] Task 3: Integrate with QA Guardian event loop
  - [ ] 3.1 Priority evaluation runs at the start of each QA Guardian loop iteration
  - [ ] 3.2 When BMad Master spins up a QA Verifier, QA Guardian sends instructions
  - [ ] 3.3 After QA Verifier results, QA Guardian updates priorities for next cycle

- [ ] Task 4: Write tests
  - [ ] 4.1 Test priority ordering: injected stories rank highest
  - [ ] 4.2 Test priority ordering: lowest confidence areas rank high
  - [ ] 4.3 Test instruction generation includes focus areas and edge cases
  - [ ] 4.4 Test instruction delivery via agentToAgent

## Dev Notes

- QA Guardian instructs QA Verifiers but does not spin them up — BMad Master handles container lifecycle (Story 3.1).
- The QA Verifier receives two inputs: spec citations from Source of Truth and instructions from QA Guardian. Both inform its testing.
- Priority is dynamic — it changes as stories merge, confidence scores update, and new concerns arise.
- Injected stories (from alert responses, FR28f) get elevated priority because they fix active issues.
- The priority engine uses the confidence map (Story 4.2) as a primary input.

### Project Structure Notes

- Create: `src/agents/qa-guardian/priority-engine.js`
- Create: `src/agents/qa-guardian/verifier-instructor.js`
- Read: `.system/blackboard/confidence-map.json` — for priority calculations
- Read: `docs/stories/*.md` — for story priority and injected status

### References

- [Source: architecture.md#C3 — prioritize: lowest confidence first, instruct QA Verifiers]
- [Source: prd.md#FR22a — prioritize testing based on story priority]
- [Source: prd.md#FR22b — instruct ephemeral QA Verifiers]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
