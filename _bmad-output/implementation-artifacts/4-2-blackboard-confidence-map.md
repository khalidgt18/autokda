# Story 4.2: Blackboard — Confidence Map

Status: ready-for-dev

## Story

As a user,
I want the blackboard to maintain a per-spec-section confidence score showing how well running software matches spec intent,
so that I can see at a glance which parts of the system are validated and which need attention.

## Acceptance Criteria

**Given** the blackboard is initialized
**When** the confidence map is accessed
**Then** `.system/blackboard/confidence-map.json` contains per-section scores (0-100%) [FR25]
**And** QA Guardian can set and update confidence scores based on test evidence [FR25a]
**And** Source of Truth can validate scores against spec citations [FR25b]
**And** untested sections are marked as `NOT TESTED` [FR25c]
**And** the confidence map drives QA Guardian test priority: lowest confidence first, untested second, re-verification on configurable decay schedule [FR25d]
**And** each section entry contains: spec_file, section, heading_path, confidence, status, last_tested, evidence_refs, linked_stories, decay_next_retest
**And** overall_confidence is a weighted average
**And** confidence map updates reflect in dashboard within 2 seconds [NFR27a]

## Tasks / Subtasks

- [ ] Task 1: Define confidence map schema and initialization (AC: #1, #6)
  - [ ] 1.1 Create `src/lib/confidence-map.js` — confidence map operations module
  - [ ] 1.2 Define section entry schema:
    ```json
    {
      "spec_file": "specs/business-model.md",
      "section": "§4.3 Tax Display",
      "heading_path": ["Business Model", "Checkout", "Tax Display"],
      "confidence": 0,
      "status": "not_tested",
      "last_tested": null,
      "evidence_refs": [],
      "linked_stories": [],
      "decay_next_retest": null
    }
    ```
  - [ ] 1.3 Initialize confidence map from spec-index.json headings — all sections start as `NOT TESTED`

- [ ] Task 2: QA Guardian score updates (AC: #2)
  - [ ] 2.1 Expose `updateScore(section_id, score, evidence_ref)` method
  - [ ] 2.2 QA Guardian calls this after testing a spec section
  - [ ] 2.3 Score is 0-100% based on test pass rate and evidence quality
  - [ ] 2.4 Update `last_tested` timestamp and `evidence_refs` array
  - [ ] 2.5 Set `decay_next_retest` based on configurable decay schedule

- [ ] Task 3: Source of Truth score validation (AC: #3)
  - [ ] 3.1 Expose `validateScore(section_id, citation)` method
  - [ ] 3.2 Source of Truth can challenge or confirm scores based on spec accuracy
  - [ ] 3.3 If spec changed since last test, reset section to `NOT TESTED`

- [ ] Task 4: Priority calculation for QA Guardian (AC: #5)
  - [ ] 4.1 Expose `getTestPriority()` method returning ordered list of sections to test
  - [ ] 4.2 Priority order: 1) lowest confidence, 2) NOT TESTED, 3) past decay_next_retest
  - [ ] 4.3 Exclude sections actively being tested

- [ ] Task 5: Overall confidence calculation (AC: #7)
  - [ ] 5.1 Calculate `overall_confidence` as weighted average of all section scores
  - [ ] 5.2 Weight by section size/importance (simple: equal weight; advanced: section length)
  - [ ] 5.3 Track `untested_count` for dashboard display

- [ ] Task 6: Dashboard propagation (AC: #8)
  - [ ] 6.1 Emit `blackboard.confidence` WebSocket event on every score update
  - [ ] 6.2 Event includes: section_id, new score, evidence_ref
  - [ ] 6.3 Verify propagation time < 2 seconds

- [ ] Task 7: Write tests
  - [ ] 7.1 Test initialization: all sections NOT TESTED
  - [ ] 7.2 Test score update: section confidence changes, evidence refs added
  - [ ] 7.3 Test priority ordering: lowest first, untested second
  - [ ] 7.4 Test decay schedule: section flagged for retest after decay period
  - [ ] 7.5 Test overall confidence calculation
  - [ ] 7.6 Test WebSocket event emission

## Dev Notes

- Confidence map schema is defined in architecture.md#C4 with exact JSON structure.
- The confidence map is the quantitative health measure of the system — it's the visual foundation of the Confidence Map dashboard view (FR92a-FR92e, Epic 12).
- Color coding in dashboard: Green >80%, Yellow 50-80%, Red <50%, Grey NOT TESTED (architecture.md#C9).
- Decay schedule prevents stale high-confidence scores — even green sections get re-tested periodically.
- The map is initialized from spec-index.json (Story 1.4) — every heading in /specs/ gets an entry.
- QA Guardian is the primary writer (FR25a); Source of Truth validates (FR25b).

### Project Structure Notes

- Create: `src/lib/confidence-map.js` — operations on confidence-map.json
- Read: `.system/spec-index.json` — for initialization from headings
- Write: `.system/blackboard/confidence-map.json`

### References

- [Source: architecture.md#C4 — Confidence Map JSON schema and behavior]
- [Source: architecture.md#C9 — Dashboard Confidence Map View: heatmap, color coding]
- [Source: prd.md#FR25 — per-spec-section confidence score]
- [Source: prd.md#FR25a — QA Guardian sets and updates confidence scores]
- [Source: prd.md#FR25b — Source of Truth validates confidence scores]
- [Source: prd.md#FR25c — untested sections marked NOT TESTED]
- [Source: prd.md#FR25d — confidence map drives QA Guardian test priority]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
