# Story 3.4: BMad Master — Parallel Epic Execution & Queue Management

Status: ready-for-dev

## Story

As the system,
I want the BMad Master to launch multiple Dev/QA containers simultaneously when epics have no dependencies,
so that independent epics are built in parallel, reducing total build time.

## Acceptance Criteria

**Given** the SM has produced stories across multiple epics with defined dependencies
**When** BMad Master evaluates the execution queue
**Then** it identifies epics with no cross-dependencies and launches them in parallel [FR14]
**And** each parallel container works on its own branch (`story/{id}` or `epic/{id}`) [FR16]
**And** multiple instances of the same persona can run simultaneously [FR34]
**And** BMad Master prioritizes the execution queue based on: story dependencies, injected story urgency, and deliberation decisions [FR17d]
**And** the system supports up to 8 concurrent containers (configurable) [NFR14]
**And** the system supports projects with up to 100 stories [NFR15]

## Tasks / Subtasks

- [ ] Task 1: Build dependency graph analyzer (AC: #1)
  - [ ] 1.1 Create `src/agents/bmad-master/dependency-graph.js`
  - [ ] 1.2 Parse story `dependencies` from frontmatter in `/docs/stories/*.md`
  - [ ] 1.3 Build directed acyclic graph (DAG) of story dependencies
  - [ ] 1.4 Identify independent epics (no cross-epic dependencies)
  - [ ] 1.5 Detect circular dependencies and report as errors

- [ ] Task 2: Implement execution queue manager (AC: #4)
  - [ ] 2.1 Create `src/agents/bmad-master/execution-queue.js`
  - [ ] 2.2 Priority ordering: 1) injected stories (from alerts/concerns), 2) deliberation-driven stories, 3) dependency-ready stories by epic priority
  - [ ] 2.3 Queue operations: enqueue, dequeue, re-prioritize, peek
  - [ ] 2.4 Track queue state in `bmm-workflow-status.yaml`

- [ ] Task 3: Parallel launch controller (AC: #1, #2, #3, #5)
  - [ ] 3.1 Create `src/agents/bmad-master/parallel-controller.js`
  - [ ] 3.2 Read max concurrent containers from config (default 8)
  - [ ] 3.3 For each available slot: dequeue highest-priority story whose dependencies are met
  - [ ] 3.4 Assign branch per story: `story/{story_id}` or `epic/{epic_id}` for epic-level work
  - [ ] 3.5 Support multiple Dev containers running same persona simultaneously
  - [ ] 3.6 When a container completes, check queue for next launchable story

- [ ] Task 4: Scale support (AC: #5, #6)
  - [ ] 4.1 Test with 8 concurrent containers
  - [ ] 4.2 Test dependency graph with 100 stories
  - [ ] 4.3 Ensure queue operations are efficient (no O(n^2) on story count)

- [ ] Task 5: Write tests
  - [ ] 5.1 Test two independent epics launch in parallel
  - [ ] 5.2 Test dependent stories wait for prerequisites
  - [ ] 5.3 Test max container limit is respected
  - [ ] 5.4 Test injected stories get priority
  - [ ] 5.5 Test circular dependency detection

## Dev Notes

- Branch naming convention (architecture.md#C2): `story/{story_id}` for story-level branches, `epic/{epic_id}` for epic-level work.
- The dependency graph is built from story frontmatter `dependencies` field (architecture.md#DataModel).
- Injected stories (from alert responses) are tagged `injected: true` and `injected_from: <concern_id>` (FR28e, FR28f). They get priority in the queue.
- Max concurrent containers is configurable via Config tab (FR103, Story 1.5).
- Parallel execution is architecturally mandatory for the system's value proposition — not optional.

### Project Structure Notes

- Create: `src/agents/bmad-master/dependency-graph.js`
- Create: `src/agents/bmad-master/execution-queue.js`
- Create: `src/agents/bmad-master/parallel-controller.js`
- Read: `docs/stories/*.md` — story dependencies from frontmatter
- Read: `.system/config.json` — max_concurrent_containers

### References

- [Source: architecture.md#C2 — manage parallel epic execution, prioritize execution queue]
- [Source: architecture.md#DataModel — story frontmatter: dependencies, injected fields]
- [Source: prd.md#FR14 — manage parallel epic execution]
- [Source: prd.md#FR16 — coordinate git branch strategy]
- [Source: prd.md#FR34 — multiple instances of same persona simultaneously]
- [Source: prd.md#FR17d — prioritize execution queue]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
