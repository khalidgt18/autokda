# Story 14.5: Coverage Map Report

Status: ready-for-dev

## Story

As a user,
I want a coverage map linking spec requirements to stories to code to verification evidence to E2E results,
so that I can trace any requirement from specification through to validated implementation.

## Acceptance Criteria

**Given** the system has built and verified stories
**When** the coverage map report is generated
**Then** it links: spec requirements -> stories -> code changes -> QA Verifier evidence -> E2E assertion results [FR119]
**And** gaps are highlighted (requirements with no story, stories with no verification, etc.)

## Tasks / Subtasks

- [ ] Task 1: Design coverage map data model (AC: #1)
  - [ ] 1.1 Create `src/types/coverageMap.ts`
  - [ ] 1.2 Define coverage chain: `{ spec_section, stories[], code_changes[], verification_evidence[], e2e_results[], status }`
  - [ ] 1.3 Status values: fully-covered, partially-covered, no-verification, no-story, no-code
  - [ ] 1.4 Each link includes: source reference, target reference, link type, timestamp

- [ ] Task 2: Implement coverage map generator service (AC: #1)
  - [ ] 2.1 Create `src/services/coverageMapGenerator.ts`
  - [ ] 2.2 Read spec sections from `.system/spec-index.json` (heading-based index)
  - [ ] 2.3 Link to stories via `spec_sections` field in story frontmatter
  - [ ] 2.4 Link stories to code changes via git branch history (story branch -> commits -> file diffs)
  - [ ] 2.5 Link stories to QA Verifier evidence via `.system/evidence/` directory (matched by story ID)
  - [ ] 2.6 Link to E2E assertion results from QA Guardian confidence data
  - [ ] 2.7 Generate complete coverage chain for each spec section

- [ ] Task 3: Implement gap detection (AC: #2)
  - [ ] 3.1 Identify spec sections with no linked stories -> "no-story" gap
  - [ ] 3.2 Identify stories with no verification runs -> "no-verification" gap
  - [ ] 3.3 Identify stories with no code changes -> "no-code" gap
  - [ ] 3.4 Identify spec sections with stories but no E2E results -> "partial" gap
  - [ ] 3.5 Calculate overall coverage percentage

- [ ] Task 4: Create coverage map report UI (AC: #1, #2)
  - [ ] 4.1 Create `src/components/views/reports/CoverageMapReport.tsx`
  - [ ] 4.2 Table layout: columns for Spec Section, Stories, Code, Verification, E2E, Status
  - [ ] 4.3 Each cell shows count and clickable links to the relevant items
  - [ ] 4.4 Status column: color-coded badge (green=fully-covered, amber=partial, red=gap)
  - [ ] 4.5 Sortable by status (gaps first) or by spec file order
  - [ ] 4.6 Summary row at top: "X of Y sections fully covered ({Z}%)"

- [ ] Task 5: Highlight gaps visually (AC: #2)
  - [ ] 5.1 Rows with gaps: Red-500/10 background tint
  - [ ] 5.2 Gap cells: Red-500 "Missing" text with warning icon
  - [ ] 5.3 Filter toggle: "Show gaps only" to focus on uncovered areas
  - [ ] 5.4 Export button: generate coverage report as Markdown file

- [ ] Task 6: Integrate with dashboard
  - [ ] 6.1 Add Coverage Map Report as accessible from a "Reports" section or button in the Confidence Map view
  - [ ] 6.2 Report generation triggered on demand (not real-time — too expensive)
  - [ ] 6.3 Cache generated report, show "Last generated: {timestamp}" with [Regenerate] button

## Dev Notes

- **Data sources:** Spec index (`.system/spec-index.json`), story frontmatter (`/docs/stories/*.md`), git history (`git log --branches`), evidence directory (`.system/evidence/`), confidence map (`.system/blackboard/confidence-map.json`).
- **Report generation is expensive:** It reads from multiple sources and correlates data. Should be triggered on-demand, not continuously generated. Cache the result.
- **Git integration:** To link stories to code changes, query git history for the story branch: `git log story/{id} --oneline`.

### Project Structure Notes

- Create `src/types/coverageMap.ts`
- Create `src/services/coverageMapGenerator.ts`
- Create `src/components/views/reports/CoverageMapReport.tsx`

### References

- [Source: architecture.md#DataModel — spec-index.json, story frontmatter, evidence directory]
- [Source: architecture.md#C1 — Source of Truth, spec indexing]
- [Source: prd.md#FR119]
- [Source: prd.md#FR11b — spec coverage vs implementation coverage]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
