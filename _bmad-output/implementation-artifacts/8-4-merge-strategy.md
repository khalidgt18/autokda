# Story 8.4: Merge Strategy & Conflict Resolution

Status: ready-for-dev

## Story

As the BMad Master,
I want to own merge order based on the dependency graph and detect conflicts pre-merge,
so that merges happen in the correct sequence and conflicts are resolved proactively.

## Acceptance Criteria

**Given** multiple PRs are ready for merge
**When** BMad Master evaluates the merge queue
**Then** it merges in dependency-graph order (prerequisites first) [FR66]
**And** it detects merge conflicts before attempting merge [FR67]
**And** if conflicts are found, BMad Master coordinates resolution (re-sequence or spin up Dev container to resolve)
**And** merge conflict detection happens pre-merge, not during merge

## Tasks / Subtasks

- [ ] Task 1: Implement merge queue with dependency ordering (AC: #1)
  - [ ] Maintain a merge queue of approved PRs awaiting merge
  - [ ] Read story dependencies from frontmatter to build dependency graph
  - [ ] Topologically sort the merge queue: merge prerequisites before dependents
  - [ ] Handle stories with no dependencies (can merge in any order)
  - [ ] Persist merge queue state in `bmm-workflow-status.yaml`

- [ ] Task 2: Implement pre-merge conflict detection (AC: #2, #4)
  - [ ] Before attempting merge, check for conflicts: `git merge-tree $(git merge-base main story/{id}) main story/{id}`
  - [ ] Or use: `git merge --no-commit --no-ff story/{id}` then `git merge --abort` to detect conflicts
  - [ ] Parse conflict output to identify conflicting files and regions
  - [ ] Report conflict details: which files, which lines, which stories contributed each side

- [ ] Task 3: Implement conflict resolution strategy (AC: #3)
  - [ ] Option A: Re-sequence — if story B conflicts with story A, merge A first, then rebase B on updated main
  - [ ] Option B: Spin up Dev container — give it both branches, the conflict description, and instructions to resolve
  - [ ] Option C: Solicitation — ask user for resolution guidance in complex cases
  - [ ] BMad Master decides which option based on conflict severity and dependency graph
  - [ ] Log conflict resolution decisions for audit trail

- [ ] Task 4: Implement merge execution (AC: #1)
  - [ ] Execute merge via `gh pr merge {pr-number} --merge` (or `--squash` based on config)
  - [ ] Verify merge succeeded: check PR status via `gh pr view {pr-number} --json state`
  - [ ] Update story frontmatter status to "done" after successful merge
  - [ ] Update `bmm-workflow-status.yaml` with merge event
  - [ ] Emit WebSocket event for dashboard

- [ ] Task 5: Implement post-merge branch cleanup (AC: #1)
  - [ ] After successful merge, delete the story branch: `git push origin --delete story/{id}`
  - [ ] Remove local branch: `git branch -d story/{id}`
  - [ ] Clean up worktree if applicable: `git worktree remove`
  - [ ] Update active branch tracking

- [ ] Task 6: Write tests for merge strategy
  - [ ] Test dependency-graph ordering with various topologies
  - [ ] Test pre-merge conflict detection
  - [ ] Test conflict resolution strategy selection
  - [ ] Test merge execution and post-merge cleanup
  - [ ] Test circular dependency handling (should error, not infinite loop)

## Dev Notes

- BMad Master (C2) owns the entire merge strategy [FR16, FR66, FR67].
- Dependency graph is built from story frontmatter `dependencies` arrays.
- Topological sorting ensures prerequisites merge before dependents.
- Pre-merge conflict detection is critical — conflicts must be caught before merge attempt, not during [FR67].
- Merge conflicts may arise from parallel epic execution (e.g., two Dev containers modifying overlapping code areas).
- `gh pr merge` is the primary merge command [NFR31].
- After merge, QA Guardian should be notified to re-test affected areas (part of its event-driven loop).
- Story status transitions: validated -> in-review (PR created) -> done (merged).

### Project Structure Notes

- Merge queue logic in BMad Master's event-driven loop
- Dependency graph data from `/docs/stories/*.md` frontmatter
- Merge state tracked in `bmm-workflow-status.yaml`

### References

- [Source: architecture.md#C2 — BMad Master git strategy, merge order]
- [Source: architecture.md#C7 — Verification Gate Protocol, PR created on approval]
- [Source: prd.md#FR66 — BMad Master owns merge order based on dependency graph]
- [Source: prd.md#FR67 — detect and handle merge conflicts]
- [Source: prd.md#NFR23 — git operations atomic]
- [Source: prd.md#NFR31 — GitHub via gh CLI]
- [Source: prd.md#Mandatory Git Branching Strategy]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
