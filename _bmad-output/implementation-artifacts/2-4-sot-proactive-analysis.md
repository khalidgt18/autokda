# Story 2.4: Source of Truth — Proactive Spec Analysis & Conflict Detection

Status: ready-for-dev

## Story

As a user,
I want the Source of Truth agent to proactively detect ambiguities, contradictions, gaps, and cross-file inconsistencies in /specs/,
so that downstream problems are caught before they cause implementation failures.

## Acceptance Criteria

**Given** the Source of Truth agent has indexed all spec files
**When** the agent runs its proactive analysis cycle (during idle periods)
**Then** it detects ambiguities (vague language, undefined terms) [FR11]
**And** detects contradictions within a single file and across files [FR10, FR11a]
**And** detects gaps (sections referenced but not defined, incomplete sections)
**And** detects cross-file inconsistencies (e.g., business-model.md says X but compliance.md implies Y) [FR11a]
**And** each finding is posted to the blackboard as a concern or reported via solicitation
**And** findings include specific citations (file, section, paragraph) for both sides of any conflict

## Tasks / Subtasks

- [ ] Task 1: Create proactive analyzer module (AC: #1, #2)
  - [ ] 1.1 Create `src/agents/source-of-truth/proactive-analyzer.js`
  - [ ] 1.2 Implement ambiguity detection: scan for vague terms ("should", "may", "as appropriate", "etc."), undefined acronyms, and incomplete requirements
  - [ ] 1.3 Implement intra-file contradiction detection: identify conflicting statements within a single spec file

- [ ] Task 2: Cross-file analysis (AC: #3, #4)
  - [ ] 2.1 Build cross-reference map: for each concept/entity, list all files and sections that mention it
  - [ ] 2.2 Detect inconsistencies: same concept described differently across files
  - [ ] 2.3 Detect gaps: sections referenced in one file but not defined anywhere
  - [ ] 2.4 Use the heading index from spec-index.json for efficient cross-referencing

- [ ] Task 3: Generate findings with citations (AC: #5, #6)
  - [ ] 3.1 Each finding includes: type (ambiguity/contradiction/gap/inconsistency), severity (HIGH/MED/LOW), affected files and sections, citation text for each side
  - [ ] 3.2 Define finding schema:
    ```json
    {
      "type": "contradiction",
      "severity": "HIGH",
      "title": "Conflicting page size requirements",
      "citations": [
        { "file": "specs/business-model.md", "section": "§3.1", "text": "Display 20 items per page" },
        { "file": "specs/technical.md", "section": "§2.4", "text": "Paginate at 25 items" }
      ],
      "recommendation": "Resolve which page size is correct"
    }
    ```

- [ ] Task 4: Post findings to blackboard or solicitation (AC: #5)
  - [ ] 4.1 HIGH severity findings -> post as concern on blackboard (`.system/blackboard/concerns.json`)
  - [ ] 4.2 MED/LOW findings -> post as solicitation for user awareness
  - [ ] 4.3 Include full citation context in all posts

- [ ] Task 5: Integrate into agent loop (AC: all)
  - [ ] 5.1 Add proactive analysis as a step in the Source of Truth event loop (after heartbeat, after blackboard reads)
  - [ ] 5.2 Run only during idle periods to avoid conflicting with higher-priority query handling
  - [ ] 5.3 Rate-limit analysis to avoid repeated findings on unchanged specs

- [ ] Task 6: Write tests
  - [ ] 6.1 Test ambiguity detection with vague spec language
  - [ ] 6.2 Test contradiction detection within a single file
  - [ ] 6.3 Test cross-file inconsistency detection
  - [ ] 6.4 Test gap detection for undefined references
  - [ ] 6.5 Test findings include proper dual citations

## Dev Notes

- This is part of the Source of Truth agent's event-driven loop (architecture.md#C1): "Proactive analysis: detect ambiguities, contradictions, gaps, cross-file inconsistencies."
- The proactive analyzer uses the LLM (Opus tier) to reason about spec quality — this is not a deterministic module.
- Findings that create blackboard concerns must follow the concern schema from Story 4.3 (lifecycle: open -> investigating -> ...).
- Rate-limiting is important: don't re-flag the same issue on every loop iteration. Track already-reported findings.
- Cross-file analysis is one of the most valuable features — it catches issues humans miss when editing one file without considering others.

### Project Structure Notes

- Create: `src/agents/source-of-truth/proactive-analyzer.js`
- Read: `.system/spec-index.json` — heading index for cross-referencing
- Read: `specs/**/*.md` — source content for analysis
- Write: `.system/blackboard/concerns.json` — HIGH severity findings
- Write: `.system/solicitations/pending.json` — MED/LOW findings

### References

- [Source: architecture.md#C1 — proactive analysis: ambiguities, contradictions, gaps, cross-file inconsistencies]
- [Source: prd.md#FR10 — detect conflicts between spec documents]
- [Source: prd.md#FR11 — proactively analyze spec quality]
- [Source: prd.md#FR11a — cross-reference across all spec files]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
