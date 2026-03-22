# Story 3.2: BMad Master — 4-Phase BMAD Workflow Orchestration

Status: ready-for-dev

## Story

As the system,
I want the BMad Master to orchestrate all 4 BMAD phases by spinning up the correct persona containers in sequence,
so that the full BMAD pipeline (Analysis -> Planning -> Solutioning -> Implementation) executes correctly.

## Acceptance Criteria

**Given** the Source of Truth agent has completed initial spec indexing and sent a digest to BMad Master
**When** BMad Master begins orchestration
**Then** it orchestrates Phase 1 (Analysis): spins up Analyst container [FR13]
**And** orchestrates Phase 2 (Planning): spins up PM container after Analyst completes
**And** orchestrates Phase 3 (Solutioning): spins up Architect and SM containers
**And** orchestrates Phase 4 (Implementation): spins up Dev containers for stories [FR13]
**And** each phase container receives appropriate inputs from previous phase outputs
**And** BMad Master receives spec instructions from Source of Truth and routes to correct persona [FR12]
**And** uses standard BMAD V6 agent definitions without modifications [NFR29]

## Tasks / Subtasks

- [ ] Task 1: Implement phase orchestrator (AC: #1, #2, #3, #4)
  - [ ] 1.1 Create `src/agents/bmad-master/phase-orchestrator.js`
  - [ ] 1.2 Define phase sequence: `[analysis, planning, solutioning, implementation]`
  - [ ] 1.3 Phase 1 (Analysis): spin up Analyst container with /specs/ digest -> produces project brief in /docs/
  - [ ] 1.4 Phase 2 (Planning): spin up PM container with project brief -> produces PRD in /docs/
  - [ ] 1.5 Phase 3 (Solutioning): spin up Architect (produces architecture.md) and SM (produces epics/stories) containers
  - [ ] 1.6 Phase 4 (Implementation): spin up Dev containers per story from SM output

- [ ] Task 2: Implement phase transition logic (AC: #5)
  - [ ] 2.1 Wait for current phase container proof submission before advancing
  - [ ] 2.2 Pass outputs from completed phase as inputs to next phase
  - [ ] 2.3 Handle phase failure: retry container or solicit user
  - [ ] 2.4 Track phase progress in `bmm-workflow-status.yaml`

- [ ] Task 3: Route spec instructions (AC: #6)
  - [ ] 3.1 Listen for Source of Truth messages via `agentToAgent`
  - [ ] 3.2 Parse instructions to determine which persona should handle
  - [ ] 3.3 Forward instructions to active container or queue for next phase

- [ ] Task 4: Use standard BMAD V6 definitions (AC: #7)
  - [ ] 4.1 Load persona definitions from `.bmad/personas/*.agent.yaml`
  - [ ] 4.2 Do not modify persona definitions — use as-is
  - [ ] 4.3 Map personas to phases: Analyst -> Phase 1, PM -> Phase 2, Architect+SM -> Phase 3, Dev -> Phase 4

- [ ] Task 5: Write tests
  - [ ] 5.1 Test full phase sequence executes in order
  - [ ] 5.2 Test phase outputs pass to next phase inputs
  - [ ] 5.3 Test Phase 3 can run Architect and SM (potentially in sequence or parallel)
  - [ ] 5.4 Test phase failure triggers retry

## Dev Notes

- BMad Master is a permanent OpenClaw instance on Opus for planning, Sonnet for routine orchestration (architecture.md#C2).
- The 4-phase pipeline mirrors BMAD V6 methodology: Analysis -> Planning -> Solutioning -> Implementation.
- Phase outputs are BMAD artifacts stored in `/docs/`: project brief, PRD, architecture, epics, stories.
- BMad Master reads /specs/ via Source of Truth queries, not directly. It writes to /docs/ exclusively (FR17c).
- After Phase 3 (SM produces stories), Phase 4 can be parallelized across epics (Story 3.4).
- Startup sequence (architecture.md): step 7 — BMad Master begins Phase 1 after SoT sends initial digest.

### Project Structure Notes

- Create: `src/agents/bmad-master/phase-orchestrator.js`
- Use: `src/agents/bmad-master/container-manager.js` (Story 3.1)
- Write: `docs/` — BMAD phase outputs
- Write: `bmm-workflow-status.yaml` — phase tracking

### References

- [Source: architecture.md#C2 — BMad Master orchestrates all 4 BMAD phases]
- [Source: architecture.md#StartupSequence — steps 7-9: BMad Master begins Phase 1]
- [Source: architecture.md#DataFlow — authority flow: SoT -> BMM -> Ephemeral -> Lobster -> Dev]
- [Source: prd.md#FR12 — receive spec instructions and route to persona containers]
- [Source: prd.md#FR13 — orchestrate all 4 BMAD phases]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
