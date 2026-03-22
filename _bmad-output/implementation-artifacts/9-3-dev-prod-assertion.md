# Story 9.3: Dev & Prod Environment Assertion

Status: ready-for-dev

## Story

As a user,
I want the assertion loop to validate both dev and prod environments,
so that I know both environments match spec intent.

## Acceptance Criteria

**Given** dev and prod environment URLs are configured
**When** the assertion loop runs
**Then** it tests against both dev and prod environments [FR54]
**And** results are tracked separately per environment
**And** prod-specific drift (deployment issues, environment differences) is detected and reported

## Tasks / Subtasks

- [ ] Task 1: Implement multi-environment configuration (AC: #1)
  - [ ] Read dev and prod environment URLs from `.system/config.json` (configured in Story 1.5)
  - [ ] Support multiple environments: dev, staging (optional), prod
  - [ ] Each environment has: base URL, database connection (if applicable), API base URL
  - [ ] Handle environments that are not yet configured: skip with warning, don't error

- [ ] Task 2: Implement per-environment test execution (AC: #1)
  - [ ] Extend the assertion loop (Story 9.1) to run tests against each configured environment
  - [ ] For each spec section test:
    - Execute against dev environment
    - Execute against prod environment (if configured)
  - [ ] Use the same test logic but parameterized by environment base URL
  - [ ] Handle environment-specific differences (e.g., test data availability)

- [ ] Task 3: Implement per-environment result tracking (AC: #2)
  - [ ] Confidence map entries track results per environment:
    ```json
    {
      "section": "...",
      "environments": {
        "dev": { "confidence": 85, "last_tested": "...", "evidence_refs": [...] },
        "prod": { "confidence": 72, "last_tested": "...", "evidence_refs": [...] }
      }
    }
    ```
  - [ ] Overall section confidence is the minimum of all environment scores
  - [ ] Dashboard can filter confidence map by environment

- [ ] Task 4: Implement prod-specific drift detection (AC: #3)
  - [ ] Compare dev vs prod behavior for the same spec requirements
  - [ ] Detect prod-specific issues:
    - Feature works in dev but not prod (deployment issue)
    - Different behavior between environments (config difference)
    - Performance difference between environments
  - [ ] Classify prod drift separately from spec drift: "prod-divergence" vs "spec-drift"
  - [ ] Create concerns for prod-specific issues with appropriate priority

- [ ] Task 5: Implement environment health monitoring (AC: #1)
  - [ ] Before running assertion tests, verify environment is accessible (health check)
  - [ ] Handle environment downtime: skip tests, note in results, don't lower confidence
  - [ ] Track environment availability history
  - [ ] Create solicitation if an environment is unreachable for extended period

- [ ] Task 6: Write tests for multi-environment assertion
  - [ ] Test per-environment test execution with mock environments
  - [ ] Test per-environment result tracking in confidence map
  - [ ] Test prod-specific drift detection (dev works, prod doesn't)
  - [ ] Test environment health check and graceful degradation

## Dev Notes

- QA Guardian (C3) asserts against both dev and prod environments [FR54].
- Environment configuration comes from the Config tab (Story 1.5), stored in `.system/config.json` under environments section.
- The confidence map may need to be extended to track per-environment scores. The base schema in architecture.md shows a single score per section — extending to per-environment is an implementation decision.
- Prod testing happens after deployments (triggered by GitHub Actions, Story 8.5) and during regular assertion cycles.
- Prod-specific drift could indicate deployment issues, environment configuration mismatches, or data differences.
- QA Guardian uses the same OpenClaw capabilities for prod testing as dev testing: browser automation, DB queries, API calls [FR55].
- Network access to prod environment must be configured in the QA Guardian container.

### Project Structure Notes

- Environment config in `.system/config.json` under `environments` key
- Per-environment evidence in `.system/evidence/qag-run-{cycle}-{env}.json`
- Confidence map extended with environment dimension in `.system/blackboard/confidence-map.json`

### References

- [Source: architecture.md#C3 — QA Guardian asserts against dev and prod]
- [Source: architecture.md#C4 — Shared Blackboard, Confidence Map schema]
- [Source: prd.md#FR54 — assert against dev and prod environments]
- [Source: prd.md#FR52 — continuously compare running software against spec]
- [Source: prd.md#FR101 — Config tab dev/prod environment details]
- [Source: prd.md#Journey 4 — Continuous Assertion + Spec Drift]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
