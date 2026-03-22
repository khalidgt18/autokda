# Story 6.4: QA Verifier — Structured Evidence Report

Status: ready-for-dev

## Story

As the BMad Master,
I want the QA Verifier to submit a structured evidence report with pass/fail per use case,
so that I have clear, traceable evidence to make approve/reject decisions.

## Acceptance Criteria

**Given** the QA Verifier has completed testing all use cases
**When** it submits its report
**Then** the report contains: pass/fail per use case with proof artifacts [FR43]
**And** proof artifacts include: screenshots, browser interaction logs, DB query results, API responses
**And** each use case result links to the specific spec citation it validates
**And** evidence is stored in `.system/evidence/` for later review

## Tasks / Subtasks

- [ ] Task 1: Define evidence report schema (AC: #1, #3)
  - [ ] Define the report JSON schema:
    ```
    {
      story_id, container_id, timestamp,
      summary: { total, passed, failed, skipped },
      use_cases: [{
        id, spec_citation: { file, section, paragraph },
        status: "pass"|"fail"|"skipped",
        evidence: { screenshots: [], db_results: [], api_responses: [], browser_logs: [] },
        failure_reason: null|string,
        skip_reason: null|string
      }]
    }
    ```
  - [ ] Store schema definition for validation

- [ ] Task 2: Implement evidence report compilation (AC: #1, #2)
  - [ ] After all use cases are tested, compile results from the per-use-case tracking (Story 6.3)
  - [ ] Aggregate all proof artifacts per use case: screenshots, browser interaction logs, DB query results, API responses
  - [ ] Calculate summary statistics (total, passed, failed, skipped)
  - [ ] Generate the structured evidence report JSON

- [ ] Task 3: Implement evidence persistence (AC: #4)
  - [ ] Write the evidence report to `.system/evidence/{story-id}-report.json`
  - [ ] Ensure all referenced artifact files (screenshots, etc.) are already stored in `.system/evidence/`
  - [ ] Create a manifest of all evidence files for the story
  - [ ] Evidence must be accessible for dashboard display (Story 13.5) and historical review (Story 14.3)

- [ ] Task 4: Implement report submission to BMad Master (AC: #1)
  - [ ] Submit the evidence report to BMad Master via `agentToAgent` protocol
  - [ ] Message format: `{ type: "verification_report", story_id, container_id, report_path, summary }`
  - [ ] Include inline summary so BMad Master can make quick approve/reject without reading full report
  - [ ] Emit `container.status` WebSocket event with status "report-submitted"

- [ ] Task 5: Implement spec citation linking (AC: #3)
  - [ ] Each use case result must reference the exact spec citation from the verification checklist
  - [ ] Include file path, section heading, paragraph text in the link
  - [ ] Enable traceability: spec citation -> test result -> evidence artifact

- [ ] Task 6: Write tests for evidence report generation
  - [ ] Test report schema validation (complete, partial, edge cases)
  - [ ] Test artifact aggregation from multiple evidence sources
  - [ ] Test report submission via agentToAgent protocol
  - [ ] Test evidence file persistence and manifest generation

## Dev Notes

- The evidence report is the final output of the QA Verifier container before it can be terminated by BMad Master.
- Report submission uses `agentToAgent` protocol (proof submission from ephemeral containers to BMad Master) [NFR33].
- Evidence storage path: `.system/evidence/` with subdirectories for screenshots, db-results, api-responses.
- The report feeds into Story 6.6 (BMad Master approve/reject decision).
- Evidence must persist after container termination for dashboard viewing (FR108, Story 13.5).
- Container reasoning is also persisted separately (FR31, FR114) in `.system/containers/history/`.
- The WebSocket event `container.status` notifies the dashboard in real-time [NFR4].

### Project Structure Notes

- `.system/evidence/{story-id}-report.json` — the structured evidence report
- `.system/evidence/{story-id}-manifest.json` — list of all evidence files for the story
- `.system/evidence/screenshots/{story-id}/` — screenshot artifacts
- `.system/evidence/db-results/{story-id}/` — database query result artifacts
- `.system/evidence/api-responses/{story-id}/` — API response artifacts

### References

- [Source: architecture.md#C6 — QA Verifier]
- [Source: architecture.md#C7 — Verification Gate Protocol]
- [Source: architecture.md#API Design — agentToAgent for proof submission]
- [Source: architecture.md#WebSocket Message Schema — container.status]
- [Source: prd.md#FR43 — structured evidence report]
- [Source: prd.md#FR108 — Verification Evidence view in dashboard]
- [Source: prd.md#Container Lifecycle step 9]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
