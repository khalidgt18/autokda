# Story 8.6: Gitignore & Convention Management

Status: ready-for-dev

## Story

As the system,
I want .gitignore files managed automatically and source tracking to follow configurable conventions,
so that system state files are excluded and commits/branches follow a consistent format.

## Acceptance Criteria

**Given** the project repository is initialized
**When** the system manages git conventions
**Then** `.gitignore` is generated and maintained to exclude `.system/` directory and other runtime files [FR69]
**And** branch naming follows: `story/{id}` or `epic/{id}` (configurable) [CR8]
**And** commit messages follow: `[{persona}] {story-id}: {description}` (configurable) [FR70]
**And** PR titles follow: `[{story-id}] {title}` (configurable) [CR8]
**And** conventions are configurable via Config tab

## Tasks / Subtasks

- [ ] Task 1: Implement automatic .gitignore generation (AC: #1)
  - [ ] Generate `.gitignore` at project root with the following entries:
    ```
    # AutoKDA system state (not committed)
    .system/

    # OpenClaw runtime
    .openclaw/workspace/
    .openclaw/configs/
    .openclaw/pipelines/

    # Node modules
    node_modules/

    # OS files
    .DS_Store
    Thumbs.db
    ```
  - [ ] Preserve any existing user-added entries in `.gitignore`
  - [ ] Update `.gitignore` when system directories change
  - [ ] Never remove user-added entries — only add/update system entries

- [ ] Task 2: Implement .gitignore maintenance (AC: #1)
  - [ ] On system startup, verify `.gitignore` contains required entries
  - [ ] If missing entries found, append them (don't overwrite user content)
  - [ ] Use a section marker to identify system-managed entries:
    ```
    # --- AutoKDA managed (do not edit below) ---
    .system/
    ...
    # --- End AutoKDA managed ---
    ```
  - [ ] Re-check after Config tab changes that might affect ignored paths

- [ ] Task 3: Implement branch naming convention enforcement (AC: #2)
  - [ ] Default convention: `story/{id}` for stories, `epic/{id}` for epics
  - [ ] Store convention template in `.system/config.json`: `{ git_conventions: { branch_pattern: "story/{id}" } }`
  - [ ] Validate branch names against convention before creation
  - [ ] Configurable via Config tab system parameters
  - [ ] Support custom patterns (e.g., `feat/{id}`, `dev/{id}`)

- [ ] Task 4: Implement commit message convention enforcement (AC: #3)
  - [ ] Default convention: `[{persona}] {story-id}: {description}`
  - [ ] Store convention template in `.system/config.json`: `{ git_conventions: { commit_pattern: "[{persona}] {story-id}: {description}" } }`
  - [ ] Inject commit message template into container configuration
  - [ ] Containers use the template when committing code
  - [ ] Validate commit messages against convention (warning, not blocking)

- [ ] Task 5: Implement PR title convention (AC: #4)
  - [ ] Default convention: `[{story-id}] {title}`
  - [ ] Store convention template in `.system/config.json`: `{ git_conventions: { pr_title_pattern: "[{story-id}] {title}" } }`
  - [ ] PR creation (Story 8.3) uses this template
  - [ ] Configurable via Config tab

- [ ] Task 6: Implement Config tab convention UI handler (AC: #5)
  - [ ] Handle `user.config_update` WebSocket messages for git convention settings
  - [ ] Persist changes to `.system/config.json`
  - [ ] Apply changes immediately to new branches/commits (existing ones unchanged)
  - [ ] Validate convention templates (must contain required placeholders)

- [ ] Task 7: Write tests for convention management
  - [ ] Test .gitignore generation with and without existing content
  - [ ] Test .gitignore maintenance preserves user entries
  - [ ] Test branch naming convention validation
  - [ ] Test commit message convention formatting
  - [ ] Test PR title convention formatting
  - [ ] Test convention configuration via Config tab

## Dev Notes

- `.gitignore` management is important because `.system/` contains runtime state that must never be committed [AR2].
- Conventions are configurable but have sensible defaults that match the architecture.md specifications.
- Branch naming convention `story/{id}` or `epic/{id}` is used throughout the system (container config, BMad Master, merge strategy).
- Commit message convention `[{persona}] {story-id}: {description}` enables tracing commits back to the persona and story.
- PR title convention `[{story-id}] {title}` enables quick identification of story-related PRs.
- Convention changes apply to new operations only — existing branches/commits are not retroactively modified.
- The `.gitignore` must be committed to git so that clones also exclude `.system/`.

### Project Structure Notes

- `.gitignore` at project root (committed to git)
- Git conventions in `.system/config.json` under `git_conventions` key
- Convention enforcement integrated into container config and PR creation modules

### References

- [Source: architecture.md#File System layout — .gitignore auto-managed]
- [Source: architecture.md#C2 — BMad Master git strategy]
- [Source: prd.md#FR69 — manage .gitignore files automatically]
- [Source: prd.md#FR70 — source tracking follows configurable conventions]
- [Source: prd.md#CR8 — branch naming and PR title conventions]
- [Source: prd.md#AR2 — .system/ directory for all system state]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
