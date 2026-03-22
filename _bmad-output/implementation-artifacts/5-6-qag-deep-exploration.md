# Story 5.6: QA Guardian — Deep Exploration Testing

Status: ready-for-dev

## Story

As the system,
I want the QA Guardian to run deep exploration testing when idle,
so that edge cases, stress scenarios, and feature combinations are tested beyond what specs explicitly require.

## Acceptance Criteria

**Given** the QA Guardian has no higher-priority work (no new merges, no urgent concerns)
**When** it enters its idle cycle
**Then** it runs deep exploration testing: edge cases not in specs, stress tests, feature combinations, different user roles, unexplored paths [FR22f]
**And** reduces token usage by extending intervals between test cycles when system is stable
**And** findings from exploration testing are posted to the blackboard with evidence

## Tasks / Subtasks

- [ ] Task 1: Implement exploration test planner (AC: #1)
  - [ ] 1.1 Create `src/agents/qa-guardian/exploration-tester.js`
  - [ ] 1.2 Generate exploration test ideas using LLM reasoning:
    - Edge cases: boundary values, empty inputs, maximum lengths, special characters
    - Stress tests: rapid actions, concurrent operations, large data sets
    - Feature combinations: multi-feature workflows not in specs
    - User roles: different permission levels, unauthenticated access
    - Unexplored paths: UI elements not covered by spec-driven tests
  - [ ] 1.3 Prioritize exploration ideas by potential impact
  - [ ] 1.4 Track which explorations have been run to avoid repetition

- [ ] Task 2: Execute exploration tests (AC: #1)
  - [ ] 2.1 Use same OpenClaw capabilities as regular testing (browser, DB, API)
  - [ ] 2.2 Run each exploration test with evidence capture
  - [ ] 2.3 Evaluate results: expected behavior, unexpected behavior, errors, crashes
  - [ ] 2.4 Classify findings: bug, unexpected behavior, potential issue, acceptable

- [ ] Task 3: Adaptive interval management (AC: #2)
  - [ ] 3.1 When system is stable (high overall confidence, no regressions, no concerns):
    - Extend intervals between exploration cycles
    - Reduce token consumption
  - [ ] 3.2 When system is unstable (low confidence, active concerns):
    - Exploration testing yields to higher-priority validation
  - [ ] 3.3 Configurable minimum and maximum intervals

- [ ] Task 4: Post findings to blackboard (AC: #3)
  - [ ] 4.1 Post interesting findings as concerns on blackboard
  - [ ] 4.2 Include evidence: screenshots, error traces, reproduction steps
  - [ ] 4.3 Set appropriate priority: bugs = HIGH, unexpected behavior = MED, observations = LOW
  - [ ] 4.4 Tag findings as "exploration" to distinguish from spec-driven testing

- [ ] Task 5: Write tests
  - [ ] 5.1 Test exploration idea generation produces diverse test cases
  - [ ] 5.2 Test adaptive interval: extends when system is stable
  - [ ] 5.3 Test exploration findings posted with proper evidence
  - [ ] 5.4 Test exploration yields to higher-priority work

## Dev Notes

- Deep exploration is the QA Guardian's lowest-priority activity — it only runs when there's nothing else to do (architecture.md#C3 event loop: last step before sleep).
- This is where the QA Guardian goes beyond specs — finding issues that specs don't explicitly require testing for.
- Token usage management is important: exploration can consume significant tokens if unconstrained. The adaptive interval system prevents waste.
- Exploration findings may lead to new spec requirements — if the user agrees an exploration finding is important, it becomes a spec update via Source of Truth.
- The exploration tester should maintain a log of past explorations to avoid repeating the same tests.

### Project Structure Notes

- Create: `src/agents/qa-guardian/exploration-tester.js`
- Write: `.system/evidence/` — exploration test evidence
- Write: `.system/blackboard/concerns.json` — exploration findings
- Read: `.system/blackboard/confidence-map.json` — for stability assessment

### References

- [Source: architecture.md#C3 — deep exploration testing when idle: edge cases, stress tests, feature combinations]
- [Source: prd.md#FR22f — run deep exploration testing when idle]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
