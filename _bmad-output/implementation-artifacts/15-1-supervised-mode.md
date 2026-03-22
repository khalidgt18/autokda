# Story 15.1: Supervised Mode with Approval Gates

Status: ready-for-dev

## Story

As a user,
I want the system to operate in Supervised mode with approval gates at defined transitions,
so that I can review and approve key decisions before they take effect.

## Acceptance Criteria

**Given** the system is in Supervised mode
**When** a pipeline reaches an approval gate (e.g., merge to main, story completion)
**Then** a banner appears at the top of the active view: story, QA Verifier results, and Approve/Reject/Inspect buttons [FR71, FR110]
**And** the pipeline pauses at that gate until the user approves or rejects
**And** multiple pending approvals stack vertically (max 3 visible, "+N more" overflow)
**And** Inspect opens the Verification Evidence view filtered to the relevant story

## Tasks / Subtasks

- [ ] Task 1: Implement Supervised mode state (AC: #1)
  - [ ] 1.1 Create `src/services/operatingMode.ts`
  - [ ] 1.2 Mode state stored in `.system/config.json` under `operating_mode` field
  - [ ] 1.3 Default mode: Supervised
  - [ ] 1.4 Mode state available via Zustand store to all components
  - [ ] 1.5 When mode is Supervised, pipeline gate checks pause and await user decision

- [ ] Task 2: Implement approval gate detection (AC: #1)
  - [ ] 2.1 Subscribe to WebSocket `pipeline.step` events where step requires approval
  - [ ] 2.2 Approval gate triggers: gate-decision step in Lobster pipeline (merge to main, story completion validation)
  - [ ] 2.3 When gate reached in Supervised mode, emit `approval.pending` event to dashboard
  - [ ] 2.4 Pipeline executor pauses at gate step, container remains alive

- [ ] Task 3: Create ApprovalBanner component (AC: #1)
  - [ ] 3.1 Create `src/components/shell/ApprovalBanner.tsx`
  - [ ] 3.2 Position: top of active view area, below tab bar
  - [ ] 3.3 Content: "[!] APPROVAL NEEDED: Story {id} — {description}. QA Verifier: {N}/{M} PASS."
  - [ ] 3.4 Buttons: [Approve] (Emerald-500 bg, white text), [Reject] (Red-500 bg, white text), [Inspect Evidence] (Ghost style, Indigo-500 text)
  - [ ] 3.5 Banner styling: Grey-800 bg, Amber-500 left border (4px), padding 12px, rounded-md

- [ ] Task 4: Implement pipeline pause on gate (AC: #2)
  - [ ] 4.1 When approval gate is reached, pipeline executor holds
  - [ ] 4.2 Container and branch state preserved while waiting
  - [ ] 4.3 On Approve: send `user.approve` WebSocket message, pipeline continues to create-pr step
  - [ ] 4.4 On Reject: send `user.reject` WebSocket message, pipeline triggers retry-dev flow

- [ ] Task 5: Implement stacking of multiple approvals (AC: #3)
  - [ ] 5.1 Multiple pending approvals stack vertically below each other
  - [ ] 5.2 Maximum 3 visible banners
  - [ ] 5.3 If more than 3: show "+N more" overflow link below visible banners
  - [ ] 5.4 Click "+N more" expands to show all pending approvals (scrollable)

- [ ] Task 6: Implement Inspect action (AC: #4)
  - [ ] 6.1 [Inspect Evidence] button navigates to Verification Evidence view (Story 13.5)
  - [ ] 6.2 View is pre-filtered to show only the relevant story's verification runs
  - [ ] 6.3 Back button returns to previous view with approval banner still visible

## Dev Notes

- **Mode enforcement:** The operating mode is checked at the pipeline level (Lobster pipeline gate-decision step). In Supervised mode, the gate pauses. In YOLO mode (Story 15.2), the gate auto-approves.
- **WebSocket messages:** New message types needed: `approval.pending` (system to dashboard), `user.approve` and `user.reject` (dashboard to system).
- **Pipeline integration:** The Lobster pipeline `gate-decision` step has two paths: `on_pass: create-pr` and `on_fail: retry-dev`. In Supervised mode, the step waits for user decision before taking either path.

### UX DESIGN DETAILS

- **Approval banner:** Grey-800 bg, Amber-500 left border (4px), padding 12px, rounded-md. Full width within active view area.
- **[Approve] button:** Emerald-500 bg, white text, py-2 px-4, rounded-md
- **[Reject] button:** Red-500 bg, white text, py-2 px-4, rounded-md
- **[Inspect Evidence] button:** Ghost style — transparent bg, Indigo-500 text, hover Grey-800 bg
- **Alert icon:** [!] in Amber-500 circle, left of banner text
- **Banner stacking:** 8px vertical gap between stacked banners. "+N more" as Ghost button below.
- **Typography:** Banner text 14px/20px Inter, story ID in semibold
- **Banner appears with slide-down animation (200ms) from top of view area**

### Project Structure Notes

- Create `src/services/operatingMode.ts`
- Create `src/components/shell/ApprovalBanner.tsx`
- Create `src/stores/approvalStore.ts`

### References

- [Source: architecture.md#C7 — Verification Gate Protocol, gate-decision step]
- [Source: architecture.md#C9 — Controls, Approval gates]
- [Source: prd.md#FR71, FR110]
- [Source: ux-design.md#ApprovalGateBanner]
- [Source: ux-design.md#ComponentTokens — Buttons]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
