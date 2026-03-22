# Story 11.7: Dashboard Shell — Global Layout & WebSocket Connection

Status: ready-for-dev

## Story

As a user,
I want the dashboard to have a persistent shell with top bar, tab bar, and WebSocket connection to the Gateway,
so that I always have navigation, global controls, and real-time data.

## Acceptance Criteria

**Given** the dashboard URL is loaded in a browser
**When** the application initializes
**Then** the global shell renders: 48px top bar, 40px tab bar, 48px solicitation bar at bottom (UX2)
**And** the three-panel layout renders with CSS Grid: `minmax(250px, 350px) 1fr minmax(380px, 500px)` plus bottom blackboard feed (UX1)
**And** panel dividers are draggable for user customization
**And** WebSocket connects to `ws://127.0.0.1:18789` with auto-reconnect on disconnect
**And** tab bar shows tabs: Dashboard, Confidence, Concerns, Stories, Timeline, Cost, YOLO Queue, Evidence, Config (UX3)
**And** each tab shows a dot badge for pending items (e.g., red badge on Concerns for deadlocked count)
**And** dashboard requires authentication (basic auth minimum) [NFR11]
**And** dark mode only — Grey-950 background, agent-specific colors (UX4, UX11)
**And** typography: Inter for UI, JetBrains Mono for code (UX5)

## Tasks / Subtasks

