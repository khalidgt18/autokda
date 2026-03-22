# Story 10.3: YOLO Mode Auto-Decision & Deliberation Solicitations

Status: ready-for-dev

## Story

As the system,
I want YOLO mode to auto-decide on pending solicitations after timeout, and deliberation solicitations to include full context,
so that the system never blocks and users get complete information for decisions.

## Acceptance Criteria

**Given** the system is in YOLO mode and a solicitation has been pending beyond the configurable timeout
**When** the timeout expires
**Then** the system makes a best-effort decision and logs it to yolo-decisions.json [FR60]
**And** the user can later review and override the decision

**Given** a solicitation originates from deliberation loop escalation (deadlock)
**When** the solicitation is created
**Then** it includes full context from all three permanent agents: Source of Truth citations, QA Guardian evidence, BMad Master analysis [FR61]

## Tasks / Subtasks

- [ ] Task 1: Implement YOLO auto-decision timer (AC: #1)
  - [ ] Read YOLO auto-decide timeout from `.system/config.json` (default: configurable, e.g., 10 minutes)
  - [ ] Start a timer for each pending solicitation when in YOLO mode
  - [ ] On timeout expiry, trigger auto-decision logic
  - [ ] Timer resets if mode switches from YOLO to Supervised
  - [ ] Timer does not run in Supervised mode

- [ ] Task 2: Implement best-effort decision logic (AC: #1)
  - [ ] For each solicitation type, define a best-effort strategy:
    - Environment config: use reasonable defaults (e.g., localhost, standard ports)
    - Spec ambiguity: use the most literal interpretation of existing specs
    - Verification decision: accept if majority pass, flag for review
    - Performance target: use industry standard if spec is silent
  - [ ] Each decision includes: reasoning, confidence level (0-100%), fallback description
  - [ ] Log decision to `.system/yolo-decisions.json`:
    ```json
    {
      "id": "Y-{next}",
      "solicitation_id": "S-5",
      "decision": "Accepted page size of 20 as default",
      "confidence": 65,
      "reasoning": "No spec target. 20 is common industry default.",
      "timestamp": "ISO-8601",
      "overridden": false,
      "overridden_by": null
    }
    ```

- [ ] Task 3: Implement user review and override capability (AC: #2)
  - [ ] YOLO decisions appear in the YOLO Review Queue (FR107, Story 13.4)
  - [ ] User can accept the decision (mark as reviewed, no action)
  - [ ] User can override: provide a different answer, which triggers the normal answer propagation flow
  - [ ] On override: update `yolo-decisions.json` entry with `overridden: true, overridden_by: "user answer"`
  - [ ] Override triggers the same follow-up as a normal solicitation answer

- [ ] Task 4: Implement deliberation solicitation with full context (AC: #3)
  - [ ] When a concern reaches "deadlock" status on the blackboard (Epic 4):
    - Collect Source of Truth's position and citations
    - Collect QA Guardian's position and evidence (screenshots, measurements)
    - Collect BMad Master's position and analysis (feasibility, impact)
  - [ ] Create a solicitation with `deliberation_context`:
    ```json
    {
      "deliberation_context": {
        "concern_id": "C-12",
        "positions": [
          { "agent": "source-of-truth", "position": "...", "citations": [...] },
          { "agent": "qa-guardian", "position": "...", "evidence": [...] },
          { "agent": "bmad-master", "position": "...", "analysis": "..." }
        ]
      }
    }
    ```
  - [ ] Priority: HIGH (deadlocked concerns need user input)
  - [ ] This solicitation triggers the alert panel UI (Stories 12.4, FR93-FR96)

- [ ] Task 5: Implement mode-aware behavior (AC: #1)
  - [ ] Check current mode from `.system/config.json` or runtime state
  - [ ] YOLO mode: auto-decide after timeout, log, continue
  - [ ] Supervised mode: wait indefinitely (but continue other work), no auto-decision
  - [ ] Mode switching (Story 15.3): if switching from Supervised to YOLO, start timers for all pending solicitations
  - [ ] If switching from YOLO to Supervised, cancel all pending auto-decision timers

- [ ] Task 6: Write tests for YOLO auto-decision
  - [ ] Test timer starts in YOLO mode, doesn't start in Supervised
  - [ ] Test auto-decision triggers on timeout
  - [ ] Test decision logging to yolo-decisions.json
  - [ ] Test user override flow
  - [ ] Test deliberation solicitation includes all three agents' context
  - [ ] Test mode switching behavior with pending timers

## Dev Notes

- YOLO mode is one of two operating modes [FR72]. The other is Supervised [FR71].
- YOLO auto-decide timeout is configurable via Config tab system parameters [FR103].
- YOLO decisions are logged to `.system/yolo-decisions.json` — this file is NOT mounted in worker containers [NFR12].
- The YOLO Review Queue (FR107, Story 13.4) provides the dashboard UI for reviewing auto-decisions.
- Deliberation solicitations originate from the blackboard concern lifecycle (Epic 4, Story 4.4) when concerns reach "deadlock" status.
- The alert panel (Epic 12, Story 12.4) is the UI component that displays deadlock escalations.
- All three permanent agents contribute to deliberation context — each uses all its tools to support its position [FR26f].

### Project Structure Notes

- `.system/yolo-decisions.json` — YOLO decision log
- `.system/solicitations/pending.json` — solicitation queue (read/updated)
- `.system/config.json` — mode and timeout configuration
- Auto-decision timer management in the integration layer or solicitation service

### References

- [Source: architecture.md#C4 — Shared Blackboard, deadlock escalation]
- [Source: architecture.md#C9 — Admin Dashboard, YOLO Review Queue]
- [Source: prd.md#FR60 — YOLO mode best-effort decisions after timeout]
- [Source: prd.md#FR61 — deliberation solicitations include full context]
- [Source: prd.md#FR72 — YOLO mode]
- [Source: prd.md#FR107 — YOLO Review Queue]
- [Source: prd.md#NFR12 — yolo-decisions.json not accessible from workers]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
