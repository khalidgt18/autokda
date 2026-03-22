# Story 14.2: Blackboard History Persistence & Audit Trail

Status: ready-for-dev

## Story

As a user,
I want the full blackboard history and every system event persisted and searchable,
so that I have a complete audit trail of the system's decisions and actions.

## Acceptance Criteria

**Given** the system is running
**When** any event occurs (blackboard post, container lifecycle, verification, spec change, deployment, solicitation)
**Then** the full blackboard history is persisted: confidence map changes, concern lifecycle transitions, agent posts, resolved archive [FR115]
**And** the system maintains a full audit trail of every event, decision, and state change [FR118]
**And** all data is stored in `.system/` directory files

## Tasks / Subtasks

- [ ] Task 1: Design audit trail event schema (AC: #2)
  - [ ] 1.1 Create `src/types/auditEvent.ts`
  - [ ] 1.2 Event schema: id, timestamp, event_type, agent, description, data (payload), category
  - [ ] 1.3 Categories: container, verification, blackboard, confidence, story, spec-change, deployment, solicitation, alert, git
  - [ ] 1.4 Event types: container.started, container.terminated, blackboard.concern.created, blackboard.concern.transitioned, blackboard.confidence.updated, blackboard.post, verification.completed, spec.changed, solicitation.created, solicitation.resolved, alert.created, alert.resolved, story.created, story.status_changed, git.commit, git.pr_created, git.merged

- [ ] Task 2: Implement blackboard history persistence (AC: #1)
  - [ ] 2.1 Create `src/services/blackboardPersistence.ts`
  - [ ] 2.2 On every blackboard change, append to `.system/blackboard/history.jsonl` (JSON Lines format for append efficiency)
  - [ ] 2.3 Persist: confidence map changes (section, old score, new score, evidence_ref, timestamp)
  - [ ] 2.4 Persist: concern lifecycle transitions (concern_id, from_status, to_status, timestamp, triggering_agent)
  - [ ] 2.5 Persist: agent posts (agent, concern_id, position text, evidence refs, timestamp)
  - [ ] 2.6 Resolved archive already persisted in `.system/blackboard/resolved-archive.json` — ensure entries are never deleted, only appended

- [ ] Task 3: Implement system-wide audit trail (AC: #2)
  - [ ] 3.1 Create `src/services/auditTrail.ts`
  - [ ] 3.2 Central event bus: all system components emit events to the audit service
  - [ ] 3.3 Append each event to `.system/audit-trail.jsonl` (JSON Lines format)
  - [ ] 3.4 Events from: WebSocket messages, container lifecycle hooks, Lobster pipeline hooks, blackboard changes, solicitation lifecycle, git operations
  - [ ] 3.5 Each event includes: unique ID, ISO timestamp, event type, agent/source, human-readable description, structured data payload

- [ ] Task 4: Ensure data integrity and storage (AC: #3)
  - [ ] 4.1 All audit data stored in `.system/` directory per AR1, AR2
  - [ ] 4.2 Use append-only writes (JSON Lines) to avoid file corruption
  - [ ] 4.3 Periodic file rotation: split audit-trail.jsonl when it exceeds 50MB (create audit-trail-{date}.jsonl)
  - [ ] 4.4 Index file for fast lookup: `.system/audit-trail-index.json` with event type counts and date ranges per file
  - [ ] 4.5 Support 30+ days of continuous operation (NFR17)

- [ ] Task 5: Emit WebSocket events for dashboard consumption
  - [ ] 5.1 All audit events emitted to Gateway WebSocket for real-time dashboard updates
  - [ ] 5.2 Dashboard Timeline view (Story 13.1) consumes these events
  - [ ] 5.3 WebSocket message format matches architecture.md schema

## Dev Notes

- **JSON Lines format:** Each line is a complete JSON object. This enables efficient append-only writes and line-by-line reading. No need to parse entire file to add entries. Use `\n` separator.
- **File storage (AR1):** No external database. All persistence is file-based in `.system/` directory.
- **Event bus pattern:** Central event emitter (Node.js EventEmitter) where all system components publish events. Audit trail service subscribes to all events. Dashboard WebSocket bridge also subscribes for real-time push.
- **Performance:** Buffered writes — accumulate events in memory and flush every 1 second or every 50 events, whichever comes first.
- **Existing blackboard files:** `.system/blackboard/confidence-map.json`, `.system/blackboard/concerns.json`, and `.system/blackboard/resolved-archive.json` already store current state. This story adds historical tracking (every change, not just current state).

### Project Structure Notes

- Create `src/services/blackboardPersistence.ts`
- Create `src/services/auditTrail.ts`
- Create `src/types/auditEvent.ts`
- Files created: `.system/blackboard/history.jsonl`, `.system/audit-trail.jsonl`, `.system/audit-trail-index.json`

### References

- [Source: architecture.md#C4 — Shared Blackboard (confidence map, concerns, resolved archive)]
- [Source: architecture.md#DataModel — File system layout, .system/]
- [Source: architecture.md#StatusFlow]
- [Source: prd.md#FR115, FR118]
- [Source: prd.md#AR1 — file system as primary data store]
- [Source: prd.md#AR2 — .system/ directory for all system state]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
