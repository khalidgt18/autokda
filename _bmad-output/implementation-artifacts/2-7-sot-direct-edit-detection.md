# Story 2.7: Source of Truth — Direct Edit Contradiction Detection & Logging

Status: ready-for-dev

## Story

As a user,
I want the system to detect when my direct edits to /specs/ files contradict other spec files,
so that cross-file inconsistencies from manual edits are caught automatically.

## Acceptance Criteria

**Given** a user directly edits a file in /specs/ (via dashboard editor or external editor)
**When** the Source of Truth heartbeat detects the change and processes the new content
**Then** it cross-references the new content against all other spec files [FR11g]
**And** if a contradiction is found, it raises a HIGH priority concern on the blackboard
**And** the concern cites both the edited file/section and the conflicting file/section
**And** all contradiction resolutions (from any source) are logged in the Resolved Archive with: old spec content, new statement, which version won, and user reasoning [FR11h]

## Tasks / Subtasks

- [ ] Task 1: Detect direct edits and analyze changes (AC: #1)
  - [ ] 1.1 In the heartbeat change detection (Story 2.2), when a file modification is detected, determine the diff (old vs new content)
  - [ ] 1.2 Extract the specific changed/added sections using heading index comparison
  - [ ] 1.3 Identify the semantic meaning of the changes

- [ ] Task 2: Cross-reference against other spec files (AC: #1, #2)
  - [ ] 2.1 Reuse contradiction detection logic from Story 2.6 (`contradiction-guard.js`)
  - [ ] 2.2 Compare changed content against ALL other spec files (not the same file)
  - [ ] 2.3 Use LLM reasoning for semantic contradiction detection

- [ ] Task 3: Raise HIGH priority blackboard concern (AC: #2, #3)
  - [ ] 3.1 If contradiction found, create a concern in `.system/blackboard/concerns.json`
  - [ ] 3.2 Set priority to HIGH, status to "open"
  - [ ] 3.3 Include citations for both sides:
    ```json
    {
      "id": "C-XX",
      "priority": "HIGH",
      "status": "open",
      "title": "Direct edit contradiction: [edited file] vs [conflicting file]",
      "positions": [
        {
          "agent": "source-of-truth",
          "position": "User edited specs/business-model.md §4.3 to say X, but specs/technical.md §2.1 says Y",
          "evidence": ["citation of edited section", "citation of conflicting section"]
        }
      ]
    }
    ```

- [ ] Task 4: Log contradiction resolutions in Resolved Archive (AC: #4)
  - [ ] 4.1 When any contradiction is resolved (from any source — user response, consensus, etc.), log to resolved archive
  - [ ] 4.2 Resolution entry includes: old spec content, new statement, which version won, user reasoning, timestamp
  - [ ] 4.3 Append to `.system/blackboard/resolved-archive.json`

- [ ] Task 5: Write tests
  - [ ] 5.1 Test direct edit with no cross-file contradiction — no concern raised
  - [ ] 5.2 Test direct edit contradicting another file — HIGH concern raised
  - [ ] 5.3 Test concern includes citations for both files
  - [ ] 5.4 Test resolution logging includes all required fields

## Dev Notes

- This differs from Story 2.6 (user response contradiction guard): this handles direct file edits detected via heartbeat, not solicitation responses.
- The heartbeat (Story 2.2) detects the change; this story adds the cross-file contradiction check on top.
- Contradiction detection logic should be shared with Story 2.6 to avoid duplication — extract into a common utility.
- Resolution logging (FR11h) applies to ALL contradiction resolutions, not just direct edits. This story implements the logging mechanism.
- The concern lifecycle follows Story 4.3 rules: open -> investigating -> consensus/deadlock.

### Project Structure Notes

- Modify: `src/agents/source-of-truth/heartbeat.js` — add cross-reference step after change detection
- Reuse: `src/agents/source-of-truth/contradiction-guard.js` — shared contradiction detection
- Write: `.system/blackboard/concerns.json` — HIGH priority concerns
- Write: `.system/blackboard/resolved-archive.json` — resolution logging

### References

- [Source: architecture.md#C1 — direct-edit contradiction detection, resolution logging]
- [Source: prd.md#FR11g — detect direct user edits that contradict other spec files]
- [Source: prd.md#FR11h — all contradiction resolutions logged in Resolved Archive]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
