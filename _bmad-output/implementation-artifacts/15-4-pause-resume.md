# Story 15.4: Pause/Resume — Per-Container and Global

Status: ready-for-dev

## Story

As a user,
I want to pause and resume individual containers or the entire system,
so that I can control system activity at a granular level.

## Acceptance Criteria

**Given** the dashboard top bar has Pause and Resume buttons
**When** the user clicks Pause
**Then** a dropdown offers: "Pause All" (global) and "Pause Container..." (opens picker) [FR111]
**And** pausing a container suspends its current work without terminating
**And** pausing all suspends the entire system (no new containers, running ones paused)
**And** Resume mirrors: "Resume All" and "Resume Container..."
**And** buttons show disabled state when already paused/resumed

## Tasks / Subtasks

- [ ] Task 1: Create PauseButton dropdown component (AC: #1)
  - [ ] 1.1 Create `src/components/shell/PauseButton.tsx`
  - [ ] 1.2 Button icon: "||" (pause icon)
  - [ ] 1.3 On hover: dropdown expands with two options: "Pause All" and "Pause Container..."
  - [ ] 1.4 "Pause All": immediately pauses entire system
  - [ ] 1.5 "Pause Container...": opens container picker dropdown listing active containers
  - [ ] 1.6 Container picker shows: persona icon, story ID, branch name per container

- [ ] Task 2: Create ResumeButton dropdown component (AC: #4)
  - [ ] 2.1 Create `src/components/shell/ResumeButton.tsx`
  - [ ] 2.2 Button icon: ">" (play icon)
  - [ ] 2.3 On hover: dropdown with "Resume All" and "Resume Container..."
  - [ ] 2.4 "Resume Container...": shows only currently paused containers
  - [ ] 2.5 Mirror pause button structure

- [ ] Task 3: Implement global pause (AC: #2, #3)
  - [ ] 3.1 Send `user.pause` WebSocket message with `{ target: "all" }`
  - [ ] 3.2 BMad Master stops launching new containers
  - [ ] 3.3 Running containers receive pause signal — suspend current work
  - [ ] 3.4 Permanent agents pause their event loops (stop processing, but stay alive)
  - [ ] 3.5 Dashboard: show "PAUSED" badge next to each paused node in system map
  - [ ] 3.6 Top bar visual feedback: Pause button shows "active" state (Amber-500 tint)

- [ ] Task 4: Implement per-container pause (AC: #2)
  - [ ] 4.1 Send `user.pause` WebSocket message with `{ target: container_id }`
  - [ ] 4.2 Specific container receives pause signal — suspends without terminating
  - [ ] 4.3 Container checkpoint saved (current step, files written, last commit)
  - [ ] 4.4 Other containers and agents continue unaffected
  - [ ] 4.5 Paused node in system map shows amber "PAUSED" badge

- [ ] Task 5: Implement resume (AC: #4)
  - [ ] 5.1 "Resume All": send `user.resume` with `{ target: "all" }`
  - [ ] 5.2 All paused containers resume from their checkpoint
  - [ ] 5.3 Permanent agents resume event loops
  - [ ] 5.4 BMad Master resumes launching new containers
  - [ ] 5.5 "Resume Container...": send `user.resume` with `{ target: container_id }`
  - [ ] 5.6 Individual container resumes from checkpoint

- [ ] Task 6: Implement disabled states (AC: #5)
  - [ ] 6.1 When system is fully running (not paused): Resume button disabled, Pause button active
  - [ ] 6.2 When system is fully paused: Pause button disabled, Resume button active
  - [ ] 6.3 When some containers paused: both buttons active (mixed state)
  - [ ] 6.4 Disabled buttons: Grey-600 text, cursor not-allowed, reduced opacity (50%)
  - [ ] 6.5 Keyboard shortcut: Space bar toggles global pause/resume

## Dev Notes

- **WebSocket messages:** `user.pause` and `user.resume` with `target` field per architecture.md WebSocket schema.
- **Container checkpoint:** When a container is paused, its current state is saved in `.system/containers/active/{id}.json` with `status: "paused"` and `last_checkpoint` data. Resume reads from this checkpoint.
- **Permanent agent pause:** Permanent agents (SoT, BMM, QAG) don't terminate on pause — they pause their event loops (skip next heartbeat/check cycle until resumed).
- **Node graph visual:** Paused nodes in the system map should show an amber "PAUSED" overlay or badge. Status indicator changes to "paused" (new status state: amber, slow blink).

### UX DESIGN DETAILS

- **Pause button:** Ghost button style, Grey-300 text, "||" icon. Hover: Grey-800 bg. When paused: Amber-500 tint.
- **Resume button:** Ghost button style, Grey-300 text, ">" icon. Hover: Grey-800 bg.
- **Dropdown:** Grey-800 bg, Grey-700 border, rounded-md, shadow-lg. Items: padding 8px 12px, hover Grey-700 bg.
- **Container picker:** Same dropdown style, each item shows agent icon + story ID + branch. Max height 300px, scrollable.
- **Disabled state:** 50% opacity, Grey-600 text, cursor not-allowed.
- **"PAUSED" badge on nodes:** Amber-500 outline pill, 10px semibold, positioned at bottom of node card.
- **Keyboard shortcut:** Space bar toggles global pause/resume (UX14).

### Project Structure Notes

- Create `src/components/shell/PauseButton.tsx`
- Create `src/components/shell/ResumeButton.tsx`
- Create `src/components/shell/ContainerPicker.tsx`
- Update `src/components/shell/TopBar.tsx` to include Pause/Resume
- Update `src/stores/appStore.ts` with pause state

### References

- [Source: architecture.md#C9 — Controls, Pause/resume]
- [Source: architecture.md#WebSocketMessageSchema — user.pause, user.resume]
- [Source: architecture.md#DataModel — Container State schema (status, last_checkpoint)]
- [Source: prd.md#FR111]
- [Source: ux-design.md#GlobalShell — Pause Button, Resume Button]
- [Source: ux-design.md#KeyboardShortcuts — Space for pause/resume]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
