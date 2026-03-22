# Story 11.3: Center Panel — Live System Map (Permanent Nodes & Blackboard)

Status: ready-for-dev

## Story

As a user,
I want a live React Flow node graph showing the three permanent agents connected via a shared blackboard visualization,
so that I can see the system's brain at a glance.

## Acceptance Criteria

**Given** the dashboard is loaded and the Dashboard view is active
**When** the center panel renders
**Then** it displays a React Flow canvas [FR77]
**And** three permanent agent nodes are pinned to the top in a horizontal arrangement [FR78]
**And** between them, a visual blackboard element (rounded rectangle with subtle texture) connects all three with bidirectional lines
**And** when any agent posts to the blackboard, a pulse animation travels along its connection line
**And** the blackboard shows a mini counter: open concerns count and overall confidence percentage
**And** blackboard glow color reflects system health: green (>80%, 0 deadlocks), amber (50-80% or concerns investigating), red (<50% or deadlock active)
**And** canvas controls: zoom in/out, fit-to-view, minimap toggle, click-drag pan
**And** initial render completes under 3 seconds with up to 20 nodes [NFR3]

## Tasks / Subtasks

- [ ] Task 1: Set up React Flow canvas (AC: #1)
  - [ ] 1.1 Install `reactflow` package
  - [ ] 1.2 Create `src/components/dashboard/center-panel/SystemMap.tsx`
  - [ ] 1.3 Configure React Flow with dark theme background (Grey-950 #030712)
  - [ ] 1.4 Set up React Flow provider and state

- [ ] Task 2: Create permanent agent node components (AC: #2)
  - [ ] 2.1 Create `src/components/dashboard/center-panel/PermanentNode.tsx` as custom React Flow node
  - [ ] 2.2 Node card dimensions: 180px x 120px
  - [ ] 2.3 Node header: agent icon (color-coded) + name
  - [ ] 2.4 Status indicator: 8px colored dot + label with CSS animation per state (idle=grey pulse 1s, thinking=amber pulse 2s, executing=green steady, verifying=blue sweep, blackboard-active=purple pulse 0.5s, blocked=red pulse 0.3s)
  - [ ] 2.5 Current activity: single line of text (e.g., "Indexing specs/compliance.md")
  - [ ] 2.6 Mini metrics: token count (formatted "12.4K"), elapsed time since last action (10px/14px micro font)
  - [ ] 2.7 Pin three nodes horizontally at top of canvas
  - [ ] 2.8 Card styling: Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px. Hover: border transitions to agent color (200ms). Selected: 2px agent color border + box-shadow glow at 20% opacity.

- [ ] Task 3: Create blackboard visualization element (AC: #3)
  - [ ] 3.1 Create `src/components/dashboard/center-panel/BlackboardViz.tsx`
  - [ ] 3.2 Render as rounded rectangle with subtle chalkboard-like texture between the three nodes
  - [ ] 3.3 Draw bidirectional connection lines from each permanent node to the blackboard center
  - [ ] 3.4 Display mini counter: "{N} open concerns | Confidence: {X}%" text overlay on blackboard

- [ ] Task 4: Implement blackboard pulse animation (AC: #4)
  - [ ] 4.1 On WebSocket `blackboard.concern` or `blackboard.confidence` events, trigger pulse animation
  - [ ] 4.2 Pulse travels along the posting agent's connection line to blackboard center, then ripples outward to other two agents
  - [ ] 4.3 Use SVG dash-offset animation (2s cycle) per UX animation specs

- [ ] Task 5: Implement blackboard glow (AC: #5, #6)
  - [ ] 5.1 Apply radial gradient glow centered on blackboard element
  - [ ] 5.2 Green glow: confidence >80% AND 0 deadlocks (Emerald-500)
  - [ ] 5.3 Amber glow: confidence 50-80% OR concerns in investigating status (Amber-500)
  - [ ] 5.4 Red glow: confidence <50% OR deadlock active (Red-500)
  - [ ] 5.5 Gentle pulse cycle: 3s duration
  - [ ] 5.6 Update glow state from WebSocket blackboard data

- [ ] Task 6: Implement canvas controls (AC: #7)
  - [ ] 6.1 Add zoom in/out buttons (bottom-right overlay)
  - [ ] 6.2 Add fit-to-view button
  - [ ] 6.3 Add minimap toggle (React Flow MiniMap component, 150px x 100px, bottom-right corner)
  - [ ] 6.4 Enable click-drag pan on canvas background

- [ ] Task 7: Performance optimization (AC: #8)
  - [ ] 7.1 Measure initial render time — target under 3 seconds with 20 nodes
  - [ ] 7.2 Use React.memo on node components to prevent unnecessary re-renders
  - [ ] 7.3 Batch WebSocket updates to reduce render cycles
  - [ ] 7.4 Use `requestAnimationFrame` for animations

## Dev Notes

- **React Flow:** Use `reactflow` library with custom node types. Register `PermanentNode` and `BlackboardViz` as custom node types.
- **WebSocket data:** Subscribe to `blackboard.confidence`, `blackboard.concern`, `container.status` messages for real-time updates.
- **State management:** Zustand store for node positions, statuses, and blackboard state.
- **Performance:** React Flow handles its own virtualization. Use `nodesDraggable: false` for permanent nodes to keep them pinned.

### UX DESIGN DETAILS

- **Permanent node cards:** 180px x 120px. Grey-900 bg (#111827), 1px Grey-700 (#374151) border, rounded-lg (8px), padding 12px.
- **Agent colors:** SoT=Teal-500 (#14B8A6), BMM=Indigo-500 (#4F46E5), QAG=Emerald-500 (#10B981)
- **Status indicator animations (UX8):**
  - `idle`: grey (#9CA3AF), opacity pulse (1s)
  - `thinking`: amber (#F59E0B), slow pulse (2s)
  - `executing`: green (#10B981), steady glow
  - `verifying`: blue, horizontal sweep
  - `blackboard-active`: purple, bright pulse (0.5s)
  - `blocked`: red (#EF4444), urgent pulse (0.3s)
- **Mini metrics font:** 10px/14px (micro) in Inter
- **Blackboard glow:** Radial gradient, 3s gentle pulse cycle (UX animation specs)
- **Flow line pulse:** SVG dash-offset animation, 2s cycle (UX10)
- **Canvas controls:** Bottom-right overlay. Minimap 150px x 100px.
- **Reduced motion (UX16):** When `prefers-reduced-motion` detected, replace animated dots with static colored borders. Disable glow pulse.

### Project Structure Notes

- Create `src/components/dashboard/center-panel/SystemMap.tsx`
- Create `src/components/dashboard/center-panel/PermanentNode.tsx`
- Create `src/components/dashboard/center-panel/BlackboardViz.tsx`
- Create `src/stores/systemMapStore.ts` (Zustand store)

### References

- [Source: architecture.md#C9 — Center Panel — Live System Map]
- [Source: prd.md#FR77, FR78]
- [Source: ux-design.md#CenterPanel-LiveSystemMap — Permanent Nodes]
- [Source: ux-design.md#BlackboardVisualization]
- [Source: ux-design.md#StatusIndicators]
- [Source: ux-design.md#AnimationSpecifications]
- [Source: ux-design.md#ComponentTokens — Cards]
- [Source: ux-design.md#Accessibility — Reduced motion]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
