# Story 8.3: PR Creation via gh CLI

Status: ready-for-dev

## Story

As the BMad Master,
I want to create PRs via gh CLI after QA Verifier approval,
so that verified code enters the merge queue for main.

## Acceptance Criteria

**Given** the QA Verifier has approved a story's implementation
**When** BMad Master initiates PR creation
**Then** a PR is created via `gh pr create` with: title following conventions, body with story reference, base branch = main, head branch = story branch [FR65]
**And** PR title format: `[{story-id}] {title}` [CR8]
**And** the system integrates with GitHub via gh CLI [NFR31]

## Tasks / Subtasks

- [ ] Task 1: Implement PR creation command (AC: #1, #3)
  - [ ] After approval in Story 6.6, trigger PR creation
  - [ ] Execute: `gh pr create --base main --head story/{id} --title "{title}" --body "{body}"`
  - [ ] Ensure `gh` CLI is authenticated (validated in Story 8.1)
  - [ ] Handle errors: remote not configured, auth expired, branch not pushed

- [ ] Task 2: Implement PR title formatting (AC: #2)
  - [ ] Format PR title: `[{story-id}] {story title}` (e.g., `[story-2.1] Implement checkout flow`)
  - [ ] For YOLO-accepted stories: `[YOLO][{story-id}] {title}`
  - [ ] Title convention is configurable via Config tab (stored in `.system/config.json`)
  - [ ] Validate title length and format before creating PR

- [ ] Task 3: Implement PR body generation (AC: #1)
  - [ ] Generate PR body with:
    - Story reference and link to story file in `/docs/stories/`
    - Epic reference
    - Spec sections covered (from story frontmatter `spec_sections`)
    - Verification evidence summary (pass count, evidence report path)
    - If injected story: link to originating alert/concern
  - [ ] Use Markdown formatting for readability

- [ ] Task 4: Implement PR state tracking (AC: #1)
  - [ ] Store PR URL/number in story frontmatter: `pr_url`, `pr_number`
  - [ ] Update story status to "in-review" after PR creation
  - [ ] Update `bmm-workflow-status.yaml` with PR creation event
  - [ ] Emit WebSocket event: `{ type: "pipeline.step", data: { pipeline_id, step: "create-pr", status: "complete" } }`

- [ ] Task 5: Handle PR creation edge cases (AC: #1)
  - [ ] Check if PR already exists for the branch before creating a new one
  - [ ] Handle failed PR creation: retry once, then create solicitation
  - [ ] Ensure branch is pushed to remote before PR creation: `git push origin story/{id}`
  - [ ] Handle conflicts with main detected by GitHub

- [ ] Task 6: Write tests for PR creation
  - [ ] Test PR title formatting for normal and YOLO stories
  - [ ] Test PR body generation with various story metadata
  - [ ] Test duplicate PR detection
  - [ ] Test error handling for auth and network failures
  - [ ] Test story frontmatter update after PR creation

## Dev Notes

- All GitHub operations use `gh` CLI [NFR31]. No GitHub API calls via HTTP — use `gh` exclusively.
- PR creation is the last step in the Lobster pipeline's `create-pr` action.
- PR title convention `[{story-id}] {title}` is a configurable consistency rule [CR8].
- Commit message convention: `[{persona}] {story-id}: {description}` [FR70].
- The PR connects the verification gate (Epic 6) to the merge strategy (Story 8.4).
- Story frontmatter is updated to track PR state for dashboard display.
- For injected stories (tagged "injected"), the PR body includes a link to the originating alert [FR76, FR28f].

### Project Structure Notes

- PR creation logic in BMad Master's approval handler or `src/integration/` module
- Story frontmatter updated in `/docs/stories/{story-id}.md`
- PR metadata tracked in `bmm-workflow-status.yaml`

### References

- [Source: architecture.md#C2 — BMad Master merge control]
- [Source: architecture.md#C7 — Verification Gate Protocol, PR creation on approval]
- [Source: architecture.md#Lobster Pipeline Interface — create-pr step]
- [Source: prd.md#FR65 — create PRs via gh CLI]
- [Source: prd.md#FR70 — source tracking conventions]
- [Source: prd.md#NFR31 — GitHub via gh CLI]
- [Source: prd.md#CR8 — PR title format]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
