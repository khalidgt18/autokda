# Story 12.1: Confidence Map View

Status: ready-for-dev

## Story

As a user,
I want a visual heatmap of every spec section with its confidence score,
so that I can see at a glance which areas of the system are well-validated and which need attention.

## Acceptance Criteria

**Given** the Confidence Map view tab is selected
**When** the view renders
**Then** it displays a heatmap of every spec section with its score (0-100%) [FR92a, FR25e]
**And** color gradient: green >80%, yellow 50-80%, red <50%, grey with diagonal stripe for NOT TESTED [FR92b]
**And** layout: each spec file as a labeled row, sections as rectangular cells within each row
**And** overall system confidence score (weighted average) displayed prominently at top-right (24px font) with progress bar [FR92e]
**And** untested sections listed in a dedicated "Untested Sections" sidebar (250px, right side) [FR92d]
**And** clicking any cell opens a slide-over panel showing: section name, score, last test date, QA Guardian evidence, Source of Truth citation, linked stories, confidence history sparkline, linked concerns [FR92c]
**And** confidence score changes animate: number counter transition (500ms), background color crossfade (500ms)

## Tasks / Subtasks

- [ ] Task 1: Create ConfidenceMapView component (AC: #1, #3)
  - [ ] 1.1 Create `src/components/views/ConfidenceMapView.tsx`
  - [ ] 1.2 Subscribe to Zustand store for confidence map data from WebSocket (`blackboard.confidence` events)
  - [ ] 1.3 Layout: full view area with heatmap grid on left, untested sidebar on right

- [ ] Task 2: Implement heatmap grid (AC: #1, #2, #3)
  - [ ] 2.1 Create `src/components/views/confidence/HeatmapGrid.tsx`
  - [ ] 2.2 Each spec file rendered as a labeled row (file name left-aligned, Inter 14px semibold)
  - [ ] 2.3 Sections rendered as rectangular cells within each row
  - [ ] 2.4 Cell content: section heading (e.g., "§1.1") and score percentage
  - [ ] 2.5 Cell color: green-500 to green-300 (>80%), yellow-500 to yellow-300 (50-80%), red-500 to red-300 (<50%), grey-200 with CSS diagonal stripe pattern (NOT TESTED)
  - [ ] 2.6 Cell styling: padding 8px, rounded-md, border Grey-700, cursor pointer

- [ ] Task 3: Implement overall confidence score display (AC: #4)
  - [ ] 3.1 Create `src/components/views/confidence/OverallScore.tsx`
  - [ ] 3.2 Position top-right of view
  - [ ] 3.3 Score text: 24px/32px display font (Inter semibold)
  - [ ] 3.4 Horizontal progress bar below score, same color gradient as cells
  - [ ] 3.5 Read `overall_confidence` from confidence-map.json data

- [ ] Task 4: Implement untested sections sidebar (AC: #5)
  - [ ] 4.1 Create `src/components/views/confidence/UntestedSidebar.tsx`
  - [ ] 4.2 Right side, 250px fixed width
  - [ ] 4.3 Header: "Untested Sections" in 16px/24px semibold
  - [ ] 4.4 List sections grouped by file, each showing file name and section heading
  - [ ] 4.5 Grey-striped indicator icon next to each entry
  - [ ] 4.6 Read `untested_count` and filter sections with status "NOT TESTED"

- [ ] Task 5: Implement cell drill-down slide-over (AC: #6)
  - [ ] 5.1 Create `src/components/views/confidence/SectionDrillDown.tsx`
  - [ ] 5.2 Slide-over panel from right (400px width, Grey-800 bg)
  - [ ] 5.3 Content: section name, current score with color, last test date
  - [ ] 5.4 QA Guardian evidence: screenshots (thumbnails, click to lightbox), measurements
  - [ ] 5.5 Source of Truth citation: spec file path, section, paragraph text
  - [ ] 5.6 Linked stories: list of story IDs that implement this section (clickable to Story Board)
  - [ ] 5.7 Confidence history: sparkline chart showing score over time (use Recharts or SVG)
  - [ ] 5.8 Linked concerns: open or resolved concerns related to this section

- [ ] Task 6: Implement score change animations (AC: #7)
  - [ ] 6.1 Number counter transition: animate from old value to new value over 500ms
  - [ ] 6.2 Background color crossfade: CSS transition on background-color, 500ms duration
  - [ ] 6.3 Trigger on `blackboard.confidence` WebSocket updates
  - [ ] 6.4 Respect `prefers-reduced-motion`: skip animations when enabled

## Dev Notes

- **Data source:** Confidence map data from `.system/blackboard/confidence-map.json` via WebSocket `blackboard.confidence` events. Structure per architecture.md: `sections[]` with `spec_file`, `section`, `heading_path`, `confidence`, `status`, `last_tested`, `evidence_refs`, `linked_stories`, `decay_next_retest`.
- **Sparkline chart:** Use Recharts (lightweight) for the confidence history sparkline in the drill-down panel.
- **Diagonal stripe pattern:** CSS background pattern for NOT TESTED cells: `background: repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(156,163,175,0.3) 5px, rgba(156,163,175,0.3) 10px)` on Grey-200 base.

### UX DESIGN DETAILS

- **Color gradient (UX4, FR92b):**
  - >80%: green-500 (#10B981) to green-300 (#6EE7B7) range
  - 50-80%: yellow-500 (#F59E0B) to yellow-300 (#FCD34D) range
  - <50%: red-500 (#EF4444) to red-300 (#FCA5A5) range
  - NOT TESTED: grey-200 (#E5E7EB) with diagonal stripe pattern
- **Overall score:** 24px/32px display font, top-right, weighted average. Progress bar uses same gradient.
- **Score change animation:** Number counter 500ms, background crossfade 500ms (UX animation specs)
- **Drill-down panel:** Slide-over from right, 400px width, Grey-800 (#1F2937) background, Grey-700 border
- **Untested sidebar:** 250px width, right side, Grey-900 bg
- **Typography:** File labels 14px/20px Inter semibold, cell scores 12px/16px Inter, overall score 24px/32px Inter semibold
- **Confidence map updates within 2 seconds of backend change (NFR27a)**
- **Reduced motion (UX16):** Number and color transitions instant when reduced motion preferred

### Project Structure Notes

- Create `src/components/views/ConfidenceMapView.tsx`
- Create `src/components/views/confidence/HeatmapGrid.tsx`
- Create `src/components/views/confidence/OverallScore.tsx`
- Create `src/components/views/confidence/UntestedSidebar.tsx`
- Create `src/components/views/confidence/SectionDrillDown.tsx`
- Create `src/stores/confidenceStore.ts`

### References

- [Source: architecture.md#C4 — Shared Blackboard, Confidence Map]
- [Source: prd.md#FR25e, FR92a, FR92b, FR92c, FR92d, FR92e]
- [Source: ux-design.md#ConfidenceMapView]
- [Source: ux-design.md#ColorPalette]
- [Source: ux-design.md#AnimationSpecifications — Confidence score transition]
- [Source: ux-design.md#TechnologyRecommendations — Recharts]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
