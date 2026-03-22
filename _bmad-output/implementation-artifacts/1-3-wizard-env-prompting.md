# Story 1.3: Initial Wizard — Environment Prompting & Persistence

Status: ready-for-dev

## Story

As a user,
I want the system to prompt me for missing environment details and persist my answers,
so that the system has the hosting, database, runtime, domain, and deployment information needed for all workflows.

## Acceptance Criteria

**Given** the initial wizard detects missing dev or prod environment configuration
**When** the wizard creates solicitations for the missing config
**Then** solicitations are queued for: hosting platform, database type, runtime, domain, and deployment method [FR3]
**And** each solicitation includes context about why the information is needed
**And** user responses are persisted to `.system/config.json` [FR4]
**And** persisted config is used by all subsequent container spin-ups and workflows
**And** the system does not block other useful work (spec indexing) while waiting for environment answers [FR57]

## Tasks / Subtasks

- [ ] Task 1: Define config schema and create config manager (AC: #3, #4)
  - [ ] 1.1 Define `.system/config.json` schema with sections: `github`, `environments.dev`, `environments.prod`, `models`, `system`
  - [ ] 1.2 Create `src/lib/config-manager.js` with `read()`, `write()`, `merge()` methods
  - [ ] 1.3 Ensure atomic writes (write to temp file, rename)
  - [ ] 1.4 Validate required fields per environment section

- [ ] Task 2: Create environment solicitations (AC: #1, #2)
  - [ ] 2.1 For missing dev config, create solicitations for: hosting platform, database type, runtime, dev URL
  - [ ] 2.2 For missing prod config, create solicitations for: hosting platform, domain, deployment method
  - [ ] 2.3 Each solicitation includes context: "Dev environment details needed for container deployments and testing"
  - [ ] 2.4 Set priority to HIGH for environment solicitations

- [ ] Task 3: Implement solicitation response handler (AC: #3)
  - [ ] 3.1 Create handler that receives user responses to env solicitations
  - [ ] 3.2 Map response fields to `.system/config.json` structure
  - [ ] 3.3 Persist immediately on each response (don't wait for all answers)
  - [ ] 3.4 Emit config-updated event for other components

- [ ] Task 4: Non-blocking design (AC: #5)
  - [ ] 4.1 Ensure spec indexing (Story 1.4) continues while env solicitations are pending
  - [ ] 4.2 Use event-driven approach: wizard listens for config changes, re-evaluates readiness
  - [ ] 4.3 Only gate BMAD Phase 1, not spec processing

- [ ] Task 5: Write tests
  - [ ] 5.1 Test solicitation creation for missing dev config
  - [ ] 5.2 Test solicitation creation for missing prod config
  - [ ] 5.3 Test response persistence to config.json
  - [ ] 5.4 Test partial responses (only dev answered, prod still pending)
  - [ ] 5.5 Test that spec indexing is not blocked while waiting

## Dev Notes

- `.system/config.json` schema:
  ```json
  {
    "github": { "remote_url": "", "auth_method": "ssh|token", "token": "" },
    "environments": {
      "dev": { "hosting": "", "database": "", "runtime": "", "url": "" },
      "prod": { "hosting": "", "domain": "", "deployment_method": "" }
    },
    "models": {
      "architecture_tier": "opus", "development_tier": "sonnet",
      "validation_tier": "sonnet", "budget_cap": null, "budget_period": "monthly"
    },
    "system": {
      "heartbeat_interval": 60, "max_concurrent_containers": 8,
      "verification_timeout": 300, "blackboard_poll_interval": 5,
      "yolo_auto_decide_timeout": 300
    }
  }
  ```
- Solicitation entries in `.system/solicitations/pending.json` follow the schema from the architecture doc: `{ id, agent, question, priority, context, timestamp, best_effort: null }`.
- The config manager must be importable by the Container Config Generator (C8) and the BMad Master for container spin-up.
- Sensitive fields (tokens) should not be logged in reasoning chains.

### Project Structure Notes

- Create: `src/lib/config-manager.js` — config read/write/merge
- Modify: `src/lib/wizard.js` — call config manager, create solicitations
- Create/modify: `.system/config.json` — persisted configuration

### References

- [Source: architecture.md#DataModel — .system/config.json not shown but .system/ is state root]
- [Source: architecture.md#C8 — Container Config Generator uses model tier from config]
- [Source: prd.md#FR3 — prompt user for environment details via solicitation bar]
- [Source: prd.md#FR4 — persist environment configuration]
- [Source: prd.md#FR57 — continue productive work while solicitations pending]
- [Source: ux-design.md#SolicitationBar — solicitation display with agent, priority, timestamp]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
