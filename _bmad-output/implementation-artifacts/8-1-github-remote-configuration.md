# Story 8.1: GitHub Remote Configuration

Status: ready-for-dev

## Story

As a user,
I want to configure the GitHub remote URL and authentication via the Config tab,
so that the system can push branches, create PRs, and trigger GitHub Actions.

## Acceptance Criteria

**Given** the Config tab is available in the dashboard
**When** the user enters a GitHub remote URL and authentication credentials
**Then** the remote is configured for the project git repository [FR62]
**And** authentication supports SSH keys and personal access tokens
**And** credentials are stored securely, not in plain text in `.system/` [NFR10]
**And** the system validates the remote URL format and connectivity

## Tasks / Subtasks

- [ ] Task 1: Implement GitHub remote URL configuration (AC: #1)
  - [ ] Add git remote configuration to the Config tab handler
  - [ ] Accept remote URL in HTTPS or SSH format
  - [ ] Execute `git remote add origin {url}` or `git remote set-url origin {url}` via shell
  - [ ] Validate URL format before executing (regex: HTTPS github.com/... or git@github.com:...)
  - [ ] Persist the remote URL in `.system/config.json` for reference

- [ ] Task 2: Implement authentication method selection (AC: #2)
  - [ ] Support SSH key authentication: use existing SSH agent or specify key path
  - [ ] Support personal access token (PAT) authentication: configure via git credential helper
  - [ ] Config tab UI sends: `{ type: "user.config_update", data: { key: "github.auth_method", value: "ssh"|"token" } }`
  - [ ] For token auth: use git credential store or credential manager, not plain text files

- [ ] Task 3: Implement secure credential storage (AC: #3)
  - [ ] Tokens stored via host credential manager (e.g., `git credential-store` with restricted file permissions)
  - [ ] Never write tokens to `.system/` directory or any committed file
  - [ ] Inject credentials into containers via environment variables at spin-up time [NFR10]
  - [ ] Mask token values in dashboard display and logs

- [ ] Task 4: Implement connectivity validation (AC: #4)
  - [ ] After remote is configured, test connectivity: `git ls-remote {url}`
  - [ ] Report success/failure to the user via WebSocket response
  - [ ] On failure: provide actionable error message (auth failed, URL invalid, network error)
  - [ ] Retry validation on config change

- [ ] Task 5: Implement gh CLI authentication (AC: #1, #2)
  - [ ] Ensure `gh` CLI is authenticated for PR creation and GitHub Actions
  - [ ] Support `gh auth login` with token or browser-based auth
  - [ ] Validate gh auth status: `gh auth status`
  - [ ] Store gh auth state in default location (not in `.system/`)

- [ ] Task 6: Write tests for GitHub configuration
  - [ ] Test remote URL format validation (valid/invalid URLs)
  - [ ] Test credential storage does not write to `.system/`
  - [ ] Test connectivity validation with mock git commands
  - [ ] Test gh CLI auth status check

## Dev Notes

- GitHub integration uses `gh` CLI for all GitHub-specific operations [NFR31].
- Git operations use standard `git` commands — no custom git library.
- Credentials must be stored securely — host credential manager, not plain text [NFR10].
- The Config tab (Story 1.5) provides the UI for these settings. This story implements the backend handler.
- Config tab WebSocket messages follow the schema: `{ type: "user.config_update", data: { key, value } }`.
- Git credentials injected into ephemeral containers via environment variables, not file mounts.
- The `.system/` directory is excluded from git (.gitignore) and from worker container mounts.

### Project Structure Notes

- GitHub config stored in `.system/config.json` under `github` key (URL, auth_method only — not the actual token)
- Git remote configured via shell commands in the project repository
- gh CLI auth uses its default storage location (`~/.config/gh/`)

### References

- [Source: architecture.md#Security Architecture — Git credentials]
- [Source: architecture.md#Infrastructure — Git + gh CLI required]
- [Source: architecture.md#WebSocket Message Schema — user.config_update]
- [Source: prd.md#FR62 — configure GitHub remote URL via Config tab]
- [Source: prd.md#FR100 — Config tab GitHub remote and auth]
- [Source: prd.md#NFR10 — secure credential storage]
- [Source: prd.md#NFR31 — integrates with GitHub via gh CLI]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
