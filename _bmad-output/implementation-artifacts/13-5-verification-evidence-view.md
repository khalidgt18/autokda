# Story 13.5: Verification Evidence View

Status: ready-for-dev

## Story

As a user,
I want to browse QA Verifier run results with screenshots, logs, and pass/fail per use case,
so that I can inspect the evidence behind every verification decision.

## Acceptance Criteria

**Given** the Verification Evidence view tab is selected
**When** the view renders
**Then** it displays QA Verifier runs listed chronologically (most recent first) [FR108]
**And** each run shows: story, timestamp, overall verdict, use case count
**And** each use case is expandable: result, duration, screenshots (thumbnails, click to lightbox), DB query results (table format), API responses (code blocks), browser interaction logs
**And** spec citation links per use case (click opens spec in left panel)
**And** failed use cases show expected vs actual with deviation highlighted
**And** filter by story, result (pass/fail), date range

## Tasks / Subtasks

- [ ] Task 1: Create VerificationEvidenceView component (AC: #1)
  - [ ] 1.1 Create `src/components/views/VerificationEvidenceView.tsx`
  - [ ] 1.2 Header: "VERIFICATION EVIDENCE" with [Filter by story] dropdown
  - [ ] 1.3 List layout: runs sorted chronologically, newest first
  - [ ] 1.4 Subscribe to store for evidence data from `.system/evidence/` directory

- [ ] Task 2: Implement run summary cards (AC: #2)
  - [ ] 2.1 Create `src/components/views/evidence/RunCard.tsx`
  - [ ] 2.2 Header: "RUN #{id} — Story {story_id} — {date}" in 16px/24px semibold
  - [ ] 2.3 Verdict: PASS (Emerald-500 badge) or FAIL (Red-500 badge) with use case count (e.g., "7/7 use cases")
  - [ ] 2.4 Card styling: Grey-900 bg, 1px Grey-700 border, rounded-lg, padding 16px

- [ ] Task 3: Implement expandable use case details (AC: #3)
  - [ ] 3.1 Create `src/components/views/evidence/UseCaseDetail.tsx`
  - [ ] 3.2 Each use case as a collapsible card within the run card
  - [ ] 3.3 Collapsed: use case title, result badge (PASS/FAIL), duration
  - [ ] 3.4 Expanded: screenshots as thumbnails (80px height, click to lightbox), DB query results as compact table (Grey-800 bg), API responses as JetBrains Mono code blocks, browser interaction logs as chronological list
  - [ ] 3.5 Result badges: PASS=Emerald-500, FAIL=Red-500, with 12px semibold text

- [ ] Task 4: Implement spec citation links (AC: #4)
  - [ ] 4.1 Each use case shows linked spec citation
  - [ ] 4.2 Displayed as clickable link: "Spec: {file} §{section}" in Teal-500 text
  - [ ] 4.3 Click opens the spec file in the left panel spec viewer, scrolled to the cited section

- [ ] Task 5: Implement failure detail with deviation highlighting (AC: #5)
  - [ ] 5.1 Failed use cases show "Expected" and "Actual" sections side by side
  - [ ] 5.2 Expected: spec requirement text (Grey-50 on Green-900/20 bg)
  - [ ] 5.3 Actual: observed behavior text (Grey-50 on Red-900/20 bg)
  - [ ] 5.4 Deviation highlighted: bold text or yellow background on specific differing elements

- [ ] Task 6: Implement filters (AC: #6)
  - [ ] 6.1 Create `src/components/views/evidence/EvidenceFilter.tsx`
  - [ ] 6.2 Filter by story: dropdown of all story IDs
  - [ ] 6.3 Filter by result: PASS only, FAIL only, All
  - [ ] 6.4 Date range picker
  - [ ] 6.5 Active filters shown as removable pills

## Dev Notes

- **Data source:** Evidence data from `.system/evidence/` directory. Run results, screenshots, DB results, API responses stored as structured JSON. Screenshots as image files in `.system/evidence/screenshots/`.
- **Screenshot display:** Thumbnails fetched via HTTP endpoint or base64 from WebSocket. Lightbox reuses `ScreenshotLightbox` from Story 11.6.
- **Accessibility:** Screenshot thumbnails must have alt text generated from use case description (e.g., "Screenshot: Login page after submitting valid credentials") per UX15.
- **Evidence comes from QA Verifier containers.** See architecture.md C6 and C7 for the Verification Gate Protocol.

### UX DESIGN DETAILS

- **Run cards:** Grey-900 bg, 1px Grey-700 border, rounded-lg, padding 16px (UX7)
- **Use case cards:** Nested within run cards, Grey-800 bg, 1px Grey-700 border, rounded-md, padding 12px
- **Result badges:** Filled pills, 12px semibold. PASS=Emerald-500, FAIL=Red-500
- **Duration text:** 12px/16px Inter, Grey-400
- **Screenshot thumbnails:** 80px height, rounded-md, cursor pointer
- **DB results table:** Compact table, Grey-800 bg, Grey-700 borders, 12px/16px JetBrains Mono
- **API responses:** Code blocks, JetBrains Mono 12px/16px, Grey-800 bg, rounded-md, padding 8px
- **Spec citation links:** Teal-500 (#14B8A6) text, underline on hover
- **Expected/Actual:** Side-by-side layout on wide screens, stacked on narrow. Green-900/20 bg for expected, Red-900/20 bg for actual.
- **Typography:** Run header 16px/24px Inter semibold, use case title 14px/20px Inter

### Project Structure Notes

- Create `src/components/views/VerificationEvidenceView.tsx`
- Create `src/components/views/evidence/RunCard.tsx`
- Create `src/components/views/evidence/UseCaseDetail.tsx`
- Create `src/components/views/evidence/EvidenceFilter.tsx`
- Create `src/stores/evidenceStore.ts`

### References

- [Source: architecture.md#C6 — QA Verifier]
- [Source: architecture.md#C7 — Verification Gate Protocol]
- [Source: architecture.md#C9 — Secondary Views, Verification Evidence View]
- [Source: prd.md#FR108]
- [Source: ux-design.md#VerificationEvidenceView]
- [Source: ux-design.md#ComponentTokens — Cards, Badges/Pills]
- [Source: ux-design.md#Accessibility — Image evidence alt text]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
