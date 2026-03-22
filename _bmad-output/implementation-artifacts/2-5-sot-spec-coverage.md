# Story 2.5: Source of Truth — Spec Coverage vs Implementation Coverage

Status: ready-for-dev

## Story

As a user,
I want the Source of Truth agent to detect spec sections that have no corresponding stories,
so that I can see coverage gaps between what is specified and what is being built.

## Acceptance Criteria

**Given** the Source of Truth agent has indexed specs and /docs/stories/ contains story files with `spec_sections` frontmatter
**When** the agent runs its coverage analysis
**Then** it identifies spec sections not referenced by any story [FR11b]
**And** reports these gaps via blackboard concern or solicitation
**And** each gap report cites the specific unmatched spec section

## Tasks / Subtasks

- [ ] Task 1: Build spec-to-story coverage map (AC: #1)
  - [ ] 1.1 Create `src/agents/source-of-truth/coverage-analyzer.js`
  - [ ] 1.2 Read all story files from `/docs/stories/*.md`
  - [ ] 1.3 Parse `spec_sections` from story frontmatter (e.g., `["specs/business-model.md §4.1", "specs/business-model.md §4.3"]`)
  - [ ] 1.4 Build a map: `{ spec_section -> [story_ids] }`
  - [ ] 1.5 Compare against all sections in `spec-index.json` heading index

- [ ] Task 2: Identify uncovered spec sections (AC: #1, #3)
  - [ ] 2.1 Find spec sections with zero story references
  - [ ] 2.2 Exclude non-implementable sections (e.g., table of contents, preambles) using heuristics
  - [ ] 2.3 Build gap report with specific citations:
    ```json
    {
      "uncovered_sections": [
        {
          "file": "specs/compliance.md",
          "section": "§2.1 Data Retention",
          "heading_path": ["Compliance", "Data Retention"],
          "content_preview": "All user data must be retained for..."
        }
      ],
      "total_sections": 45,
      "covered_sections": 42,
      "coverage_percentage": 93.3
    }
    ```

- [ ] Task 3: Report gaps (AC: #2, #3)
  - [ ] 3.1 If coverage < 100%, post findings to blackboard or solicitation
  - [ ] 3.2 HIGH priority for large gaps (>10% uncovered), MED for smaller gaps
  - [ ] 3.3 Each gap includes the specific spec section text for context

- [ ] Task 4: Integrate into agent loop
  - [ ] 4.1 Run coverage analysis after proactive analysis step
  - [ ] 4.2 Run only when story files change or spec index changes
  - [ ] 4.3 Cache results to avoid redundant analysis

- [ ] Task 5: Write tests
  - [ ] 5.1 Test with full coverage — no gaps reported
  - [ ] 5.2 Test with uncovered sections — gaps reported with citations
  - [ ] 5.3 Test coverage percentage calculation
  - [ ] 5.4 Test story frontmatter parsing

## Dev Notes

- Story frontmatter `spec_sections` field links stories to spec sections (architecture.md#DataModel story frontmatter schema).
- This coverage analysis complements the confidence map (Story 4.2) — coverage shows what's planned, confidence shows what's validated.
- The analysis depends on stories having correct `spec_sections` frontmatter — this is set by the SM persona during story creation.
- Run this periodically, not on every heartbeat — it only needs to update when stories or specs change.

### Project Structure Notes

- Create: `src/agents/source-of-truth/coverage-analyzer.js`
- Read: `.system/spec-index.json` — all spec sections
- Read: `docs/stories/*.md` — story frontmatter for spec_sections

### References

- [Source: architecture.md#DataModel — story frontmatter with spec_sections field]
- [Source: architecture.md#C1 — Source of Truth: spec-to-implementation coverage gaps]
- [Source: prd.md#FR11b — detect spec coverage vs implementation coverage]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
