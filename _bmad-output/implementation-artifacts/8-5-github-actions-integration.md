# Story 8.5: GitHub Actions Integration

Status: ready-for-dev

## Story

As the system,
I want merges to main to trigger GitHub Actions for production deployment,
so that verified code is automatically deployed.

## Acceptance Criteria

**Given** a PR is merged to main
**When** the merge completes
**Then** GitHub Actions workflow (`.github/workflows/deploy.yml`) is triggered [FR68]
**And** the workflow uses deployment configuration from the Config tab (hosting, runtime, domain)
**And** QA Guardian re-tests prod after deployment completes

## Tasks / Subtasks

- [ ] Task 1: Generate GitHub Actions deployment workflow (AC: #1)
  - [ ] Create `.github/workflows/deploy.yml` template
  - [ ] Configure trigger: `on: push: branches: [main]`
  - [ ] Define deployment steps based on hosting platform from Config tab
  - [ ] Support common deployment targets: Vercel, Netlify, AWS, Docker, custom
  - [ ] Include build step, test step, and deploy step

- [ ] Task 2: Integrate Config tab deployment settings (AC: #2)
  - [ ] Read deployment configuration from `.system/config.json`: hosting platform, runtime, domain, deployment method
  - [ ] Generate environment-specific deployment steps in the workflow YAML
  - [ ] Inject deployment secrets as GitHub repository secrets (via `gh secret set`)
  - [ ] Regenerate workflow when deployment config changes

- [ ] Task 3: Implement deployment status monitoring (AC: #1)
  - [ ] After merge, monitor GitHub Actions run status: `gh run list --limit 1`
  - [ ] Poll or webhook for deployment completion
  - [ ] Report deployment status to dashboard via WebSocket event
  - [ ] On deployment failure: create HIGH priority solicitation with error details

- [ ] Task 4: Trigger QA Guardian prod re-test (AC: #3)
  - [ ] After deployment completes successfully, notify QA Guardian via blackboard
  - [ ] Post blackboard event: "Deployment complete, prod re-test needed for merged stories"
  - [ ] QA Guardian's event-driven loop picks up the event and re-tests affected areas
  - [ ] Confidence map updated based on prod test results

- [ ] Task 5: Handle deployment configuration edge cases (AC: #2)
  - [ ] Handle missing deployment config: solicitation asking for deployment details
  - [ ] Handle deployment to multiple environments (staging -> prod)
  - [ ] Support manual approval gates in GitHub Actions (environments with required reviewers)
  - [ ] Generate workflow that's compatible with GitHub's free tier

- [ ] Task 6: Write tests for GitHub Actions integration
  - [ ] Test workflow YAML generation for different hosting platforms
  - [ ] Test deployment config integration
  - [ ] Test deployment status monitoring
  - [ ] Test QA Guardian notification on deployment complete

## Dev Notes

- GitHub Actions integration is triggered naturally by merging PRs to main — no special AutoKDA mechanism needed for triggering.
- The `.github/workflows/deploy.yml` file must be committed to the repository.
- Deployment configuration comes from the Config tab (Story 1.5): hosting platform, runtime, domain, deployment method [FR101].
- QA Guardian (C3) re-tests prod after deployment as part of its continuous assertion loop [FR52, FR54].
- The QA Guardian event-driven loop already checks for new merges — deployment completion is an extension of this.
- GitHub secrets management via `gh secret set` requires appropriate repository permissions.
- The workflow file should be regenerated when deployment config changes in the Config tab.

### Project Structure Notes

- `.github/workflows/deploy.yml` — deployment workflow (committed to git)
- Deployment config read from `.system/config.json`
- GitHub secrets managed via `gh` CLI

### References

- [Source: architecture.md#C3 — QA Guardian re-tests prod after deployment]
- [Source: architecture.md#Data Flow — Authority Flow, prod deploy]
- [Source: architecture.md#File System layout — .github/workflows/deploy.yml]
- [Source: prd.md#FR68 — trigger GitHub Actions on merge to main]
- [Source: prd.md#FR101 — Config tab dev/prod environment details]
- [Source: prd.md#NFR31 — integrates with GitHub via gh CLI]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
