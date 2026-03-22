# Story 10.5: Alert-to-Execution — Injected Story Creation

Status: ready-for-dev

## Story

As the system,
I want BMad Master to create new stories from alert responses and inject them into the execution queue,
so that user decisions flow through to implementation without manual intervention.

## Acceptance Criteria

**Given** the Source of Truth has updated /specs/ and sent an impact report to BMad Master
**When** BMad Master processes the impact report from an alert response
**Then** it creates new stories, updates existing stories, or updates PRD/architecture docs as needed [FR28d]
**And** new stories enter the same execution queue as all other stories — no special queue [FR28e]
**And** new stories are tagged "injected" with a link to the originating alert for dashboard traceability [FR28f]
**And** BMad Master assigns branches and triggers Lobster pipeline regeneration [FR28g]
**And** after injected stories are verified and merged, QA Guardian re-tests the affected area against prod [FR28h]

## Tasks / Subtasks

- [ ] Task 1: Implement impact report processing (AC: #1)
  - [ ] In BMad Master's event-driven loop, handle impact reports from Source of Truth
  - [ ] Distinguish alert-originated impact reports from regular spec-change reports
  - [ ] Analyze the impact report: affected stories, new requirements, recommended actions
  - [ ] Determine required actions: create new stories, modify existing, obsolete outdated, update architecture docs

- [ ] Task 2: Implement injected story creation (AC: #1, #3)
  - [ ] Create new story files in `/docs/stories/` with full frontmatter
  - [ ] Set `injected: true` and `injected_from: "{concern-id}"` in frontmatter
  - [ ] Include story content: user story, acceptance criteria derived from the spec update
  - [ ] Set initial status to "drafted"
  - [ ] Assign story ID following existing numbering (next available in the epic)
  - [ ] Link story to relevant spec sections (from the spec update)

- [ ] Task 3: Implement execution queue injection (AC: #2)
  - [ ] Add new stories to BMad Master's execution queue
  - [ ] Stories enter the same queue as all other stories — no special priority queue
  - [ ] Respect dependency ordering: if the injected story depends on in-progress work, it waits
  - [ ] Update `bmm-workflow-status.yaml` with new stories added to queue
  - [ ] Emit WebSocket events for dashboard visibility

- [ ] Task 4: Implement branch assignment for injected stories (AC: #4)
  - [ ] Assign git branches following naming convention: `story/{id}`
  - [ ] Create branches from `main` (or from relevant in-progress branch if applicable)
  - [ ] Record branch in story frontmatter

- [ ] Task 5: Trigger pipeline regeneration (AC: #4)
  - [ ] Invoke the BMAD-to-Lobster translator (Story 7.1) for new stories
  - [ ] Generate Lobster pipeline YAML for each new story
  - [ ] If existing stories were modified, regenerate their pipelines (Story 7.2)
  - [ ] If stories were obsoleted, remove their pipelines

- [ ] Task 6: Implement existing story modification (AC: #1)
  - [ ] When the impact report indicates existing stories need updates:
    - Update story frontmatter (spec_sections, acceptance criteria)
    - If story is in-dev: notify the running Dev container with updated context
    - If story is done: may need a follow-up story for the changes
  - [ ] When the impact report indicates stories should be obsoleted:
    - Set status to "obsolete" in frontmatter
    - Remove or deactivate the pipeline

- [ ] Task 7: Implement QA Guardian re-test trigger (AC: #5)
  - [ ] After injected stories are verified (QA Verifier approved) and merged to main:
    - Post to blackboard: "Injected story {id} merged. Affected area needs prod re-test."
    - QA Guardian picks up on next loop cycle
    - Confidence map for affected sections reset to require fresh testing
  - [ ] Track which injected stories have been merged and which areas need re-testing

- [ ] Task 8: Write tests for injected story creation
  - [ ] Test impact report processing and action determination
  - [ ] Test story creation with injected tags
  - [ ] Test execution queue injection (no special queue)
  - [ ] Test branch assignment
  - [ ] Test pipeline regeneration trigger
  - [ ] Test existing story modification
  - [ ] Test QA Guardian re-test trigger after merge

## Dev Notes

- This is the second phase of the Alert-to-Execution flow (architecture.md), after Source of Truth processes the user response (Story 10.4).
- BMad Master (C2) is the sole orchestrator — it creates stories, assigns work, manages the queue [FR12, FR13].
- Injected stories are tagged for dashboard traceability [FR28f]. The dashboard shows an "injected" pill on these stories (Story 11.2) [FR76].
- No special queue for injected stories — they enter the same execution queue with priority based on urgency and dependencies [FR28e].
- BMad Master re-plans by creating delta stories and obsoleting existing ones [FR15].
- Pipeline regeneration uses the translator from Story 7.1 and the watcher from Story 7.2.
- The QA Guardian re-test after merge is part of QA Guardian's event-driven loop: it checks for new merges on each cycle [FR28h].
- The complete Alert-to-Execution flow: User responds to alert -> Source of Truth processes (Story 10.4) -> BMad Master creates stories (this story) -> Dev container implements -> QA Verifier tests -> BMad Master approves -> PR -> merge -> QA Guardian re-tests prod.

### Project Structure Notes

- New story files in `/docs/stories/{story-id}.md`
- Pipeline files in `.openclaw/pipelines/{story-id}.lobster`
- Execution queue tracked in `bmm-workflow-status.yaml`
- Injected story metadata in story frontmatter: `injected: true`, `injected_from: "C-{id}"`

### References

- [Source: architecture.md#Data Flow — Alert-to-Execution Flow]
- [Source: architecture.md#C2 — BMad Master re-planning]
- [Source: architecture.md#C3 — QA Guardian re-tests affected area]
- [Source: prd.md#FR28d — BMad Master receives impact reports and re-plans]
- [Source: prd.md#FR28e — new stories enter same execution queue]
- [Source: prd.md#FR28f — tagged "injected" with link to originating alert]
- [Source: prd.md#FR28g — assign branches and trigger pipeline regeneration]
- [Source: prd.md#FR28h — QA Guardian re-tests affected area after merge]
- [Source: prd.md#FR15 — delta stories and obsolete existing stories]
- [Source: prd.md#FR76 — injected stories tagged in dashboard]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
