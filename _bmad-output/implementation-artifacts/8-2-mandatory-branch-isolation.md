# Story 8.2: Mandatory Branch-Per-Story Isolation

Status: ready-for-dev

## Story

As the system,
I want every Dev container to work on its assigned branch and never directly on main,
so that parallel container execution has proper code isolation.

## Acceptance Criteria

**Given** BMad Master assigns work to a Dev container
**When** the container starts executing
**Then** it works exclusively on its assigned branch (`story/{id}` or `epic/{id}`) [FR63]
**And** no container ever commits directly to main [FR64]
**And** main branch only contains QA Verifier-approved code that merged via PR
**And** git operations are atomic — partial commits cannot corrupt repository state [NFR23]

## Tasks / Subtasks

- [ ] Task 1: Implement branch creation on story assignment (AC: #1)
  - [ ] When BMad Master assigns a story to a Dev container, create the branch if it doesn't exist
  - [ ] Branch naming convention: `story/{story-id}` for single stories, `epic/{epic-id}` for epic-level work
  - [ ] Create branch from `main`: `git checkout -b story/{id} main`
  - [ ] Push branch to remote: `git push -u origin story/{id}`
  - [ ] Record branch name in story frontmatter `branch` field

- [ ] Task 2: Implement container branch enforcement (AC: #1, #2)
  - [ ] Container workspace is configured to only access its assigned branch
  - [ ] On container start: `git checkout story/{id}` — verify the branch exists
  - [ ] Container Config Generator (Story 7.5) mounts only the assigned branch's worktree
  - [ ] Add pre-commit hook or branch check: reject commits to `main` from any container
  - [ ] Log branch violations as errors in container reasoning chain

- [ ] Task 3: Implement main branch protection (AC: #2, #3)
  - [ ] Configure git hooks to prevent direct commits to `main` locally
  - [ ] Main branch only accepts merges via PR (enforced by workflow, not just Git hooks)
  - [ ] Track which PRs have been QA Verifier-approved before allowing merge
  - [ ] BMad Master is the only entity that initiates merges to main (via PR approval)

- [ ] Task 4: Implement atomic git operations (AC: #4)
  - [ ] Wrap git operations in error-handling blocks
  - [ ] Use `git stash` before branch switches if working tree is dirty
  - [ ] Ensure commits are atomic: stage all related files, commit as one unit
  - [ ] Handle concurrent git operations: lock mechanism for the repository
  - [ ] On failure: clean up partial operations (remove partial branch, unstage files)

- [ ] Task 5: Implement parallel branch management (AC: #1)
  - [ ] Support multiple containers working on different branches simultaneously [FR34]
  - [ ] Use git worktrees for parallel branch access: `git worktree add ../worktree-story-2.1 story/2.1`
  - [ ] Each container gets its own worktree directory
  - [ ] Clean up worktrees when containers terminate: `git worktree remove`
  - [ ] Track active worktrees in `.system/state/` for system resume

- [ ] Task 6: Write tests for branch isolation
  - [ ] Test branch creation from main
  - [ ] Test container cannot commit to main
  - [ ] Test parallel branches work independently
  - [ ] Test atomic git operations under failure conditions
  - [ ] Test worktree creation and cleanup

## Dev Notes

- Mandatory branching is architecturally required for parallel container execution — it is not optional.
- The branching strategy from architecture.md: `main` = production-verified code only, `story/{id}` or `epic/{id}` = per-unit work branches.
- Git worktrees enable multiple containers to work on different branches simultaneously without checkout conflicts.
- BMad Master (C2) owns the git strategy: branch assignment, merge order, conflict resolution [FR16, FR66].
- Container Config Generator (Story 7.5) must configure worktree paths in the container mount configuration.
- Git operations must be atomic [NFR23] — use file locking for the git repository when multiple containers operate.
- Up to 8 concurrent containers [NFR14] means potentially 8 active branches/worktrees simultaneously.

### Project Structure Notes

- Worktrees created in a sibling directory (e.g., `../worktrees/story-2.1/`)
- Active worktree tracking in `.system/state/worktrees.json`
- Branch names stored in story frontmatter and `bmm-workflow-status.yaml`

### References

- [Source: architecture.md#C2 — BMad Master git strategy]
- [Source: architecture.md#C5 — Ephemeral containers work on assigned branch]
- [Source: architecture.md#Security Architecture — Container Isolation]
- [Source: prd.md#FR63 — every Dev container works on assigned branch]
- [Source: prd.md#FR64 — main branch sacred]
- [Source: prd.md#FR34 — multiple instances of same persona in parallel]
- [Source: prd.md#NFR23 — git operations atomic]
- [Source: prd.md#Mandatory Git Branching Strategy]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
