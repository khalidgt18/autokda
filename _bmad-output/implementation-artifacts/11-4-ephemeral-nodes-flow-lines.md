# Story 11.4: Center Panel — Ephemeral Nodes & Flow Lines

Status: ready-for-dev

## Story

As a user,
I want ephemeral container nodes to appear and disappear with animations and animated flow lines between nodes,
so that I can see the living topology of the system in real time.

## Acceptance Criteria

**Given** the live system map is rendered
**When** containers spin up or terminate
**Then** ephemeral nodes appear below permanent nodes, positioned by story dependency [FR79]
**And** spin-up animation: fade in over 300ms with expand effect, connection line draws from BMad Master
**And** termination animation: dims and shrinks over 500ms, ghost outline remains 3 seconds with checkmark (approved) or X (rejected)
**And** QA Verifier nodes are visually distinct with verification badge icon
**And** animated directional flow lines (SVG paths with CSS animation) between nodes carry floating labels [FR80]
**And** labels show current actions (e.g., "Story 2.1 assigned", "Verification: testing use case 3/7")
**And** each node card displays: persona icon, status (idle/thinking/executing/verifying/blocked), story, branch, token count, elapsed time [FR81]
**And** dashboard remains responsive at 60fps with up to 30 nodes [NFR16]

## Tasks / Subtasks

- [ ] Task 1: Create EphemeralNode custom React Flow component (AC: #1, #6)
  - [ ] 1.1 Create `src/components/dashboard/center-panel/EphemeralNode.tsx`
  - [ ] 1.2 Card dimensions: 160px x 100px (slightly smaller than permanent nodes)
  - [ ] 1.3 Display: persona icon, status dot + label, story ID, branch name, mini progress indicator
  - [ ] 1.4 Token count (formatted: "12.4K") and elapsed time in micro font (10px/14px)
  - [ ] 1.5 Card styling: Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px
  - [ ] 1.6 Position below permanent nodes, arranged left-to-right by dependency order, top-to-bottom for parallel tracks

- [ ] Task 2: Implement spin-up animation (AC: #2)
  - [ ] 2.1 On `container.started` WebSocket event, add new node to React Flow
  - [ ] 2.2 Animation: `opacity 0→1, scale 0.8→1` over 300ms, ease-out
  - [ ] 2.3 Draw connection line from BMad Master node to new ephemeral node
  - [ ] 2.4 Use CSS transitions or framer-motion for smooth animation

- [ ] Task 3: Implement termination animation (AC: #3)
  - [ ] 3.1 On `container.terminated` WebSocket event, begin termination sequence
  - [ ] 3.2 Dim and shrink: `opacity 1→0.3, scale 1→0.9` over 500ms
  - [ ] 3.3 Then fade to 0 over 200ms
  - [ ] 3.4 Ghost outline: dashed border, Grey-600 (#4B5563), persists 3 seconds then fades
  - [ ] 3.5 Overlay icon: checkmark (Emerald-500) if approved, X (Red-500) if rejected
  - [ ] 3.6 Remove node from React Flow after ghost fades

- [ ] Task 4: Create QA Verifier distinct node variant (AC: #4)
  - [ ] 4.1 Add verification badge icon to QA Verifier nodes
  - [ ] 4.2 Amber-400 icon color for QA Verifier
  - [ ] 4.3 Show "Testing use case N/M" with small progress bar inside card
  - [ ] 4.4 Bordered with distinct QA verification styling

- [ ] Task 5: Implement animated flow lines (AC: #5)
  - [ ] 5.1 Create `src/components/dashboard/center-panel/AnimatedEdge.tsx` as custom React Flow edge
  - [ ] 5.2 SVG paths with CSS animation: dash-offset animation, 2s cycle, direction indicates data flow
  - [ ] 5.3 Floating labels on edges showing current actions
  - [ ] 5.4 Labels show on hover by default; show persistently with traveling dot animation when message actively being sent
  - [ ] 5.5 Label examples: "Story 2.1 assigned", "Proof submitted", "Verification: use case 3/7", "Query: checkout tax rules?"

- [ ] Task 6: Implement floating labels on flow lines (AC: #5, #6)
  - [ ] 6.1 Create `src/components/dashboard/center-panel/FlowLabel.tsx`
  - [ ] 6.2 Position label along SVG path midpoint
  - [ ] 6.3 Update label text from WebSocket events (`container.status`, `pipeline.step`)
  - [ ] 6.4 Small (12px) Inter font, Grey-50 text on Grey-800 background pill

- [ ] Task 7: Performance optimization for 60fps at 30 nodes (AC: #7)
  - [ ] 7.1 Use React.memo on all node and edge components
  - [ ] 7.2 Batch state updates from WebSocket
  - [ ] 7.3 Use CSS animations (GPU-accelerated) instead of JavaScript-driven animations
  - [ ] 7.4 Virtualize off-screen nodes if React Flow supports it
  - [ ] 7.5 Profile with Chrome DevTools to verify 60fps target
  - [ ] 7.6 Limit concurrent animations (max 5 node transitions at once)

## Dev Notes

- **React Flow edges:** Register `AnimatedEdge` as a custom edge type. Use `edgeTypes` prop on ReactFlow component.
- **Node positioning algorithm:** Use a simple layout: permanent nodes in fixed top row, ephemeral nodes auto-positioned below using story dependency data from `bmm-workflow-status.yaml`. Parallel tracks (no dependency between them) arranged vertically side-by-side.
- **WebSocket events consumed:** `container.started`, `container.status`, `container.terminated`, `pipeline.step`
- **Reduced motion (UX16):** When `prefers-reduced-motion` is active, skip all animations — nodes appear/disappear instantly, flow lines are static, no traveling dots.

### UX DESIGN DETAILS

- **Ephemeral node cards:** 160px x 100px. Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px. (UX7)
- **Node appear animation:** `opacity 0→1, scale 0.8→1` over 300ms, ease-out (UX9)
- **Node terminate animation:** `opacity 1→0.3, scale 1→0.9` over 500ms, then fade to 0 over 200ms (UX9)
- **Ghost outline:** Dashed border, Grey-600 (#4B5563), persists 3 seconds then fades (UX9)
- **Flow line pulse:** SVG dash-offset animation, 2s cycle (UX10)
- **Status indicator dots:** Same animations as permanent nodes (UX8)
- **Agent colors:** Dev=Blue-400, QA Verifier=Amber-400 with verification badge
- **Mini metrics:** 10px/14px micro font, Inter
- **Hover behavior:** Card border transitions to agent color (200ms)
- **Selected state:** 2px agent color border + box-shadow glow (agent color at 20% opacity)

### Project Structure Notes

- Create `src/components/dashboard/center-panel/EphemeralNode.tsx`
- Create `src/components/dashboard/center-panel/AnimatedEdge.tsx`
- Create `src/components/dashboard/center-panel/FlowLabel.tsx`
- Update `src/stores/systemMapStore.ts` to handle ephemeral node lifecycle

### References

- [Source: architecture.md#C9 — Center Panel — Live System Map]
- [Source: prd.md#FR79, FR80, FR81]
- [Source: ux-design.md#CenterPanel-EphemeralNodes]
- [Source: ux-design.md#FlowLines]
- [Source: ux-design.md#AnimationSpecifications]
- [Source: ux-design.md#ComponentTokens — Cards]
- [Source: ux-design.md#Accessibility — Reduced motion]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
