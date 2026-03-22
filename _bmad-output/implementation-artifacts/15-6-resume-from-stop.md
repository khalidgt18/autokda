# Story 15.6: Resume from Stop

Status: ready-for-dev

## Story

As a user,
I want to resume the system from a stopped state with all state restored,
so that the system continues exactly where it left off.

## Acceptance Criteria

**Given** the system was previously stopped with state persisted
**When** the user clicks "Resume"
**Then** the system performs the resume protocol [FR113]:
**And** Gateway restarts permanent agents
**And** system snapshot loaded from `.system/state/`
**And** blackboard restored (confidence map, concerns, archive)
**And** agent loops resume from last trigger point
**And** Lobster pipelines resume from last completed step (resume tokens) [NFR20]
**And** containers rebuilt and resume from checkpoints
**And** QA Verifier resumes from last tested use case
**And** pending solicitations re-displayed
**And** continuous loop resumes
**And** UI animates nodes back to life: containers spin up, "Restoring state..." overlay
**And** resume fidelity: 100% state recovery [NFR21]

## Tasks / Subtasks

- [ ] Task 1: Implement resume trigger (AC: #1)
  - [ ] 1.1 [Resume] button in stopped state banner
  - [ ] 1.2 On click: show "Restoring state..." overlay with progress indicator
  - [ ] 1.3 Send resume command to Gateway (or restart Gateway if it was shut down)

- [ ] Task 2: Restart permanent agents (AC: #2)
  - [ ] 2.1 Create `src/services/systemResume.ts`
  - [ ] 2.2 Gateway restarts Source of Truth, BMad Master, QA Guardian instances
  - [ ] 2.3 Agents initialize but do NOT start fresh — they load saved state
  - [ ] 2.4 Verify each agent reports "ready" status before proceeding

- [ ] Task 3: Load system snapshot (AC: #3)
  - [ ] 3.1 Read `.system/state/system-snapshot.json`
  - [ ] 3.2 Validate snapshot integrity (all required fields present)
  - [ ] 3.3 If snapshot is corrupted or missing: show error with option to start fresh
  - [ ] 3.4 Distribute snapshot data to appropriate services

- [ ] Task 4: Restore blackboard state (AC: #4)
  - [ ] 4.1 Load confidence map from `.system/blackboard/confidence-map.json`
  - [ ] 4.2 Load open concerns from `.system/blackboard/concerns.json`
  - [ ] 4.3 Load resolved archive from `.system/blackboard/resolved-archive.json`
  - [ ] 4.4 Push restored state to dashboard via WebSocket
  - [ ] 4.5 Dashboard Confidence Map, Concerns Board, and Blackboard Feed update with restored data

- [ ] Task 5: Resume agent event loops (AC: #5)
  - [ ] 5.1 Load agent loop state from `.system/state/agent-loop-state.json`
  - [ ] 5.2 Source of Truth: resume from last heartbeat position, process any spec changes that occurred while stopped
  - [ ] 5.3 BMad Master: restore execution queue state, proof inbox
  - [ ] 5.4 QA Guardian: resume current test area, restore next targets list

- [ ] Task 6: Resume Lobster pipelines (AC: #6)
  - [ ] 6.1 Load pipeline positions from `.system/state/pipeline-positions.json`
  - [ ] 6.2 For each pipeline: find last completed step, set resume point to next step
  - [ ] 6.3 Use Lobster resume tokens to restart from correct position
  - [ ] 6.4 Verify pipeline state consistency before resuming

- [ ] Task 7: Rebuild and resume containers (AC: #7)
  - [ ] 7.1 For each container in snapshot's `active_containers` list:
  - [ ] 7.2 Read container checkpoint from `.system/containers/active/{id}.json`
  - [ ] 7.3 Spin up new Docker container with same persona, story, branch configuration
  - [ ] 7.4 Inject checkpoint state: current step, files written, last commit reference
  - [ ] 7.5 Container resumes work from checkpoint (not from beginning)

- [ ] Task 8: Resume QA Verifier from last use case (AC: #8)
  - [ ] 8.1 QA Verifier containers: load last tested use case from snapshot
  - [ ] 8.2 Resume testing from the next untested use case (not from UC1)
  - [ ] 8.3 Pass previous test results to avoid re-running passed tests

- [ ] Task 9: Re-display pending solicitations (AC: #9)
  - [ ] 9.1 Load pending solicitations from `.system/solicitations/pending.json`
  - [ ] 9.2 Push to dashboard solicitation bar via WebSocket
  - [ ] 9.3 Solicitations appear in same order and with original metadata

- [ ] Task 10: Resume continuous loop (AC: #10)
  - [ ] 10.1 After all state restored, enable agent event loops
  - [ ] 10.2 Start continuous assertion loop from saved position
  - [ ] 10.3 System enters normal operating mode (Supervised or YOLO per saved config)

- [ ] Task 11: Implement resume UI animation (AC: #11)
  - [ ] 11.1 "Restoring state..." overlay with progress steps: "Restarting agents...", "Loading blackboard...", "Resuming pipelines...", "Spinning up containers..."
  - [ ] 11.2 As each permanent agent comes online: node in system map transitions from grey to active (opacity 0.3 -> 1, color returns, 500ms transition)
  - [ ] 11.3 As each ephemeral container spins up: node appear animation (same as Story 11.4)
  - [ ] 11.4 After all restored: overlay dismisses, system map fully active
  - [ ] 11.5 Toast: "System restored — {N} containers active, {M} stories in progress"

- [ ] Task 12: Validate 100% state recovery (AC: #12)
  - [ ] 12.1 Compare restored state against pre-stop state
  - [ ] 12.2 Verify: all containers resumed from correct checkpoint
  - [ ] 12.3 Verify: pipeline positions match pre-stop
  - [ ] 12.4 Verify: blackboard state identical to pre-stop
  - [ ] 12.5 Verify: solicitations preserved
  - [ ] 12.6 Log any discrepancies as warnings

## Dev Notes

- **Resume protocol is sequential:** Steps must execute in order: load snapshot -> restart permanent agents -> restore blackboard -> resume agent loops -> resume pipelines -> rebuild containers -> re-display solicitations -> enable loops.
- **Container rebuild:** Containers are Docker containers. Rebuilding means spinning up a new container with the same configuration and injecting the checkpoint state. The container's persona (SOUL.md), story file, and architecture context are re-injected. The checkpoint tells the container where to resume.
- **Error handling:** If any step fails during resume, log the error and continue with remaining steps. Some partial state is better than no state. Show warnings in the UI for any failed restorations.
- **Gateway restart:** If the Gateway itself was shut down during stop (e.g., system power off), the resume flow starts from Gateway restart. The dashboard reconnects via WebSocket auto-reconnect.
- **NFR20:** Lobster pipelines support resume tokens — this is a native feature of the Lobster engine. Ensure resume tokens are saved during stop and used during resume.

### UX DESIGN DETAILS

- **"Restoring state..." overlay:** Full viewport, Grey-950 at 80% opacity, centered content with spinner (32px Indigo-500) and progress step text (14px/20px Inter, Grey-50). Steps update as resume progresses.
- **Node restore animation:** Grey/desaturated to full color + opacity, 500ms transition per node.
- **Ephemeral node spin-up:** Same animation as live spin-up (Story 11.4): `opacity 0→1, scale 0.8→1` over 300ms.
- **Toast on completion:** "System restored — {N} containers active, {M} stories in progress" — Emerald-500 left border, Grey-800 bg, auto-dismiss 5s.
- **Error state:** If resume fails partially, show amber warning banner: "System partially restored. {details}. Some containers may need manual restart."
- **Reduced motion (UX16):** Skip node animations, instant visibility changes.

### Project Structure Notes

- Create `src/services/systemResume.ts`
- Update `src/components/shell/StoppedBanner.tsx` with Resume button
- Update `src/components/shared/FullScreenOverlay.tsx` with progress steps
- Update `src/stores/appStore.ts` with resume state

### References

- [Source: architecture.md#StopResumeProtocol — Resume sequence]
- [Source: architecture.md#DataModel — System Snapshot schema]
- [Source: architecture.md#C5 — Ephemeral container lifecycle]
- [Source: prd.md#FR113]
- [Source: ux-design.md#InteractionPatterns — State Persistence, Resume]
- [Source: ux-design.md#AnimationSpecifications — Node appear]
- [Source: ux-design.md#Accessibility — Reduced motion]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
