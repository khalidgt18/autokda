# Story 14.6: Assertion Report

Status: ready-for-dev

## Story

As a user,
I want an assertion report from the confidence map showing current confidence per spec section with evidence links,
so that I have a snapshot of system health grounded in evidence.

## Acceptance Criteria

**Given** the confidence map has data
**When** the assertion report is generated
**Then** it shows current confidence level per spec section [FR120]
**And** each section links to the evidence (QA Guardian test results, screenshots, measurements)
**And** untested sections are highlighted

## Tasks / Subtasks

- [ ] Task 1: Create assertion report generator (AC: #1)
  - [ ] 1.1 Create `src/services/assertionReportGenerator.ts`
  - [ ] 1.2 Read current confidence map from `.system/blackboard/confidence-map.json`
  - [ ] 1.3 For each section: extract confidence score, status, last_tested, evidence_refs
  - [ ] 1.4 Sort sections by confidence (lowest first to surface concerns)
  - [ ] 1.5 Calculate summary statistics: overall score, untested count, section count by confidence tier

- [ ] Task 2: Create assertion report UI (AC: #1, #2)
  - [ ] 2.1 Create `src/components/views/reports/AssertionReport.tsx`
  - [ ] 2.2 Header: "ASSERTION REPORT" with generation timestamp and overall score
  - [ ] 2.3 Table: Spec Section, Confidence, Last Tested, Evidence, Status
  - [ ] 2.4 Confidence column: percentage with color-coded badge (green >80%, amber 50-80%, red <50%, grey NOT TESTED)
  - [ ] 2.5 Last Tested column: relative timestamp with absolute on hover
  - [ ] 2.6 Evidence column: clickable links to QA Guardian test results, screenshot thumbnails, measurement data

- [ ] Task 3: Implement evidence links (AC: #2)
  - [ ] 3.1 Each section's evidence_refs mapped to clickable links
  - [ ] 3.2 QA Guardian test results: link opens in Verification Evidence view
  - [ ] 3.3 Screenshots: thumbnail with lightbox on click
  - [ ] 3.4 Measurements: inline display (e.g., "Load time: 2.1s avg over 10 runs")

- [ ] Task 4: Highlight untested sections (AC: #3)
  - [ ] 4.1 Untested sections: row background Red-500/10 tint
  - [ ] 4.2 Confidence cell shows "NOT TESTED" in Grey-400 with diagonal stripe icon
  - [ ] 4.3 Untested sections grouped at top (or togglable filter "Show untested only")
  - [ ] 4.4 Summary: "{N} sections untested out of {M} total"

- [ ] Task 5: Implement report export
  - [ ] 5.1 [Export as Markdown] button generates a Markdown file with the report content
  - [ ] 5.2 Include timestamp, overall score, section-by-section breakdown
  - [ ] 5.3 Evidence links as URLs in the Markdown

- [ ] Task 6: Integrate with dashboard
  - [ ] 6.1 Accessible from Confidence Map view via [Generate Report] button
  - [ ] 6.2 Opens as a slide-over or replaces the view content
  - [ ] 6.3 Cache generated report with "Last generated" timestamp

## Dev Notes

- **Data source:** Confidence map JSON from `.system/blackboard/confidence-map.json`. Evidence files from `.system/evidence/`. Structure per architecture.md C4.
- **Difference from Confidence Map view (Story 12.1):** The Confidence Map view is a live interactive heatmap. This Assertion Report is a point-in-time snapshot report with evidence links, designed to be exported and shared.
- **Report generation:** On-demand, not real-time. Reads current state and generates static report.

### UX DESIGN DETAILS

- **Table:** Grey-900 bg, Grey-700 borders, rounded-lg. Header row Grey-800 bg, 12px/16px semibold.
- **Confidence badges:** Same as Confidence Map: green >80%, amber 50-80%, red <50%, grey NOT TESTED. Filled pills.
- **Evidence links:** Teal-500 text, underline on hover
- **Untested rows:** Red-500/10 background tint
- **Export button:** Ghost style, Grey-300 text, download icon

### Project Structure Notes

- Create `src/services/assertionReportGenerator.ts`
- Create `src/components/views/reports/AssertionReport.tsx`

### References

- [Source: architecture.md#C4 — Confidence Map structure]
- [Source: prd.md#FR120]
- [Source: ux-design.md#ConfidenceMapView — color gradient and drill-down]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
