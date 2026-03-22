# Story 11.1: Left Panel — Document Explorer (/specs/ Browser)

Status: ready-for-dev

## Story

As a user,
I want a /specs/ file browser with editing, timestamps, change indicators, and drag-drop upload,
so that I can view, edit, and manage my specification files directly in the dashboard.

## Acceptance Criteria

**Given** the dashboard is loaded and the Dashboard view is active
**When** the left panel renders
**Then** it displays a file tree of /specs/ with: file names (monospace), last-modified timestamps (relative, absolute on hover), and change indicators [FR74]
**And** yellow dot = file changed since last Source of Truth processing, green check = processed, pulsing yellow = currently indexing
**And** clicking a file opens inline CodeMirror 6 editor with Markdown syntax highlighting and live preview toggle
**And** drag-drop file upload is supported (dashed blue border on drag-over, "Drop to add to /specs/" message)
**And** [+] button opens file creation dialog
**And** saves trigger spec changes detected by Source of Truth on next heartbeat

## Tasks / Subtasks

- [ ] Task 1: Create SpecsBrowser component with file tree (AC: #1)
  - [ ] 1.1 Create `src/components/dashboard/left-panel/SpecsBrowser.tsx`
  - [ ] 1.2 Implement collapsible file tree using recursive component for directory structure
  - [ ] 1.3 Display file names in JetBrains Mono (monospace) font per UX5
  - [ ] 1.4 Show relative timestamps (e.g., "2m ago") with absolute time on hover tooltip
  - [ ] 1.5 Subscribe to WebSocket for file list updates from Gateway

- [ ] Task 2: Implement change indicators (AC: #2)
  - [ ] 2.1 Create `ChangeIndicator` component with three states: yellow dot (changed), green check (processed), pulsing yellow (indexing)
  - [ ] 2.2 Yellow dot: solid 8px circle, Amber-500 (#F59E0B)
  - [ ] 2.3 Green check: 8px circle, Emerald-500 (#10B981) with check icon
  - [ ] 2.4 Pulsing yellow: 8px circle, Amber-500, CSS animation pulse (2s cycle)
  - [ ] 2.5 Map indicator state from `spec-index.json` data via WebSocket

- [ ] Task 3: Integrate CodeMirror 6 inline editor (AC: #3)
  - [ ] 3.1 Install and configure `@codemirror/lang-markdown` for Markdown syntax highlighting
  - [ ] 3.2 Create `SpecEditor` component wrapping CodeMirror 6 with dark theme (Grey-900 bg)
  - [ ] 3.3 Implement live preview toggle (split view or tab switch)
  - [ ] 3.4 Add Ctrl+S save handler that sends `user.spec_edit` WebSocket message
  - [ ] 3.5 Apply standard editing keybindings

- [ ] Task 4: Implement drag-drop file upload (AC: #4)
  - [ ] 4.1 Add drag event handlers (onDragEnter, onDragOver, onDragLeave, onDrop)
  - [ ] 4.2 On drag-over: show dashed blue border (Blue-400) around specs section with "Drop to add to /specs/" message
  - [ ] 4.3 On drop: read file content and send to Gateway via WebSocket
  - [ ] 4.4 Validate dropped files are Markdown (.md) format

- [ ] Task 5: Implement file creation dialog (AC: #5)
  - [ ] 5.1 Create `CreateFileDialog` modal component
  - [ ] 5.2 Fields: file name input (with .md extension validation), initial content textarea
  - [ ] 5.3 On submit: send create file request via WebSocket
  - [ ] 5.4 Style [+] button per component tokens (Ghost button style)

- [ ] Task 6: Wire save triggers (AC: #6)
  - [ ] 6.1 On CodeMirror save, emit `user.spec_edit` message with `{ file, content }` payload
  - [ ] 6.2 Show save confirmation indicator (brief green flash on file name)
  - [ ] 6.3 Change indicator transitions to yellow dot after save (pending SoT processing)

## Dev Notes

- **Stack:** React 18+, CodeMirror 6, Tailwind CSS 3+
- **State management:** Use Zustand store for file tree state, selected file, editor content
- **WebSocket messages consumed:** File list updates from Gateway; messages sent: `user.spec_edit`
- **Layout:** Top half of left panel (250-350px width), split vertically with /docs/ section below via draggable divider. Default 50/50 split.

### UX DESIGN DETAILS

- **Panel width:** `minmax(250px, 350px)` per CSS Grid spec (UX1)
- **Typography:** File names in `JetBrains Mono` 14px/20px body. Timestamps in `Inter` 12px/16px small. (UX5)
- **Colors:** Background Grey-950 (#030712), panel surface Grey-900 (#111827), border Grey-700 (#374151). (UX4)
- **Section header:** "SPECIFICATIONS" label with [+] button right-aligned. Heading 2: 16px/24px Inter semibold.
- **Change indicator dots:** 8px circles with CSS animations per UX8
- **Spacing:** 4px grid. Card padding 12px, list item vertical spacing 8px (sm). (UX6)
- **Drag-drop zone:** Bottom of specs section. Dashed Blue-400 border on drag-over.
- **Hover behavior:** File row hover: border transitions to subtle highlight (200ms). (UX7)
- **Dark mode only.** (UX11)

### Project Structure Notes

- Create `src/components/dashboard/left-panel/SpecsBrowser.tsx`
- Create `src/components/dashboard/left-panel/SpecEditor.tsx`
- Create `src/components/dashboard/left-panel/CreateFileDialog.tsx`
- Create `src/components/dashboard/left-panel/ChangeIndicator.tsx`
- Create `src/stores/specsStore.ts` (Zustand store for specs file tree state)

### References

- [Source: architecture.md#C9 — Admin Dashboard]
- [Source: prd.md#FR74]
- [Source: ux-design.md#LeftPanel-DocumentExplorer]
- [Source: ux-design.md#ColorPalette]
- [Source: ux-design.md#Typography]
- [Source: ux-design.md#ComponentTokens]
- [Source: ux-design.md#TechnologyRecommendations — CodeMirror 6]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
