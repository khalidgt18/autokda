# Story 13.4: YOLO Review Queue View

Status: ready-for-dev

## Story

As a user,
I want to review all best-effort decisions the system made in YOLO mode,
so that I can accept or override decisions that may need human judgment.

## Acceptance Criteria

**Given** the YOLO Review Queue view tab is selected
**When** the view renders
**Then** it displays all best-effort decisions from yolo-decisions.json [FR107]
**And** each decision card shows: decision ID, asking agent, original question, spec context, system's decision, confidence percentage
**And** confidence badge: green >80%, amber 50-80%, red <50%
**And** [Accept] confirms the decision
**And** [Override] opens inline text input — override propagates through Source of Truth like a regular solicitation response
**And** [Accept All Shown] button for rapid triage of high-confidence decisions

## Tasks / Subtasks

- [ ] Task 1: Create YoloQueueView component (AC: #1)
  - [ ] 1.1 Create `src/components/views/YoloQueueView.tsx`
  - [ ] 1.2 Header: "YOLO REVIEW QUEUE" with [Accept All Shown] button right-aligned
  - [ ] 1.3 List layout: decisions sorted by recency (newest first)
  - [ ] 1.4 Subscribe to store for decisions from `.system/yolo-decisions.json` data

- [ ] Task 2: Implement decision cards (AC: #2)
  - [ ] 2.1 Create `src/components/views/yolo/DecisionCard.tsx`
  - [ ] 2.2 Decision ID (e.g., "#7") in header
  - [ ] 2.3 Asking agent: icon + name
  - [ ] 2.4 Original question: full text in 14px/20px Inter
  - [ ] 2.5 Spec context: file path and section reference, clickable to open in spec viewer
  - [ ] 2.6 System's decision: the best-effort answer text
  - [ ] 2.7 Confidence percentage: number + badge
  - [ ] 2.8 Card styling: Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px

- [ ] Task 3: Implement confidence badge (AC: #3)
  - [ ] 3.1 Confidence badge as colored pill
  - [ ] 3.2 >80%: Emerald-500 filled pill with white text
  - [ ] 3.3 50-80%: Amber-500 filled pill with white text
  - [ ] 3.4 <50%: Red-500 filled pill with white text
  - [ ] 3.5 Badge: border-radius 9999px, padding 2px 8px, 12px semibold

- [ ] Task 4: Implement Accept action (AC: #4)
  - [ ] 4.1 [Accept] button: Ghost style, Emerald-500 text, hover Emerald-900/30 bg
  - [ ] 4.2 On click: send acceptance via WebSocket, remove card from list with fade-out animation (200ms)
  - [ ] 4.3 Toast notification: "Decision #{id} accepted"

- [ ] Task 5: Implement Override action (AC: #5)
  - [ ] 5.1 [Override] button: Ghost style, Amber-500 text
  - [ ] 5.2 On click: expand card to show inline text input below the decision
  - [ ] 5.3 Text input: Grey-900 bg, Grey-700 border, rounded-md, placeholder "Your preferred answer..."
  - [ ] 5.4 [Submit Override] button appears next to input
  - [ ] 5.5 On submit: send override as `user.solicitation_response` WebSocket message — propagates through Source of Truth
  - [ ] 5.6 Card removed after submission with fade-out animation

- [ ] Task 6: Implement Accept All Shown (AC: #6)
  - [ ] 6.1 [Accept All Shown] button: Indigo-600 bg, white text, py-2 px-4
  - [ ] 6.2 Confirmation dialog: "Accept all {N} visible decisions?"
  - [ ] 6.3 On confirm: batch accept all currently displayed decisions
  - [ ] 6.4 All cards fade out simultaneously
  - [ ] 6.5 Toast: "All {N} decisions accepted"

- [ ] Task 7: Implement tab badge for unreviewed count
  - [ ] 7.1 YOLO Queue tab shows amber dot badge with unreviewed decision count
  - [ ] 7.2 Badge count updates when new decisions arrive or decisions are accepted/overridden

## Dev Notes

- **Data source:** Decisions from `.system/yolo-decisions.json`. Structure: `{ decisions: [{ id, agent, question, spec_context, decision, confidence, timestamp }] }`.
- **Override propagation:** When user overrides a YOLO decision, the override is sent through the Source of Truth agent just like a regular solicitation response. The Source of Truth will cross-reference and potentially detect contradictions per the standard flow (FR11d-FR11f).
- **Security note:** `.system/yolo-decisions.json` is not mounted in worker containers per NFR12. Dashboard accesses it via the Gateway.

### UX DESIGN DETAILS

- **Decision cards:** Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px (UX7)
- **Confidence badge:** Filled pills, 12px semibold. Green >80% (#10B981), Amber 50-80% (#F59E0B), Red <50% (#EF4444)
- **Accept button:** Ghost style, Emerald-500 text, hover Emerald-900/30 bg
- **Override button:** Ghost style, Amber-500 text
- **Accept All Shown:** Indigo-600 bg, white text, py-2 px-4, rounded-md (Primary button)
- **Override input:** Grey-900 bg, Grey-700 border, rounded-md, 14px/20px Inter
- **Card fade-out:** `opacity 1→0` over 200ms, then height collapse
- **Typography:** Question text 14px/20px Inter, spec context 12px/16px Inter Grey-400, decision text 14px/20px Inter
- **Tab badge:** Amber-500, 6px dot at top-right of "YOLO Queue" tab text

### Project Structure Notes

- Create `src/components/views/YoloQueueView.tsx`
- Create `src/components/views/yolo/DecisionCard.tsx`
- Create `src/stores/yoloStore.ts`

### References

- [Source: architecture.md#C9 — Secondary Views, YOLO Review Queue]
- [Source: architecture.md#C1 — Source of Truth, YOLO mode decisions]
- [Source: prd.md#FR107]
- [Source: ux-design.md#YOLOReviewQueue]
- [Source: ux-design.md#ComponentTokens — Cards, Badges/Pills, Buttons]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
