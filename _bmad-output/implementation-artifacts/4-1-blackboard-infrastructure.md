# Story 4.1: Blackboard — Persistent Shared State Infrastructure

Status: ready-for-dev

## Story

As the system,
I want a persistent shared blackboard that all three permanent agents can read and write asynchronously,
so that agents can deliberate and share knowledge without blocking each other.

## Acceptance Criteria

**Given** the three permanent agents (Source of Truth, BMad Master, QA Guardian) are running
**When** any agent needs to share state with others
**Then** the blackboard is stored as persistent JSON files in `.system/blackboard/` [FR23]
**And** all three agents can read and write to the blackboard asynchronously via `agentToAgent` protocol [FR24]
**And** no turn-taking is required — agents post independently
**And** each agent holds a short-lived file lock during writes for concurrency safety
**And** reads are lock-free (eventual consistency — agents re-read on next loop iteration)
**And** blackboard state changes emit WebSocket events to the dashboard
**And** the blackboard continues functioning if one agent is temporarily unresponsive [NFR26]
**And** uses OpenClaw native `agentToAgent` protocol — no custom communication [NFR33]

## Tasks / Subtasks

- [ ] Task 1: Create blackboard service module (AC: #1, #2, #3)
  - [ ] 1.1 Create `src/lib/blackboard.js` — the core blackboard access layer
  - [ ] 1.2 Initialize three JSON files if missing:
    - `.system/blackboard/confidence-map.json`
    - `.system/blackboard/concerns.json`
    - `.system/blackboard/resolved-archive.json`
  - [ ] 1.3 Expose API: `readConfidenceMap()`, `writeConfidenceMap(update)`, `readConcerns()`, `writeConcern(concern)`, `readArchive()`, `writeArchive(entry)`

- [ ] Task 2: Implement file-level concurrency control (AC: #4, #5)
  - [ ] 2.1 Implement short-lived file lock for writes using `proper-lockfile` or OS-level advisory locks
  - [ ] 2.2 Lock acquisition timeout: 2 seconds (fail fast, retry on next loop)
  - [ ] 2.3 Reads are always lock-free — read current file state, accept eventual consistency
  - [ ] 2.4 Write pattern: acquire lock -> read -> merge -> write -> release lock

- [ ] Task 3: WebSocket event emission (AC: #6)
  - [ ] 3.1 After each successful write, emit WebSocket event via Gateway
  - [ ] 3.2 Event types:
    - `blackboard.confidence` — confidence map update
    - `blackboard.concern` — concern created/updated
    - `blackboard.resolved` — concern resolved
  - [ ] 3.3 Events contain only the delta (changed item), not the full state

- [ ] Task 4: Resilience to agent unavailability (AC: #7)
  - [ ] 4.1 Blackboard reads/writes do not depend on any specific agent being available
  - [ ] 4.2 If an agent fails to acquire lock, it retries on next loop iteration
  - [ ] 4.3 If an agent crashes, other agents continue reading/writing normally
  - [ ] 4.4 No agent is a single point of failure for blackboard operations

- [ ] Task 5: agentToAgent protocol integration (AC: #8)
  - [ ] 5.1 Blackboard operations are exposed via OpenClaw `agentToAgent` protocol
  - [ ] 5.2 Agents call blackboard through standard protocol, not direct file access
  - [ ] 5.3 The blackboard service mediates between protocol messages and file operations

- [ ] Task 6: Write tests
  - [ ] 6.1 Test concurrent writes from two agents — no data corruption
  - [ ] 6.2 Test read during write — read returns consistent (possibly stale) data
  - [ ] 6.3 Test WebSocket event emitted on write
  - [ ] 6.4 Test blackboard continues when one agent is down
  - [ ] 6.5 Test file initialization on first startup

## Dev Notes

- The blackboard is the system's brain — three structures: Confidence Map, Open Concerns, Resolved Archive (architecture.md#C4).
- Concurrency model (architecture.md#C4): "Each agent holds a short-lived file lock during writes. Reads are lock-free (eventual consistency acceptable)."
- WebSocket events for blackboard are defined in architecture.md#APIDesign: `blackboard.confidence`, `blackboard.concern`, `blackboard.resolved`.
- Blackboard feed must render in real-time with under 1 second latency (NFR27).
- File system is the primary data store (AR1) — no Redis, no SQLite, just JSON files.
- The blackboard service is part of the integration layer, not an agent itself. Agents call it via `agentToAgent`.

### Project Structure Notes

- Create: `src/lib/blackboard.js` — core blackboard access layer
- Initialize: `.system/blackboard/confidence-map.json`
- Initialize: `.system/blackboard/concerns.json`
- Initialize: `.system/blackboard/resolved-archive.json`

### References

- [Source: architecture.md#C4 — Shared Blackboard: three structures, concurrency model]
- [Source: architecture.md#APIDesign — blackboard WebSocket message schemas]
- [Source: prd.md#FR23 — maintain persistent shared blackboard]
- [Source: prd.md#FR24 — each permanent agent can read/write blackboard asynchronously]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
