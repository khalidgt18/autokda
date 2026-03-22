# Story 2.6: Source of Truth — User Response Contradiction Guard

Status: ready-for-dev

## Story

As a user,
I want the Source of Truth agent to check my responses against existing specs before applying changes,
so that I never accidentally create contradictions in my specifications.

## Acceptance Criteria

**Given** a user response arrives (from solicitation or alert) that should update /specs/
**When** the Source of Truth agent processes the response
**Then** it cross-references the response against ALL existing spec content [FR11d]
**And** if a contradiction is found, it creates a new solicitation showing: the user's new response, the conflicting existing spec (file, section, paragraph), and asking which takes priority [FR11e]
**And** /specs/ is NOT updated until the user resolves the contradiction [FR11f]
**And** if no contradiction is found, the Source of Truth proceeds to update /specs/

## Tasks / Subtasks

- [ ] Task 1: Implement cross-reference check (AC: #1)
  - [ ] 1.1 Create `src/agents/source-of-truth/contradiction-guard.js`
  - [ ] 1.2 When a user response arrives that would update /specs/, extract the proposed content change
  - [ ] 1.3 Search ALL spec files for content that relates to the same topic/concept
  - [ ] 1.4 Use LLM reasoning to determine if the proposed change contradicts existing content

- [ ] Task 2: Handle contradiction found (AC: #2, #3)
  - [ ] 2.1 If contradiction detected, create a new solicitation with:
    - User's new response text
    - Conflicting existing spec: file, section, paragraph text, line numbers
    - Question: "Which should take priority? Your new response or the existing spec?"
  - [ ] 2.2 Set priority to HIGH for contradiction solicitations
  - [ ] 2.3 Block the spec update until user resolves (do NOT write to /specs/)

- [ ] Task 3: Handle no contradiction (AC: #4)
  - [ ] 3.1 If no contradiction found, proceed to update the relevant spec file
  - [ ] 3.2 Write changes atomically (temp file + rename)
  - [ ] 3.3 Re-index the changed file in spec-index.json
  - [ ] 3.4 Generate impact report for the change (reuse Story 2.2 logic)

- [ ] Task 4: Wire into solicitation response flow
  - [ ] 4.1 Hook into the solicitation response handler (when user answers a solicitation)
  - [ ] 4.2 Intercept responses that would modify /specs/
  - [ ] 4.3 Route through contradiction guard before applying

- [ ] Task 5: Write tests
  - [ ] 5.1 Test response with no contradiction — spec updated
  - [ ] 5.2 Test response contradicting existing spec — new solicitation created, spec NOT updated
  - [ ] 5.3 Test contradiction solicitation includes both sides with citations
  - [ ] 5.4 Test resolution flow: user resolves contradiction, winning version applied

## Dev Notes

- This implements the "contradiction guard" from architecture.md#C1: "before applying user responses to /specs/, cross-reference against all existing spec content."
- The guard must check ALL spec files, not just the file being modified — contradictions often span files.
- This is a critical safety feature: "Never silently overwrite conflicting spec content" (FR11f).
- The cross-reference uses the LLM (Opus tier) for semantic comparison — simple text matching is insufficient for detecting conceptual contradictions.
- Flow: user response -> contradiction guard -> (no conflict) -> update /specs/ -> re-index -> impact report; or (conflict) -> new solicitation -> wait for resolution.

### Project Structure Notes

- Create: `src/agents/source-of-truth/contradiction-guard.js`
- Modify: solicitation response handler to route through guard
- Read: `specs/**/*.md` — all spec files for cross-reference
- Write: `specs/*.md` — only after guard approves

### References

- [Source: architecture.md#C1 — contradiction guard before applying user responses]
- [Source: architecture.md#DataFlow — alert-to-execution flow: cross-reference before applying]
- [Source: prd.md#FR11d — cross-reference user response against ALL existing spec content]
- [Source: prd.md#FR11e — flag contradiction between user response and existing spec]
- [Source: prd.md#FR11f — never silently overwrite conflicting spec content]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
