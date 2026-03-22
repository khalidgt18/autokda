# Story 14.1: Container Reasoning Persistence

Status: ready-for-dev

## Story

As a user,
I want all container reasoning (prompts, thinking, tool calls, file ops, git diffs) persisted after termination,
so that I can inspect what any container did at any point in time.

## Acceptance Criteria

**Given** an ephemeral container is executing
**When** it performs any action
**Then** the full reasoning chain is logged: prompts received, internal thinking, tool calls made, file operations, git diffs, verification evidence [FR114]
**And** logs are persisted to `.system/containers/history/{container-id}.json`
**And** logs survive container termination
**And** historical storage supports 30+ days of continuous operation [NFR17]

## Tasks / Subtasks

- [ ] Task 1: Design reasoning log schema (AC: #1)
  - [ ] 1.1 Define JSON schema for container reasoning log
  - [ ] 1.2 Fields: container_id, persona, story, branch, started_at, terminated_at, outcome, reasoning_entries[]
  - [ ] 1.3 Each reasoning entry: timestamp, type (prompt|thinking|tool_call|file_op|git_diff|shell_cmd|verification), content, metadata
  - [ ] 1.4 Tool call entries include: tool name, arguments, result
  - [ ] 1.5 File operation entries include: operation (read|write|delete), file_path, content/diff
  - [ ] 1.6 Git diff entries include: commit_hash, diff_text, branch
  - [ ] 1.7 Document schema in code comments and types

- [ ] Task 2: Implement reasoning capture service (AC: #1)
  - [ ] 2.1 Create `src/services/reasoningCapture.ts`
  - [ ] 2.2 Hook into OpenClaw container `sessions_send` events for reasoning stream
  - [ ] 2.3 Capture: prompts received (from BMad Master), internal thinking (LLM reasoning), tool calls (with args and results), file operations, git diffs, shell commands with output
  - [ ] 2.4 Buffer entries and flush to disk periodically (every 5 seconds or 100 entries)
  - [ ] 2.5 Include verification evidence for QA Verifier containers

- [ ] Task 3: Implement persistence to history directory (AC: #2)
  - [ ] 3.1 Write active container reasoning to `.system/containers/active/{container-id}.json` during execution
  - [ ] 3.2 On container termination, move file to `.system/containers/history/{container-id}.json`
  - [ ] 3.3 Include termination metadata: outcome (approved/rejected), termination timestamp
  - [ ] 3.4 File write operations must be atomic (write to temp file, then rename) to prevent corruption

- [ ] Task 4: Ensure logs survive container termination (AC: #3)
  - [ ] 4.1 Reasoning log files stored on host filesystem, NOT inside the container
  - [ ] 4.2 Use mounted volume: `.system/containers/` directory mounted into container for writes
  - [ ] 4.3 Verify logs persist after Docker container removal
  - [ ] 4.4 Handle container crash: flush buffered entries on process signal handlers (SIGTERM, SIGINT)

- [ ] Task 5: Implement storage management for 30+ days (AC: #4)
  - [ ] 5.1 Create `src/services/storageManager.ts`
  - [ ] 5.2 Calculate storage requirements: estimate log sizes per container (~1-10MB per container session)
  - [ ] 5.3 Implement optional log rotation: compress logs older than configurable threshold (default 7 days)
  - [ ] 5.4 Implement optional cleanup: remove logs older than configurable retention period (default 30 days)
  - [ ] 5.5 Log storage metrics (total size, count) for monitoring via Cost view

## Dev Notes

- **Container architecture:** OpenClaw containers run as Docker containers. Reasoning capture must operate at the host level (outside the container) by capturing `sessions_send` events through the Gateway WebSocket, or inside the container via a mounted volume.
- **Performance:** Buffered writes to avoid I/O overhead on every reasoning entry. Use async file I/O (Node.js `fs.promises`).
- **Data boundary:** Reasoning logs stored in `.system/containers/` which is NOT mounted in worker containers (NFR12). Only the Gateway/integration layer writes to this directory.
- **Consistency:** Atomic file writes (write to `.tmp`, then `rename`) to prevent partial writes on crash.

### Project Structure Notes

- Create `src/services/reasoningCapture.ts`
- Create `src/services/storageManager.ts`
- Create `src/types/reasoningLog.ts` (TypeScript types/interfaces)
- Directory: `.system/containers/active/` (already defined in project structure)
- Directory: `.system/containers/history/` (already defined in project structure)

### References

- [Source: architecture.md#C5 — Ephemeral Persona Containers, step 4 (reasoning chain persisted)]
- [Source: architecture.md#DataModel — Container State schema]
- [Source: architecture.md#DataModel — File system layout, .system/containers/]
- [Source: prd.md#FR114]
- [Source: prd.md#FR31 — full reasoning chain logging]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
