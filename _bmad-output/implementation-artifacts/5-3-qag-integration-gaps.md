# Story 5.3: QA Guardian — Integration Gap & Cross-Feature Detection

Status: ready-for-dev

## Story

As a user,
I want the QA Guardian to detect integration gaps, cross-feature inconsistencies, and emergent behavior,
so that system-level issues are found that individual story testing would miss.

## Acceptance Criteria

**Given** the QA Guardian has tested multiple feature areas
**When** it performs cross-feature analysis
**Then** it detects integration gaps (features that work in isolation but fail together) [FR20]
**And** detects cross-feature inconsistencies (conflicting behaviors across features)
**And** detects emergent behavior (unexpected system-level effects)
**And** posts findings to the blackboard as concerns with evidence

## Tasks / Subtasks

- [ ] Task 1: Implement integration gap detector (AC: #1)
  - [ ] 1.1 Create `src/agents/qa-guardian/integration-analyzer.js`
  - [ ] 1.2 After individual feature testing, run cross-feature test scenarios
  - [ ] 1.3 Test feature combinations: e.g., user login + cart + checkout flow end-to-end
  - [ ] 1.4 Identify failures that only appear when features interact
  - [ ] 1.5 Capture evidence: screenshots, error logs, state at failure point

- [ ] Task 2: Detect cross-feature inconsistencies (AC: #2)
  - [ ] 2.1 Compare behavior patterns across features for consistency
  - [ ] 2.2 Examples: pagination behaves differently in different views, error messages use different formats, date formats inconsistent
  - [ ] 2.3 Compare against spec expectations from citations

- [ ] Task 3: Detect emergent behavior (AC: #3)
  - [ ] 3.1 Monitor for unexpected system effects
  - [ ] 3.2 Examples: performance degradation under multi-feature load, state leaks between features, unexpected side effects
  - [ ] 3.3 Document emergent behavior with evidence

- [ ] Task 4: Post findings to blackboard (AC: #4)
  - [ ] 4.1 Create concerns for each finding using concern lifecycle (Story 4.3)
  - [ ] 4.2 Include evidence: screenshots, test logs, reproduction steps
  - [ ] 4.3 Set priority based on severity: user-facing failures = HIGH, inconsistencies = MED, cosmetic = LOW
  - [ ] 4.4 Link to affected spec sections and stories

- [ ] Task 5: Write tests
  - [ ] 5.1 Test integration gap detection with mock feature interaction failure
  - [ ] 5.2 Test cross-feature inconsistency detection
  - [ ] 5.3 Test concern creation with proper evidence and priority
  - [ ] 5.4 Test blackboard post format matches concern schema

## Dev Notes

- This is the highest-value QA Guardian capability — it catches issues that per-story QA Verifier testing misses.
- Integration testing uses the same OpenClaw capabilities (browser, DB, API) but tests across feature boundaries.
- The QA Guardian should maintain a map of feature interactions to systematically test combinations.
- Findings create blackboard concerns that enter the deliberation lifecycle (Story 4.3, 4.4).
- Cross-feature analysis runs after individual feature validation in the QA Guardian event loop.

### Project Structure Notes

- Create: `src/agents/qa-guardian/integration-analyzer.js`
- Use: `src/agents/qa-guardian/validator.js` — reuse testing capabilities
- Write: `.system/blackboard/concerns.json` — via concerns module
- Write: `.system/evidence/` — integration test evidence

### References

- [Source: architecture.md#C3 — detect integration gaps and cross-feature inconsistencies]
- [Source: prd.md#FR20 — detect integration gaps and cross-feature inconsistencies]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