- [ ] Task 1: Create App Shell component (AC: #1)
  - [ ] 1.1 Create `src/components/shell/AppShell.tsx` as root layout component
  - [ ] 1.2 Fixed top bar: 48px height, Grey-900 background, Grey-700 bottom border
  - [ ] 1.3 Tab bar: 40px height, below top bar
  - [ ] 1.4 Solicitation bar: 48px height, pinned to bottom of viewport
  - [ ] 1.5 Active view area fills remaining space between tab bar and solicitation bar

- [ ] Task 2: Implement Top Bar (AC: #1)
  - [ ] 2.1 Create `src/components/shell/TopBar.tsx`
  - [ ] 2.2 Left: "AutoKDA" logo/title in Inter semibold, clickable to return to Dashboard view
  - [ ] 2.3 Center: Mode toggle placeholder (segmented control — detailed in Story 15.3)
  - [ ] 2.4 Right: Pause button (||), Resume button (>), Stop button (red outline)
  - [ ] 2.5 Button styles: Pause/Resume = Ghost buttons, Stop = Danger (Red-600 bg initially as outline)

- [ ] Task 3: Implement Tab Bar (AC: #5, #6)
  - [ ] 3.1 Create `src/components/shell/TabBar.tsx`
  - [ ] 3.2 Horizontal tab strip: Dashboard, Confidence, Concerns, Stories, Timeline, Cost, YOLO Queue, Evidence, Config
  - [ ] 3.3 Active tab: Indigo-600 bottom border (2px), Grey-50 text
  - [ ] 3.4 Inactive tab: Grey-400 text, hover Grey-300
  - [ ] 3.5 Dot badge component: small colored circle (6px) at top-right of tab text
  - [ ] 3.6 Badge colors: red for deadlocked concerns count, amber for unreviewed YOLO decisions
  - [ ] 3.7 Keyboard shortcut: 1-9 keys switch tabs by position

- [ ] Task 4: Implement CSS Grid three-panel layout (AC: #2)
  - [ ] 4.1 Create `src/components/dashboard/DashboardLayout.tsx`
  - [ ] 4.2 CSS Grid: `grid-template-columns: minmax(250px, 350px) 1fr minmax(380px, 500px)`
  - [ ] 4.3 `grid-template-rows: 1fr minmax(120px, 200px)` (main area + blackboard feed)
  - [ ] 4.4 Panel slots render left panel, center panel, right panel, and bottom blackboard feed

- [ ] Task 5: Implement draggable panel dividers (AC: #3)
  - [ ] 5.1 Create `src/components/shared/PanelDivider.tsx`
  - [ ] 5.2 Divider: 4px wide hit target, 1px visible line (Grey-700)
  - [ ] 5.3 Cursor changes to `col-resize` on hover
  - [ ] 5.4 Drag behavior: resize adjacent panels in real-time (follows cursor, no animation needed)
  - [ ] 5.5 Respect min/max constraints per panel
  - [ ] 5.6 Horizontal divider between main area and blackboard feed (cursor: `row-resize`)

- [ ] Task 6: Implement WebSocket connection with auto-reconnect (AC: #4)
  - [ ] 6.1 Create `src/services/websocket.ts` — WebSocket client wrapper
  - [ ] 6.2 Connect to `ws://127.0.0.1:18789`
  - [ ] 6.3 Auto-reconnect with exponential backoff on disconnect (1s, 2s, 4s, 8s, max 30s)
  - [ ] 6.4 Connection status indicator in top bar (green dot = connected, red dot = disconnected with "Reconnecting..." text)
  - [ ] 6.5 Message dispatcher: route incoming messages by `type` field to appropriate Zustand stores
  - [ ] 6.6 Outbound message queue for user actions

- [ ] Task 7: Implement basic authentication (AC: #7)
  - [ ] 7.1 Create login page (`src/components/auth/LoginPage.tsx`)
  - [ ] 7.2 Basic auth: username/password form
  - [ ] 7.3 Session token stored in memory (not localStorage for security)
  - [ ] 7.4 WebSocket connection includes session auth token
  - [ ] 7.5 Redirect to login if not authenticated

- [ ] Task 8: Configure global styles (AC: #8, #9)
  - [ ] 8.1 Configure Tailwind CSS with dark mode colors in `tailwind.config.js`
  - [ ] 8.2 Background: Grey-950 (#030712)
  - [ ] 8.3 Import Inter and JetBrains Mono fonts
  - [ ] 8.4 Set base font to Inter 14px/20px
  - [ ] 8.5 Define agent color tokens in Tailwind config
  - [ ] 8.6 Define spacing scale (4px grid: xs=4, sm=8, md=12, lg=16, xl=24, 2xl=32, 3xl=48)

- [ ] Task 9: Implement responsive breakpoints (AC: #2)
  - [ ] 9.1 Full (>=1440px): three-panel + blackboard feed
  - [ ] 9.2 Standard (1280-1439px): three-panel, narrower left/right panels at min widths
  - [ ] 9.3 Compact (1024-1279px): left panel collapses to 48px icon rail + overlay on click
  - [ ] 9.4 Narrow (<1024px): single panel with bottom nav tabs + "Best experienced on a wider display" warning
  - [ ] 9.5 Right panel at narrow: becomes bottom sheet (60% viewport height)
  - [ ] 9.6 Blackboard feed at compact: collapsible bar, at narrow: becomes dedicated tab

- [ ] Task 10: Implement keyboard shortcuts (AC: #5)
  - [ ] 10.1 Create `src/hooks/useKeyboardShortcuts.ts`
  - [ ] 10.2 1-9: switch tabs by position
  - [ ] 10.3 Esc: close detail drawer / dismiss overlay
  - [ ] 10.4 Space: toggle pause/resume (global)
  - [ ] 10.5 /: focus search in current view
  - [ ] 10.6 ?: open keyboard shortcut reference overlay
  - [ ] 10.7 Ctrl+S: save spec file (when editor focused)
  - [ ] 10.8 Ctrl+Enter: submit solicitation response

## Dev Notes

- **Router:** Use React Router for tab-based navigation. Each tab = a route. Dashboard view is the default route.
- **State management:** Single Zustand store for global app state (current tab, auth, WebSocket connection status). Per-feature stores for domain data.
- **WebSocket architecture:** Single WebSocket connection shared across all components. Message routing via type-based dispatcher to domain-specific stores.
- **Accessibility (UX15):** Tab order: top bar -> tabs -> left panel -> center panel -> right panel -> blackboard feed -> solicitation bar. Focus ring: 2px solid white with 2px offset. aria-labels on all interactive elements. Screen reader: `<main>` with `role="application"`, panels as `<section>` with `aria-label`.
- **Semantic HTML (UX17):** Dashboard view `<main role="application">`, panels as `<section>`, blackboard feed `role="log"` with `aria-live="polite"`.

### UX DESIGN DETAILS

- **Top bar:** 48px height, Grey-900 bg, Grey-700 bottom border. Logo: Inter semibold. (UX2)
- **Tab bar:** 40px height. 14px/20px Inter. Active: Indigo-600 bottom border + Grey-50 text. Inactive: Grey-400 text.
- **Solicitation bar:** 48px height pinned to bottom. Always visible across all views.
- **CSS Grid:** `grid-template-columns: minmax(250px, 350px) 1fr minmax(380px, 500px)`, `grid-template-rows: 1fr minmax(120px, 200px)`. Panel gutters: 1px Grey-700 border. (UX1)
- **Dividers:** 4px hit target, 1px visible line. (UX spacing)
- **Color palette (UX4):**
  - Background: Grey-950 (#030712)
  - Surface: Grey-900 (#111827)
  - Surface elevated: Grey-800 (#1F2937)
  - Border: Grey-700 (#374151)
  - Text primary: Grey-50 (#F9FAFB)
  - Text secondary: Grey-400 (#9CA3AF)
  - Text muted: Grey-500 (#6B7280)
- **Agent colors:** SoT=Teal-500 (#14B8A6), BMM=Indigo-500 (#4F46E5), QAG=Emerald-500 (#10B981)
- **Breakpoints (UX12):** Full >=1440px, Standard 1280-1439, Compact 1024-1279, Narrow <1024
- **Keyboard shortcuts (UX14):** As listed above
- **Focus management (UX15):** Focus ring 2px solid white with 2px offset. Tab order follows visual layout.

### Project Structure Notes

- Create `src/components/shell/AppShell.tsx`
- Create `src/components/shell/TopBar.tsx`
- Create `src/components/shell/TabBar.tsx`
- Create `src/components/dashboard/DashboardLayout.tsx`
- Create `src/components/shared/PanelDivider.tsx`
- Create `src/components/auth/LoginPage.tsx`
- Create `src/services/websocket.ts`
- Create `src/hooks/useKeyboardShortcuts.ts`
- Create `src/stores/appStore.ts` (global app state)
- Update `tailwind.config.js` with custom colors, fonts, spacing

### References

- [Source: architecture.md#C9 — Admin Dashboard]
- [Source: architecture.md#WebSocketMessageSchema]
- [Source: prd.md#FR97-FR99 (solicitation bar), FR109-FR113 (controls)]
- [Source: ux-design.md#GlobalShell — Top Bar, Tab Bar, Solicitation Bar]
- [Source: ux-design.md#DashboardView — Three-Panel Layout]
- [Source: ux-design.md#ColorPalette]
- [Source: ux-design.md#Typography]
- [Source: ux-design.md#Spacing]
- [Source: ux-design.md#ResponsiveDesign — Breakpoints, Panel Collapse]
- [Source: ux-design.md#KeyboardShortcuts]
- [Source: ux-design.md#Accessibility]
- [Source: ux-design.md#SemanticStructure]
- [Source: ux-design.md#TechnologyRecommendations]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
