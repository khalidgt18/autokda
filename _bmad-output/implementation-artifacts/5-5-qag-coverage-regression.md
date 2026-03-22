# Story 5.5: QA Guardian — Coverage Gap & Regression Tracking

Status: ready-for-dev

## Story

As a user,
I want the QA Guardian to monitor test coverage gaps and track regressions,
so that I know which spec sections lack validation and when merges break existing functionality.

## Acceptance Criteria

**Given** the QA Guardian has been testing the system over time
**When** it runs coverage and regression analysis
**Then** it identifies spec sections with no validation [FR22c]
**And** detects when a new merge breaks something that previously worked [FR22d]
**And** maintains living test knowledge: which areas are flaky, solid, or need deeper testing [FR22e]
**And** coverage gaps and regressions are posted to the blackboard or reported via confidence map updates

## Tasks / Subtasks

- [ ] Task 1: Implement coverage gap detection (AC: #1)
  - [ ] 1.1 Create `src/agents/qa-guardian/coverage-tracker.js`
  - [ ] 1.2 Cross-reference tested areas against confidence map sections
  - [ ] 1.3 Identify sections with status "not_tested" or confidence = 0
  - [ ] 1.4 Distinguish between "never tested" and "test results expired"
  - [ ] 1.5 Report gaps via confidence map updates (set status to "not_tested")

- [ ] Task 2: Implement regression detection (AC: #2)
  - [ ] 2.1 Create `src/agents/qa-guardian/regression-detector.js`
  - [ ] 2.2 After each new merge to main, re-test previously passing areas
  - [ ] 2.3 If a previously passing test now fails: create regression finding
  - [ ] 2.4 Regression finding includes: what was working, which merge broke it, test evidence
  - [ ] 2.5 Post regression as HIGH priority concern on blackboard
  - [ ] 2.6 Update confidence map: drop score for regressed sections

- [ ] Task 3: Maintain living test knowledge (AC: #3)
  - [ ] 3.1 Create `src/agents/qa-guardian/test-knowledge.js`
  - [ ] 3.2 Track test stability per section:
    ```json
    {
      "sections": {
        "specs/business-model.md §4.3": {
          "stability": "flaky",
          "pass_rate": 0.7,
          "total_runs": 10,
          "last_5_results": ["pass", "fail", "pass", "pass", "fail"],
          "known_issues": ["Timing-dependent, fails under load"],
          "recommended_approach": "Increase wait timeout for tax calculation"
        }
      }
    }
    ```
  - [ ] 3.3 Categorize: "solid" (>95% pass rate), "flaky" (50-95%), "broken" (<50%)
  - [ ] 3.4 Persist to `.system/qa-knowledge.json`

- [ ] Task 4: Report findings (AC: #4)
  - [ ] 4.1 Coverage gaps: update confidence map with untested status
  - [ ] 4.2 Regressions: post blackboard concerns with evidence
  - [ ] 4.3 Test knowledge insights: post to blackboard during idle periods
  - [ ] 4.4 Emit WebSocket events for dashboard updates

- [ ] Task 5: Write tests
  - [ ] 5.1 Test coverage gap detection identifies untested sections
  - [ ] 5.2 Test regression detection: passing test becomes failing after merge
  - [ ] 5.3 Test stability categorization: flaky vs solid
  - [ ] 5.4 Test confidence map updates on regression

## Dev Notes

- Coverage tracking differs from Story 2.5 (spec-to-story coverage): this tracks test execution coverage, not story planning coverage.
- Regression detection is triggered by new merges to main — the QA Guardian event loop includes "check new merges" as its first step (architecture.md#C3).
- Living test knowledge (FR22e) is unique to QA Guardian — it builds up institutional knowledge about test patterns over time.
- Test knowledge persists in `.system/qa-knowledge.json` — this is a new file not in the original architecture, but follows the `.system/` pattern.
- Regressions are treated as HIGH priority concerns because they represent functionality loss.

### Project Structure Notes

- Create: `src/agents/qa-guardian/coverage-tracker.js`
- Create: `src/agents/qa-guardian/regression-detector.js`
- Create: `src/agents/qa-guardian/test-knowledge.js`
- Write: `.system/qa-knowledge.json` — living test knowledge
- Write: `.system/blackboard/confidence-map.json` — via confidence map module
- Write: `.system/blackboard/concerns.json` — via concerns module

### References

- [Source: architecture.md#C3 — monitor test coverage gaps, track regressions, maintain living test knowledge]
- [Source: prd.md#FR22c — monitor test coverage gaps]
- [Source: prd.md#FR22d — track regressions]
- [Source: prd.md#FR22e — maintain living test knowledge]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
