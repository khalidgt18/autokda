# Story 15.5: Stop with Full State Persistence

Status: ready-for-dev

## Story

As a user,
I want to stop the system cleanly with all state saved,
so that I can shut down and resume later without losing any work.

## Acceptance Criteria

**Given** the system is running
**When** the user clicks "Stop" (red outline button) and confirms
**Then** the system performs the stop protocol [FR112]:
**And** BMad Master pauses execution queue, no new containers launched
**And** running containers checkpoint (save current step, files written, last commit)
**And** Lobster pipeline positions saved [NFR20]
**And** full blackboard state serialized (confidence map, open concerns, agent loop positions) [NFR21]
**And** pending solicitations preserved
**And** verification progress saved (last tested use case)
**And** system snapshot written to `.system/state/system-snapshot.json`
**And** all containers terminated gracefully, permanent agents shut down
**And** the UI transitions to "Stopped" state: nodes greyed, "System Stopped" banner, prominent [Resume] button
**And** 100% of state is preserved — no work lost [NFR21]

## Tasks / Subtasks

- [ ] Task 1: Implement stop confirmation dialog (AC: #1)
  - [ ] 1.1 On Stop button click, show confirmation dialog
  - [ ] 1.2 Dialog content: "Stop all system activity? Full state will be persisted for resume."
  - [ ] 1.3 Include current state summary: active container count, pending solicitation count, pipeline positions
  - [ ] 1.4 [Confirm Stop] (Red-600 bg, white text) and [Cancel] (Ghost style) buttons
  - [ ] 1.5 Use shared ConfirmationDialog component from Story 15.3

- [ ] Task 2: Implement stop protocol — execution queue pause (AC: #2)
  - [ ] 2.1 Send `user.stop` WebSocket message
  - [ ] 2.2 BMad Master receives stop signal and pauses execution queue
  - [ ] 2.3 No new containers launched after stop signal received
  - [ ] 2.4 Show "Saving state..." overlay with progress indicator on dashboard

- [ ] Task 3: Implement container checkpointing (AC: #3)
  - [ ] 3.1 Create `src/services/systemStop.ts`
  - [ ] 3.2 For each running container: save current step, files written so far, last git commit hash
  - [ ] 3.3 Update `.system/containers/active/{id}.json` with checkpoint data
  - [ ] 3.4 Move active container files to history after termination

- [ ] Task 4: Save Lobster pipeline positions (AC: #4)
  - [ ] 4.1 For each active Lobster pipeline: save current step name and progress
  - [ ] 4.2 Write to `.system/state/pipeline-positions.json`
  - [ ] 4.3 Include resume tokens for each pipeline

- [ ] Task 5: Serialize blackboard state (AC: #5)
  - [ ] 5.1 Serialize complete confidence map (already in `.system/blackboard/confidence-map.json`)
  - [ ] 5.2 Serialize open concerns (already in `.system/blackboard/concerns.json`)
  - [ ] 5.3 Serialize agent loop positions: last heartbeat, pending queries, current test area, execution queue state
  - [ ] 5.4 Write to `.system/state/agent-loop-state.json`

- [ ] Task 6: Preserve solicitations and verification progress (AC: #6, #7)
  - [ ] 6.1 Pending solicitations already in `.system/solicitations/pending.json` — verify persistence
  - [ ] 6.2 Verification progress: save last tested use case for any active QA Verifier
  - [ ] 6.3 Include in system snapshot

- [ ] Task 7: Write system snapshot (AC: #8)
  - [ ] 7.1 Create comprehensive system snapshot JSON
  - [ ] 7.2 Schema per architecture.md: `{ stopped_at, active_containers[], pipeline_positions{}, blackboard_state{}, pending_solicitations[], assertion_loop_position{} }`
  - [ ] 7.3 Write to `.system/state/system-snapshot.json`
  - [ ] 7.4 Atomic write (temp file + rename) to prevent corruption

- [ ] Task 8: Graceful container termination (AC: #9)
  - [ ] 8.1 Send graceful shutdown signal to all running containers
  - [ ] 8.2 Wait for containers to save state (timeout: 30 seconds)
  - [ ] 8.3 Force-terminate any containers that don't respond
  - [ ] 8.4 Shut down permanent agents (SoT, BMM, QAG)
  - [ ] 8.5 Close WebSocket connections to containers

- [ ] Task 9: Implement stopped UI state (AC: #10)
  - [ ] 9.1 All nodes in system map: greyed out (opacity 0.3, desaturated)
  - [ ] 9.2 "System Stopped" banner replaces top bar controls (except Resume)
  - [ ] 9.3 Prominent [Resume] button: Emerald-500 bg, white text, large (py-3 px-6, 16px font)
  - [ ] 9.4 "Saving state..." overlay with progress indicator during stop process
  - [ ] 9.5 After stop completes: "State saved successfully" brief toast notification
  - [ ] 9.6 Dashboard remains accessible for viewing historical data in stopped state

- [ ] Task 10: Validate 100% state preservation (AC: #11)
  - [ ] 10.1 Write integration test: start system, create state, stop, verify snapshot completeness
  - [ ] 10.2 Verify: all active container states captured
  - [ ] 10.3 Verify: all pipeline positions captured
  - [ ] 10.4 Verify: full blackboard state captured
  - [ ] 10.5 Verify: pending solicitations captured
  - [ ] 10.6 Verify: verification progress captured

## Dev Notes

- **System snapshot schema:** Defined in architecture.md under "System Snapshot" — includes `stopped_at`, `active_containers`, `pipeline_positions`, `blackboard_state`, `pending_solicitations`, `assertion_loop_position`. Follow this schema exactly.
- **Atomic writes:** All state files written atomically (write to `.tmp` file, then `fs.rename`) to prevent partial writes if the stop process itself crashes.
- **Stop protocol is sequential:** Steps must execute in order: pause queue -> checkpoint containers -> save pipelines -> serialize blackboard -> save solicitations -> write snapshot -> terminate containers -> shut down agents.
- **Dashboard remains accessible:** After stop, the dashboard stays open for viewing historical data, but all real-time features are inactive. WebSocket connection remains for the Resume command.

### UX DESIGN DETAILS

- **Stop button (already in top bar):** Red outline button. Text changes to "Resume System" after stop.
- **Confirmation dialog:** Grey-800 bg, Grey-700 border. State summary: list of active containers and pending items. [Confirm Stop]: Red-600 bg. [Cancel]: Ghost style.
- **"Saving state..." overlay:** Full viewport overlay, Grey-950 at 80% opacity, centered spinner (32px Indigo-500) with "Saving state..." text below (16px/24px Inter, Grey-50).
- **Stopped state UI:**
  - All nodes: opacity 0.3, CSS filter desaturate
  - "System Stopped" banner: Grey-800 bg, Red-500 left border, full width, 48px height, centered text
  - [Resume] button: Emerald-500 bg, white text, py-3 px-6, 16px Inter semibold, centered in banner
- **Toast on success:** "State saved successfully" — Grey-800 bg, Emerald-500 left border, auto-dismiss 5s

### Project Structure Notes

- Create `src/services/systemStop.ts`
- Create `src/components/shell/StoppedBanner.tsx`
- Create `src/components/shared/FullScreenOverlay.tsx`
- Update `src/stores/appStore.ts` with stopped state
- Files written: `.system/state/system-snapshot.json`, `.system/state/pipeline-positions.json`, `.system/state/agent-loop-state.json`

### References

- [Source: architecture.md#StopResumeProtocol — Stop sequence]
- [Source: architecture.md#DataModel — System Snapshot schema]
- [Source: architecture.md#WebSocketMessageSchema — user.stop]
- [Source: prd.md#FR112]
- [Source: ux-design.md#InteractionPatterns — State Persistence]
- [Source: ux-design.md#GlobalShell — Stop Button]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
