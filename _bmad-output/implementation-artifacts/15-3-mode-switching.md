# Story 15.3: Runtime Mode Switching

Status: ready-for-dev

## Story

As a user,
I want to switch between Supervised and YOLO modes at any time via the dashboard,
so that I can adjust the system's autonomy level based on my availability.

## Acceptance Criteria

**Given** the dashboard top bar displays the mode toggle
**When** the user clicks the mode toggle
**Then** a segmented control shows: SUPERVISED (indigo fill) and YOLO (amber fill) [FR73, FR109]
**And** switching triggers a confirmation dialog: "Switch to YOLO mode? All approval gates will auto-approve." (or equivalent for switching to Supervised)
**And** the toggle takes effect on the next pipeline step — currently running steps complete under the previous mode
**And** the mode change is immediate and persistent across page reloads

## Tasks / Subtasks

- [ ] Task 1: Create ModeToggle segmented control component (AC: #1)
  - [ ] 1.1 Create `src/components/shell/ModeToggle.tsx`
  - [ ] 1.2 Segmented control with two segments: "SUPERVISED" and "YOLO"
  - [ ] 1.3 SUPERVISED active: Indigo-600 (#4F46E5) fill, white text
  - [ ] 1.4 YOLO active: Amber-500 (#F59E0B) fill, white text (or dark text for contrast)
  - [ ] 1.5 Inactive segment: Grey-700 bg, Grey-400 text
  - [ ] 1.6 Control styling: rounded-lg, padding 2px, Grey-800 track background
  - [ ] 1.7 Position: center of top bar

- [ ] Task 2: Implement confirmation dialog (AC: #2)
  - [ ] 2.1 Create `src/components/shared/ConfirmationDialog.tsx` (reusable)
  - [ ] 2.2 On click to switch to YOLO: "Switch to YOLO mode? All approval gates will auto-approve."
  - [ ] 2.3 On click to switch to Supervised: "Switch to Supervised mode? You will be asked to approve key decisions."
  - [ ] 2.4 Dialog: Grey-800 bg, Grey-700 border, centered modal with scrim
  - [ ] 2.5 Buttons: [Confirm] (Primary style) and [Cancel] (Ghost style)
  - [ ] 2.6 Esc dismisses dialog (cancel)

- [ ] Task 3: Implement mode transition behavior (AC: #3)
  - [ ] 3.1 Mode change takes effect on the NEXT pipeline step
  - [ ] 3.2 Currently running pipeline steps complete under the previous mode
  - [ ] 3.3 Send `user.mode_toggle` WebSocket message with `{ mode: "supervised" | "yolo" }`
  - [ ] 3.4 Gateway broadcasts mode change to all agents
  - [ ] 3.5 If switching from YOLO to Supervised: any pending auto-approved gates that haven't executed yet should pause for user review

- [ ] Task 4: Implement persistence (AC: #4)
  - [ ] 4.1 Mode persisted to `.system/config.json` under `operating_mode` field
  - [ ] 4.2 On dashboard load, read mode from config and set toggle state
  - [ ] 4.3 Mode survives page reload, system restart, and stop/resume cycle
  - [ ] 4.4 WebSocket reconnect restores correct mode display

- [ ] Task 5: Visual feedback on mode change
  - [ ] 5.1 Toggle animation: segment slides smoothly (200ms transition) to new position
  - [ ] 5.2 Brief glow effect on toggle (agent color pulse, 300ms)
  - [ ] 5.3 Toast notification: "Mode changed to {SUPERVISED|YOLO}" — auto-dismiss 3s
  - [ ] 5.4 If switching to YOLO and there are pending approval banners, banners dismiss with note "Auto-approved (YOLO mode)"

## Dev Notes

- **Mode toggle placement:** Center of top bar, between logo and control buttons. This is the most prominent control in the dashboard — it fundamentally changes system behavior.
- **WebSocket message:** `{ type: "user.mode_toggle", data: { mode: "supervised" | "yolo" } }` per architecture.md WebSocket schema.
- **Transition safety:** Mode change must be atomic. If the user switches to YOLO mid-approval, the current approval gate stays (it was already created under Supervised). The NEXT gate will auto-approve.
- **Accessibility:** Segmented control should be keyboard accessible (Tab to focus, Arrow keys to switch, Enter/Space to confirm). Add `role="radiogroup"` with `role="radio"` on each segment.

### UX DESIGN DETAILS

- **Segmented control:** Centered in top bar. Rounded-lg, 2px padding, Grey-800 track.
- **SUPERVISED segment:** Indigo-600 (#4F46E5) fill, white text, rounded-md
- **YOLO segment:** Amber-500 (#F59E0B) fill, white text, rounded-md
- **Inactive segment:** Grey-700 bg, Grey-400 text
- **Toggle animation:** 200ms slide transition, ease-out
- **Confirmation dialog:** Grey-800 bg, Grey-700 border, rounded-lg, max-width 400px, centered, scrim (black 50% opacity)
- **Typography:** Segment labels 14px/20px Inter semibold. Dialog text 14px/20px Inter.
- **Reduced motion:** Skip slide animation, instant toggle

### Project Structure Notes

- Create `src/components/shell/ModeToggle.tsx`
- Create `src/components/shared/ConfirmationDialog.tsx`
- Update `src/components/shell/TopBar.tsx` to include ModeToggle
- Update `src/stores/appStore.ts` with mode state

### References

- [Source: architecture.md#C9 — Controls, Mode toggle]
- [Source: architecture.md#WebSocketMessageSchema — user.mode_toggle]
- [Source: prd.md#FR73, FR109]
- [Source: ux-design.md#GlobalShell — Top Bar, Mode Toggle]
- [Source: ux-design.md#ComponentTokens — Buttons]
- [Source: ux-design.md#AnimationSpecifications]
- [Source: ux-design.md#Accessibility — Keyboard navigation]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
