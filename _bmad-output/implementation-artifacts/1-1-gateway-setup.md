# Story 1.1: OpenClaw Gateway Setup & Project Structure

Status: ready-for-dev

## Story

As a developer,
I want the OpenClaw Gateway to start and expose its WebSocket endpoint with the standard project folder structure created,
so that all agents and the dashboard have a runtime platform to connect to.

## Acceptance Criteria

**Given** the project directory exists with no prior setup
**When** the system initialization script runs
**Then** the OpenClaw Gateway starts on `ws://127.0.0.1:18789`
**And** the following directories are created if missing: `/specs/`, `/docs/`, `/docs/stories/`, `/docs/epics/`, `/src/`, `/tests/`, `.bmad/personas/`, `.openclaw/`, `.openclaw/configs/`, `.openclaw/pipelines/`, `.system/`, `.system/blackboard/`, `.system/containers/active/`, `.system/containers/history/`, `.system/evidence/`, `.system/solicitations/`, `.system/state/`
**And** `.gitignore` is created/updated to exclude `.system/` directory
**And** the Gateway WebSocket accepts connections from the dashboard [NFR28]
**And** no OpenClaw Gateway source code is modified [NFR28]

## Tasks / Subtasks

- [ ] Task 1: Create project initialization script (AC: #1, #2)
  - [ ] 1.1 Create `init.js` (or `init.sh`) entry point that orchestrates startup
  - [ ] 1.2 Implement directory scaffold function that creates all required directories if missing
  - [ ] 1.3 List of directories: `specs/`, `docs/`, `docs/stories/`, `docs/epics/`, `src/`, `tests/`, `.bmad/personas/`, `.openclaw/`, `.openclaw/configs/`, `.openclaw/pipelines/`, `.system/`, `.system/blackboard/`, `.system/containers/active/`, `.system/containers/history/`, `.system/evidence/`, `.system/solicitations/`, `.system/state/`
  - [ ] 1.4 Use `fs.mkdirSync(path, { recursive: true })` for idempotent creation

- [ ] Task 2: Configure and start OpenClaw Gateway (AC: #1, #4)
  - [ ] 2.1 Create `.openclaw/openclaw.json` Gateway configuration file pointing to `ws://127.0.0.1:18789`
  - [ ] 2.2 Start the OpenClaw Gateway process using its standard CLI — no source modifications
  - [ ] 2.3 Verify WebSocket endpoint is accepting connections with a health check
  - [ ] 2.4 Handle Gateway startup failures with clear error messages

- [ ] Task 3: Manage `.gitignore` (AC: #3)
  - [ ] 3.1 Check if `.gitignore` exists; create if not
  - [ ] 3.2 Append `.system/` entry if not already present
  - [ ] 3.3 Preserve any existing `.gitignore` content

- [ ] Task 4: Write integration tests (AC: all)
  - [ ] 4.1 Test that all directories are created on fresh init
  - [ ] 4.2 Test that re-running init is idempotent (no errors on existing dirs)
  - [ ] 4.3 Test that Gateway WebSocket is reachable at `ws://127.0.0.1:18789`
  - [ ] 4.4 Test that `.gitignore` contains `.system/`

## Dev Notes

- The OpenClaw Gateway is an external dependency — it must be started as-is with no modifications (NFR28). The integration layer wraps it.
- The Gateway exposes WebSocket at `ws://127.0.0.1:18789` for both agent-to-agent (`agentToAgent`) and dashboard communication.
- The integration layer is Node.js (~3,500 LOC total across all modules). This story creates the bootstrap entry point.
- `.openclaw/openclaw.json` is the standard Gateway config file. Refer to OpenClaw docs for schema.
- The `.system/` directory is the system state root — excluded from git. All runtime state lives here.
- File system is the primary data store — no external database (AR1).
- `.system/` directory holds all system state files (AR2).

### Project Structure Notes

- Create: `src/init.js` — main initialization entry point
- Create: `src/lib/scaffold.js` — directory creation logic
- Create: `.openclaw/openclaw.json` — Gateway config
- Naming: Node.js modules use camelCase filenames
- All integration layer code lives under `src/` for the integration layer

### References

- [Source: architecture.md#SystemOverview — three-layer runtime model]
- [Source: architecture.md#DataModel — file system as primary data store, full directory tree]
- [Source: architecture.md#StartupSequence — step 1-2: place specs, start Gateway]
- [Source: prd.md#FR1 — validate /specs/ folder completeness]
- [Source: architecture.md#InfrastructureDeployment — runtime requirements: Node.js 20+, Docker, Git]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
