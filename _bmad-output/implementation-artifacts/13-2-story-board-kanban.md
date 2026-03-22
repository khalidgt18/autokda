# Story 13.2: Story Board Kanban View

Status: ready-for-dev

## Story

As a user,
I want a Kanban board showing all stories with their current status,
so that I can see the flow of work through the pipeline.

## Acceptance Criteria

**Given** the Story Board view tab is selected
**When** the view renders
**Then** it displays seven columns: Backlog, In Dev, Verifying, In Review, Validated, Done, Obsolete [FR105]
**And** each story card shows: story ID and title, assigned container icon, branch name, verification status, dependency indicators, injected tag (if applicable), priority indicator
**And** cards are NOT manually draggable — positions reflect system state driven by BMad Master
**And** clicking a card opens a story detail slide-over: full story content, linked spec sections, verification evidence, git history

## Tasks / Subtasks

- [ ] Task 1: Create StoryBoardView component with columns (AC: #1)
  - [ ] 1.1 Create `src/components/views/StoryBoardView.tsx`
  - [ ] 1.2 Header: "STORY BOARD" label
  - [ ] 1.3 Seven columns in horizontal layout with equal spacing
  - [ ] 1.4 Column headers: Backlog, In Dev, Verifying, In Review, Validated, Done, Obsolete
  - [ ] 1.5 Column background: slightly differentiated (Grey-900 with subtle variation)
  - [ ] 1.6 Horizontal scroll if columns exceed viewport width

- [ ] Task 2: Implement story cards (AC: #2)
  - [ ] 2.1 Create `src/components/views/stories/StoryCard.tsx`
  - [ ] 2.2 Story ID and title (truncated to 2 lines with ellipsis)
  - [ ] 2.3 Assigned container icon (if active): agent icon with status dot
  - [ ] 2.4 Branch name in JetBrains Mono 12px
  - [ ] 2.5 Verification status: pass/fail count if in verifying column
  - [ ] 2.6 Dependency indicators: "blocked by: S-2.1, S-3.1" text or lock icon if blocked
  - [ ] 2.7 Injected tag: amber outline pill "injected" with link to originating concern/change (FR76)
  - [ ] 2.8 Priority indicator: small colored dot (HIGH=Red, MED=Amber, LOW=Grey)
  - [ ] 2.9 Card styling: Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px

- [ ] Task 3: Ensure cards are not manually draggable (AC: #3)
  - [ ] 3.1 Do NOT implement drag-and-drop on cards
  - [ ] 3.2 Card positions driven entirely by `status` field from story frontmatter
  - [ ] 3.3 Cards animate between columns when status changes (200ms slide transition)
  - [ ] 3.4 Status updates arrive via WebSocket `pipeline.step` events

- [ ] Task 4: Implement story detail slide-over (AC: #4)
  - [ ] 4.1 Create `src/components/views/stories/StoryDetailSlideOver.tsx`
  - [ ] 4.2 Slide-over panel from right: 500px width, Grey-800 bg
  - [ ] 4.3 Full story content: rendered Markdown from story file
  - [ ] 4.4 Linked spec sections: list of spec sections from `spec_sections` frontmatter, clickable to open in left panel
  - [ ] 4.5 Verification evidence: link to Verification Evidence View filtered to this story
  - [ ] 4.6 Git history: commits on the story's branch, rendered with standard diff styling
  - [ ] 4.7 Close button (X) and Esc to dismiss

- [ ] Task 5: Wire data to WebSocket updates
  - [ ] 5.1 Create `src/stores/storiesStore.ts` Zustand store
  - [ ] 5.2 Parse story frontmatter (id, epic, title, status, branch, persona, dependencies, injected, injected_from, spec_sections)
  - [ ] 5.3 Update card positions on `pipeline.step` and `container.status` WebSocket events
  - [ ] 5.4 Animate card transitions between columns

## Dev Notes

- **Data source:** Story data from `/docs/stories/*.md` files. Frontmatter schema defined in architecture.md: `id`, `epic`, `title`, `status`, `branch`, `persona`, `model_tier`, `dependencies`, `injected`, `injected_from`, `spec_sections`, `verification_runs`, `last_verification`.
- **No drag-and-drop:** This is a read-only visualization. BMad Master exclusively controls story status transitions.
- **Column mapping:** `drafted` -> Backlog, `in-dev` -> In Dev, `verifying` -> Verifying, `in-review` -> In Review, `validated` -> Validated, `done` -> Done, `obsolete` -> Obsolete.

### UX DESIGN DETAILS

- **Column headers:** 16px/24px Inter semibold, Grey-50 text, Grey-800 bg, padding 8px 12px
- **Story cards:** Grey-900 bg, 1px Grey-700 border, rounded-lg (8px), padding 12px (UX7)
- **Story ID:** 14px/20px Inter semibold, Grey-50
- **Branch name:** 12px/16px JetBrains Mono, Grey-400
- **Dependency text:** 12px/16px Inter, Grey-400 or Red-400 if blocking
- **Injected pill:** Amber-500 outline, 12px semibold (UX component tokens)
- **Priority dots:** 6px circles, HIGH=Red-500, MED=Amber-500, LOW=Grey-400
- **Slide-over:** 500px width, Grey-800 bg, Grey-700 border-left, slides from right
- **Card hover:** Border transitions to Indigo-500 (200ms)
- **Column transition animation:** Card slides horizontally (200ms ease) when status changes
- **Reduced motion (UX16):** Skip slide animations, instant position changes

### Project Structure Notes

- Create `src/components/views/StoryBoardView.tsx`
- Create `src/components/views/stories/StoryCard.tsx`
- Create `src/components/views/stories/StoryDetailSlideOver.tsx`
- Create `src/stores/storiesStore.ts`

### References

- [Source: architecture.md#C9 — Secondary Views, Story Board]
- [Source: architecture.md#DataModel — Story Frontmatter]
- [Source: prd.md#FR105]
- [Source: ux-design.md#StoryBoardView]
- [Source: ux-design.md#ComponentTokens — Cards, Badges/Pills]
- [Source: ux-design.md#InteractionPatterns — Click-to-Drill-Down]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
