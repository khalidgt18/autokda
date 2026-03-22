# Story 1.2: Initial Wizard — Spec Validation & Environment Detection

Status: ready-for-dev

## Story

As a user,
I want the system to validate that /specs/ has content and that environment configuration exists on startup,
so that the system does not begin building without the required inputs.

## Acceptance Criteria

**Given** the OpenClaw Gateway is running and the Source of Truth agent starts
**When** the system performs initial startup validation
**Then** the Source of Truth agent scans /specs/ for files and reports completeness status [FR1]
**And** the system checks for dev environment configuration and reports if absent [FR2]
**And** the system checks for prod environment configuration and reports if absent [FR2]
**And** if /specs/ is empty, the system reports "No specification files found in /specs/" via the solicitation queue
**And** the system does not proceed to BMAD Phase 1 until at least one spec file exists and environment config is provided

## Tasks / Subtasks

- [ ] Task 1: Implement /specs/ validation (AC: #1, #4)
  - [ ] 1.1 Create `src/lib/wizard.js` module for startup validation logic
  - [ ] 1.2 Scan `/specs/` directory recursively for `.md` files
  - [ ] 1.3 Return completeness status: file count, file list, empty flag
  - [ ] 1.4 If empty, queue solicitation message: "No specification files found in /specs/"

- [ ] Task 2: Implement environment config detection (AC: #2, #3)
  - [ ] 2.1 Check `.system/config.json` for `dev` environment block (hosting, database, runtime, URL)
  - [ ] 2.2 Check `.system/config.json` for `prod` environment block (hosting, domain, deployment method)
  - [ ] 2.3 Report which environment configs are absent

- [ ] Task 3: Implement startup gate logic (AC: #5)
  - [ ] 3.1 Create a readiness check that returns `{ specsReady: boolean, devConfigReady: boolean, prodConfigReady: boolean }`
  - [ ] 3.2 Block BMAD Phase 1 until `specsReady === true` and both configs are present
  - [ ] 3.3 Use an event-based approach: re-check readiness when config or specs change

- [ ] Task 4: Integrate with solicitation queue (AC: #4)
  - [ ] 4.1 Create solicitation entries in `.system/solicitations/pending.json` for missing items
  - [ ] 4.2 Each solicitation includes: agent ("source-of-truth"), question, priority ("HIGH"), context, timestamp

- [ ] Task 5: Write tests
  - [ ] 5.1 Test with empty /specs/ directory — verify solicitation created
  - [ ] 5.2 Test with populated /specs/ — verify specsReady = true
  - [ ] 5.3 Test with missing config.json — verify both env configs reported absent
  - [ ] 5.4 Test gate blocks Phase 1 until all conditions met

## Dev Notes

- This is part of the startup sequence (architecture.md steps 4-5): after Gateway starts and SoT indexes, the wizard validates completeness.
- Solicitations are stored as JSON in `.system/solicitations/pending.json` with schema: `{ id, agent, question, priority, context, timestamp }`.
- The wizard does NOT block spec indexing (Story 1.4) — indexing can happen in parallel. It only blocks BMAD Phase 1 orchestration.
- Config is stored in `.system/config.json` (FR4) — the same file used by Story 1.3.
- The Source of Truth agent drives this validation as part of its startup sequence.

### Project Structure Notes

- Create: `src/lib/wizard.js` — startup validation logic
- Modify: `src/init.js` — call wizard after Gateway startup
- Read: `.system/config.json` — environment configuration
- Write: `.system/solicitations/pending.json` — solicitation entries

### References

- [Source: architecture.md#StartupSequence — steps 4-5: SoT validates, wizard checks env]
- [Source: architecture.md#C1 — Source of Truth agent responsibilities]
- [Source: prd.md#FR1 — validate /specs/ folder completeness on startup]
- [Source: prd.md#FR2 — detect absence of dev/prod environment configuration]
- [Source: prd.md#FR57 — system continues useful work while solicitations pending]
- [Source: ux-design.md#SolicitationBar — solicitation display format]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
