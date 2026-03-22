# Story 2.2: Source of Truth — Change Detection & Impact Reports

Status: ready-for-dev

## Story

As the BMad Master,
I want to receive structured impact reports when /specs/ files change,
so that I can re-plan stories, update architecture, and notify affected containers.

## Acceptance Criteria

**Given** the Source of Truth agent is running with a valid spec index
**When** the heartbeat detects a file addition, modification, or deletion in /specs/ [FR6]
**Then** the Source of Truth agent compares new SHA-256 hashes against the stored index
**And** generates a structured impact report containing: changed files, affected stories, affected architecture sections, recommended actions [FR7]
**And** sends the impact report to BMad Master via `agentToAgent`
**And** updates `.system/spec-index.json` with new hashes
**And** the heartbeat polling interval defaults to 60 seconds and is configurable [FR6]
**And** impact analysis completes in under 30 seconds per change [NFR2]

## Tasks / Subtasks

- [ ] Task 1: Implement heartbeat polling loop (AC: #1, #5)
  - [ ] 1.1 Create `src/agents/source-of-truth/heartbeat.js` module
  - [ ] 1.2 Implement configurable polling interval (read from `.system/config.json`, default 60s)
  - [ ] 1.3 On each tick: scan /specs/, compute SHA-256 hashes, compare against spec-index.json
  - [ ] 1.4 Detect three change types: additions (new files), modifications (hash changed), deletions (files missing)

- [ ] Task 2: Generate structured impact reports (AC: #2)
  - [ ] 2.1 Create `src/agents/source-of-truth/impact-analyzer.js` module
  - [ ] 2.2 For each changed file, identify affected sections using heading index
  - [ ] 2.3 Cross-reference changed sections against story `spec_sections` frontmatter in `/docs/stories/`
  - [ ] 2.4 Build impact report:
    ```json
    {
      "id": "impact-001",
      "timestamp": "2026-03-21T14:30:00Z",
      "changes": [
        {
          "file": "specs/business-model.md",
          "type": "modified",
          "sections_changed": ["§4.3 Tax Display"],
          "diff_summary": "Added multi-jurisdiction requirement"
        }
      ],
      "affected_stories": ["story-3.2", "story-8.1"],
      "affected_architecture_sections": ["Checkout Flow"],
      "recommended_actions": [
        { "action": "create_story", "reason": "New multi-jurisdiction tax requirement" },
        { "action": "notify_container", "container": "dev-story-3.2", "reason": "Spec changed mid-development" }
      ]
    }
    ```

- [ ] Task 3: Send impact report to BMad Master (AC: #3)
  - [ ] 3.1 Send via `agentToAgent` protocol
  - [ ] 3.2 Include full impact report in message payload
  - [ ] 3.3 Log the report to `.system/change-log.json` for audit trail

- [ ] Task 4: Update spec index (AC: #4)
  - [ ] 4.1 After change detection, re-index changed files
  - [ ] 4.2 Update `.system/spec-index.json` with new hashes and timestamps
  - [ ] 4.3 Atomic write to prevent corruption during update

- [ ] Task 5: Performance validation (AC: #6)
  - [ ] 5.1 Benchmark impact analysis with multi-file changes
  - [ ] 5.2 Ensure analysis completes under 30 seconds per change event

- [ ] Task 6: Write tests
  - [ ] 6.1 Test file addition detection
  - [ ] 6.2 Test file modification detection (content change = hash change)
  - [ ] 6.3 Test file deletion detection
  - [ ] 6.4 Test impact report contains affected stories
  - [ ] 6.5 Test spec index is updated after detection
  - [ ] 6.6 Test configurable heartbeat interval

## Dev Notes

- The heartbeat is the Source of Truth agent's primary event trigger (architecture.md#C1). It runs as part of the agent's event-driven loop: heartbeat -> check /specs/ -> read blackboard -> proactive analysis -> post -> sleep.
- Change detection compares SHA-256 hashes — any byte change in a file produces a different hash.
- The impact analyzer needs read access to `/docs/stories/` to find affected stories via `spec_sections` frontmatter.
- `.system/change-log.json` provides chronological audit trail of all spec changes.
- The heartbeat interval is configurable via `.system/config.json` system.heartbeat_interval (Story 1.5).
- This feeds directly into BMad Master's delta story generation (Story 3.5).

### Project Structure Notes

- Create: `src/agents/source-of-truth/heartbeat.js` — polling loop
- Create: `src/agents/source-of-truth/impact-analyzer.js` — impact report generation
- Modify: `.system/spec-index.json` — updated on each detection cycle
- Create: `.system/change-log.json` — chronological change audit

### References

- [Source: architecture.md#C1 — heartbeat detects changes, generates impact reports]
- [Source: architecture.md#DataFlow — change propagation flow diagram]
- [Source: prd.md#FR6 — detect file additions, modifications, deletions via heartbeat]
- [Source: prd.md#FR7 — generate structured impact reports]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
