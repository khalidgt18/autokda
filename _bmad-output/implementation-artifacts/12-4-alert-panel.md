# Story 12.4: Alert Panel — Deadlock Escalation UI

Status: ready-for-dev

## Story

As a user,
I want the alert panel to activate on deadlock showing full context from all three agents,
so that I can make informed decisions with complete evidence.

## Acceptance Criteria

**Given** a concern reaches `deadlock` status
**When** the alert panel activates
**Then** it slides in as a 600px overlay panel or top banner [FR93]
**And** displays three agent sections with their positions:
**And** Source of Truth: spec citations with "View in context" links [FR94]
**And** QA Guardian: test evidence with screenshots (thumbnails, click to lightbox), measurements, traces [FR94]
**And** BMad Master: feasibility analysis and resource impact [FR94]
**And** multi-line text area for user response with placeholder text
**And** note: "Source of Truth will cross-reference your response against existing specs before applying changes"
**And** [Submit Response] and [Defer for Later] buttons [FR95]
**And** after resolution, alert moves to Resolved Archive with toast notification [FR96]
**And** when alerts are pending on a different view, Dashboard tab shows red pulsing badge
**And** focus management: on activation, focus moves to alert panel; on dismiss, returns to previous focus (UX15)

## Tasks / Subtasks

- [ ] Task 1: Create AlertPanel overlay component (AC: #1)
  - [ ] 1.1 Create `src/components/views/alerts/AlertPanel.tsx`
  - [ ] 1.2 Slide-in overlay panel: 600px width, from right side, overlaying detail drawer
  - [ ] 1.3 At compact breakpoint: render as top banner instead of side overlay
  - [ ] 1.4 Grey-800 (#1F2937) background, Grey-700 border-left
  - [ ] 1.5 Header: "[!] ALERT: Concern #{id} — DEADLOCK — Needs Your Input" in Red-500 text
  - [ ] 1.6 Scrim behind panel (semi-transparent black overlay on rest of page)

- [ ] Task 2: Implement agent position sections (AC: #2, #3, #4, #5)
  - [ ] 2.1 Create `src/components/views/alerts/AgentSection.tsx`
  - [ ] 2.2 Three sections, each with agent icon, color bar (left border in agent color), and agent name header
  - [ ] 2.3 Source of Truth section: Teal-500 left border. Spec citations with file path, section, paragraph text. "View in context" link (opens spec in left panel).
  - [ ] 2.4 QA Guardian section: Emerald-500 left border. Test evidence with screenshots (thumbnails, click to lightbox), numerical measurements, network trace data.
  - [ ] 2.5 BMad Master section: Indigo-500 left border. Feasibility analysis text, resource impact estimate (story points, timeline).

- [ ] Task 3: Implement user response area (AC: #6, #7)
  - [ ] 3.1 "YOUR RESPONSE:" label in 16px/24px Inter semibold
  - [ ] 3.2 Multi-line text area: Grey-900 bg, Grey-700 border, rounded-md, min-height 80px
  - [ ] 3.3 Placeholder text: "Your decision — e.g., 'Under 3 seconds. Add to specs.'"
  - [ ] 3.4 Below textarea: note in Grey-400 italic text: "Source of Truth will cross-reference your response against existing specs before applying changes."

- [ ] Task 4: Implement action buttons (AC: #8)
  - [ ] 4.1 [Submit Response] button: Indigo-600 bg, white text, py-2 px-4, rounded-md. Disabled when textarea empty.
  - [ ] 4.2 [Defer for Later] button: Ghost style, Grey-300 text, transparent bg
  - [ ] 4.3 On Submit: send `user.alert_response` WebSocket message with `{ concern_id, decision }`
  - [ ] 4.4 On Defer: close panel, concern remains in deadlock state

- [ ] Task 5: Implement resolution flow (AC: #9)
  - [ ] 5.1 After submission and resolution, close alert panel
  - [ ] 5.2 Show toast notification: "Concern #{id} resolved" — bottom-right, auto-dismiss after 5s
  - [ ] 5.3 Alert moves to Resolved Archive
  - [ ] 5.4 If Source of Truth detects contradiction, a follow-up alert appears in same panel

- [ ] Task 6: Implement pending alert badge (AC: #10)
  - [ ] 6.1 When alert panel is active but user is on a different tab view
  - [ ] 6.2 Dashboard tab shows red pulsing dot badge (6px, Red-500, CSS pulse animation 0.3s)
  - [ ] 6.3 Subscribe to `alert.deadlock` WebSocket events for new alerts

- [ ] Task 7: Implement focus management (AC: #11)
  - [ ] 7.1 On panel activation: store currently focused element reference
  - [ ] 7.2 Move focus to alert panel header
  - [ ] 7.3 Trap focus within panel (Tab cycles through panel elements only)
  - [ ] 7.4 On dismiss: restore focus to previously focused element
  - [ ] 7.5 Use `role="alertdialog"` with `aria-label` describing the alert
  - [ ] 7.6 `aria-live="assertive"` for screen reader announcement of deadlock

## Dev Notes

- **WebSocket events:** Subscribe to `alert.deadlock` for new alerts. Send `user.alert_response` for user decisions.
- **Contradiction handling:** If Source of Truth detects contradiction after user submission (FR11d-FR11f), a follow-up solicitation appears. This is handled by the Source of Truth agent posting back; the UI shows a new alert within the same panel context.
- **Lightbox:** Reuse `ScreenshotLightbox` component from Story 11.6.
- **Toast notification:** Create a reusable toast component or use an existing library.

### UX DESIGN DETAILS

- **Panel:** 600px width overlay, Grey-800 (#1F2937) bg, slides from right (300ms transition)
- **Agent section left borders:** SoT=Teal-500 (#14B8A6), QAG=Emerald-500 (#10B981), BMM=Indigo-500 (#4F46E5), 4px width
- **Screenshot thumbnails:** 80px height, rounded-md, click to lightbox with alt text
- **Response textarea:** Grey-900 bg, Grey-700 border, rounded-md, min-height 80px, 14px/20px Inter
- **Submit button:** Indigo-600 bg, white text, py-2 px-4, rounded-md (Primary button style)
- **Defer button:** Ghost style — transparent bg, Grey-300 text, hover Grey-800 bg
- **Toast:** Grey-800 bg, Grey-50 text, rounded-lg, shadow, bottom-right, auto-dismiss 5s
- **Red pulsing badge:** 6px Red-500, CSS animation pulse 0.3s cycle
- **Focus ring:** 2px solid white with 2px offset (UX15)
- **Compact breakpoint:** Panel becomes top banner instead of side overlay

### Project Structure Notes

- Create `src/components/views/alerts/AlertPanel.tsx`
- Create `src/components/views/alerts/AgentSection.tsx`
- Create `src/components/shared/Toast.tsx`
- Create `src/stores/alertStore.ts`

### References

- [Source: architecture.md#C9 — Alert Panel]
- [Source: architecture.md#C4 — Shared Blackboard, concern lifecycle]
- [Source: prd.md#FR93, FR94, FR95, FR96]
- [Source: ux-design.md#AlertPanel]
- [Source: ux-design.md#Accessibility — Focus management]
- [Source: ux-design.md#InteractionPatterns — Click-to-Drill-Down]
- [Source: ux-design.md#ComponentTokens — Buttons]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
