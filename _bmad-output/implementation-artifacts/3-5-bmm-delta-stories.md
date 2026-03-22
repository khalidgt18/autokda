# Story 3.5: BMad Master — Delta Story Generation on Spec Changes

Status: ready-for-dev

## Story

As the system,
I want the BMad Master to create new stories and obsolete outdated stories when spec changes arrive,
so that the implementation always reflects the current state of specifications.

## Acceptance Criteria

**Given** the BMad Master receives an impact report from Source of Truth indicating spec changes
**When** BMad Master processes the impact report
**Then** it creates new story files in /docs/stories/ for new requirements [FR15]
**And** modifies existing stories if requirements changed
**And** obsoletes stories whose requirements no longer exist (status set to "obsolete")
**And** updates bmm-workflow-status.yaml to reflect the changes
**And** notifies or restarts affected running containers if they are working on impacted stories

## Tasks / Subtasks

- [ ] Task 1: Process impact reports (AC: #1)
  - [ ] 1.1 Create `src/agents/bmad-master/delta-planner.js`
  - [ ] 1.2 Receive impact reports from Source of Truth via `agentToAgent`
  - [ ] 1.3 Parse `affected_stories`, `new_requirements`, `recommended_actions`
  - [ ] 1.4 Determine action for each: create, modify, or obsolete

- [ ] Task 2: Create new stories (AC: #1)
  - [ ] 2.1 Generate story Markdown file with BMAD frontmatter:
    ```yaml
    ---
    id: story-X.Y
    epic: epic-X
    title: "New requirement from spec change"
    status: drafted
    branch: null
    persona: dev
    model_tier: sonnet
    dependencies: []
    injected: false
    spec_sections: ["specs/file.md §X.Y"]
    ---
    ```
  - [ ] 2.2 Write to `/docs/stories/story-X.Y.md`
  - [ ] 2.3 Add to execution queue

- [ ] Task 3: Modify existing stories (AC: #2)
  - [ ] 3.1 Update story content and spec_sections to reflect changed requirements
  - [ ] 3.2 If story is in-dev, flag for re-verification after changes
  - [ ] 3.3 Preserve story history (don't overwrite — update frontmatter and append)

- [ ] Task 4: Obsolete outdated stories (AC: #3)
  - [ ] 4.1 Set story status to "obsolete" in frontmatter
  - [ ] 4.2 Remove from execution queue
  - [ ] 4.3 If story was in-dev, terminate the container working on it

- [ ] Task 5: Update tracking and notify containers (AC: #4, #5)
  - [ ] 5.1 Update `bmm-workflow-status.yaml` with new/modified/obsoleted stories
  - [ ] 5.2 For containers working on impacted stories: send notification via `agentToAgent`
  - [ ] 5.3 If critical change: terminate container, spin up fresh with updated context
  - [ ] 5.4 Regenerate Lobster pipelines for affected stories (trigger translator)

- [ ] Task 6: Write tests
  - [ ] 6.1 Test new story creation from impact report
  - [ ] 6.2 Test story modification preserves history
  - [ ] 6.3 Test story obsoleting sets correct status
  - [ ] 6.4 Test running container notification on impacted story
  - [ ] 6.5 Test workflow status updated after delta processing

## Dev Notes

- Impact reports come from Story 2.2 (Source of Truth change detection).
- Story frontmatter schema is defined in architecture.md#DataModel.
- Stories created from alert responses should be tagged `injected: true` and `injected_from: <alert_id>` (FR28e, FR28f).
- Lobster pipeline regeneration (FR51) is handled by the BMAD-to-Lobster Translator (Epic 7, Story 7.2).
- Delta planning is a core BMad Master responsibility — it keeps the implementation aligned with evolving specs.

### Project Structure Notes

- Create: `src/agents/bmad-master/delta-planner.js`
- Write: `docs/stories/*.md` — new/modified story files
- Write: `bmm-workflow-status.yaml` — updated tracking

### References

- [Source: architecture.md#C2 — generate delta stories and obsolete existing stories on spec changes]
- [Source: architecture.md#DataFlow — change propagation flow]
- [Source: architecture.md#DataModel — story frontmatter schema]
- [Source: prd.md#FR15 — generate delta stories and obsolete existing stories]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
