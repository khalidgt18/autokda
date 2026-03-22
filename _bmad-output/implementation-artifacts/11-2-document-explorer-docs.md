# Story 11.2: Left Panel — Document Explorer (/docs/ Viewer)

Status: ready-for-dev

## Story

As a user,
I want a read-only /docs/ artifact viewer showing BMAD outputs with status badges and injected tags,
so that I can track the state of all system-generated artifacts.

## Acceptance Criteria

**Given** the dashboard is loaded
**When** the left panel's /docs/ section renders
**Then** it displays all files in /docs/ as a collapsible tree [FR75]
**And** each file shows: authoring agent (icon + name), timestamp, status badge
**And** status badges are color-coded: Drafted (grey), In Dev (blue), Verifying (amber), In Review (purple), Validated (green), Done (green filled), Obsolete (strikethrough grey)
**And** stories created from mid-flight spec changes show an "injected" pill (amber outline) linking to the triggering change [FR76]
**And** files open in a read-only Markdown renderer (no editing)

## Tasks / Subtasks

- [ ] Task 1: Create DocsViewer component with collapsible file tree (AC: #1)
  - [ ] 1.1 Create `src/components/dashboard/left-panel/DocsViewer.tsx`
  - [ ] 1.2 Implement collapsible directory tree for /docs/, /docs/stories/, /docs/epics/
  - [ ] 1.3 Subscribe to WebSocket for docs file list and status updates
  - [ ] 1.4 Section header: "ARTIFACTS" with collapse toggle [v] button

- [ ] Task 2: Display file metadata (AC: #2)
  - [ ] 2.1 Create `AgentIcon` component with per-persona icons and colors (SoT=teal, BMM=indigo, QAG=emerald, Dev=blue, etc.)
  - [ ] 2.2 Show agent icon + agent name below each file name
  - [ ] 2.3 Display timestamp (relative) below agent info

- [ ] Task 3: Implement status badges (AC: #3)
  - [ ] 3.1 Create `StatusBadge` component as color-coded pills
  - [ ] 3.2 Drafted: grey fill (#9CA3AF bg, white text)
  - [ ] 3.3 In Dev: blue fill (Blue-500 bg, white text)
  - [ ] 3.4 Verifying: amber fill (Amber-500 bg, white text)
  - [ ] 3.5 In Review: purple fill (Purple-500 bg, white text)
  - [ ] 3.6 Validated: green outline (Emerald-500 border, Emerald-500 text)
  - [ ] 3.7 Done: green fill (Emerald-500 bg, white text)
  - [ ] 3.8 Obsolete: grey with strikethrough text (#9CA3AF, strikethrough)
  - [ ] 3.9 Badge styling: border-radius 9999px, padding 2px 8px, 12px semibold font

- [ ] Task 4: Implement injected story pill (AC: #4)
  - [ ] 4.1 Create `InjectedPill` component: amber outline pill ("injected" text)
  - [ ] 4.2 Amber-500 border, Amber-500 text, transparent background
  - [ ] 4.3 On click: navigate to Timeline view filtered to the triggering spec change event
  - [ ] 4.4 Read `injected` and `injected_from` from story frontmatter to determine display

- [ ] Task 5: Implement read-only Markdown renderer (AC: #5)
  - [ ] 5.1 Create `MarkdownRenderer` component using react-markdown or similar
  - [ ] 5.2 Style for dark mode: Grey-900 background, Grey-50 text
  - [ ] 5.3 Clicking a file opens renderer in the left panel (replaces tree temporarily) with back button
  - [ ] 5.4 No editing controls — view only

## Dev Notes

- **Data source:** File metadata comes from WebSocket updates. Story frontmatter (status, persona, injected, injected_from) parsed from `/docs/stories/*.md` files.
- **Status mapping:** Map story frontmatter `status` field values (drafted, in-dev, verifying, in-review, validated, done, obsolete) to badge colors.
- **Agent icon mapping:** Use persona field from story frontmatter to determine agent icon. Permanent agents have dedicated icons.

### UX DESIGN DETAILS

- **Location:** Bottom half of left panel, separated from /specs/ by draggable divider
- **Typography:** File names in `Inter` 14px/20px body. Metadata in `Inter` 12px/16px small. (UX5)
- **Badge styles per UX7:** border-radius 9999px, padding 2px 8px, font 12px semibold
- **Agent colors:** SoT=Teal-500 (#14B8A6), BMM=Indigo-500 (#4F46E5), QAG=Emerald-500 (#10B981), Dev=Blue-400, QA Verifier=Amber-400 (UX4)
- **Injected pill:** Amber outline variant — Amber-500 border + Amber-500 text
- **Surface:** Grey-900 (#111827) background, Grey-700 (#374151) borders
- **Spacing:** 4px grid, items spaced 8px vertically

### Project Structure Notes

- Create `src/components/dashboard/left-panel/DocsViewer.tsx`
- Create `src/components/shared/StatusBadge.tsx`
- Create `src/components/shared/AgentIcon.tsx`
- Create `src/components/shared/InjectedPill.tsx`
- Create `src/components/shared/MarkdownRenderer.tsx`

### References

- [Source: architecture.md#C9 — Admin Dashboard, Left Panel — Document Explorer]
- [Source: prd.md#FR75]
- [Source: prd.md#FR76]
- [Source: ux-design.md#LeftPanel-DocumentExplorer — Bottom Section: /docs/ Artifact Viewer]
- [Source: ux-design.md#ComponentTokens — Badges/Pills]
- [Source: ux-design.md#ColorPalette — Agent Colors]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
