# Story 4.6: Blackboard — Independent Event-Driven Agent Loops

Status: ready-for-dev

## Story

As the system,
I want each permanent agent to run its own independent event-driven loop,
so that agents react to relevant events without polling or wasting tokens.

## Acceptance Criteria

**Given** all three permanent agents are running
**When** the system is in steady state
**Then** Source of Truth loop runs: heartbeat -> check /specs/ -> read blackboard for concerns needing citations -> proactive spec analysis -> post findings -> sleep [FR28]
**And** BMad Master loop runs: check execution queue -> check proof inbox -> read blackboard for consensus actions -> post feasibility analysis -> project health -> sleep [FR28a]
**And** QA Guardian loop runs: check new merges -> read blackboard for concerns needing evidence -> test lowest confidence areas -> deep exploration -> post results -> sleep [FR28b]
**And** each agent sleeps until next trigger (heartbeat, new blackboard post, new proof, new merge) — no polling, no wasted tokens [FR28c]
**And** blackboard feed renders in real-time with under 1 second latency [NFR27]

## Tasks / Subtasks

- [ ] Task 1: Define agent loop framework (AC: all)
  - [ ] 1.1 Create `src/lib/agent-loop.js` — base event-driven loop class
  - [ ] 1.2 Support two trigger types: time-based (heartbeat interval) and event-based (new message, file change)
  - [ ] 1.3 Loop pattern: wake on trigger -> execute step sequence -> sleep until next trigger
  - [ ] 1.4 No polling: agents sleep and are woken by events

- [ ] Task 2: Implement Source of Truth loop (AC: #1)
  - [ ] 2.1 Create `src/agents/source-of-truth/event-loop.js`
  - [ ] 2.2 Step sequence:
    1. Heartbeat: check /specs/ for changes (Story 2.2)
    2. Blackboard read: find concerns needing spec citations
    3. Proactive analysis: run spec quality analysis (Story 2.4)
    4. Post findings: write results to blackboard or solicitations
    5. Sleep until next heartbeat tick or incoming query
  - [ ] 2.3 Trigger: heartbeat interval (configurable, default 60s) or incoming `agentToAgent` query

- [ ] Task 3: Implement BMad Master loop (AC: #2)
  - [ ] 3.1 Create `src/agents/bmad-master/event-loop.js`
  - [ ] 3.2 Step sequence:
    1. Check execution queue: launch containers for ready stories
    2. Check proof inbox: process completed container proofs
    3. Blackboard read: find consensus actions to execute
    4. Post feasibility: analyze pending concerns for feasibility
    5. Project health: run health metrics (Story 3.6)
    6. Sleep until next trigger
  - [ ] 3.3 Triggers: container completion, new proof, new blackboard post, execution queue change

- [ ] Task 4: Implement QA Guardian loop (AC: #3)
  - [ ] 4.1 Create `src/agents/qa-guardian/event-loop.js`
  - [ ] 4.2 Step sequence:
    1. Check new merges: detect merges to main since last check
    2. Blackboard read: find concerns needing test evidence
    3. Test lowest confidence: run tests on lowest-confidence spec sections
    4. Deep exploration: edge cases, stress tests (when idle, Story 5.6)
    5. Post results: update confidence map, post findings
    6. Sleep until next trigger
  - [ ] 4.3 Triggers: new merge to main, new concern, confidence decay timer

- [ ] Task 5: Implement sleep/wake mechanism (AC: #4)
  - [ ] 5.1 Use event emitters for wake triggers between agents
  - [ ] 5.2 Blackboard writes from one agent trigger wake in others if relevant
  - [ ] 5.3 Track wake reason for debugging and audit
  - [ ] 5.4 No unnecessary token consumption during sleep

- [ ] Task 6: Ensure real-time blackboard feed (AC: #5)
  - [ ] 6.1 Verify WebSocket propagation latency < 1 second
  - [ ] 6.2 Blackboard posts from any agent step emit events immediately
  - [ ] 6.3 Dashboard receives stream of all blackboard activity

- [ ] Task 7: Write tests
  - [ ] 7.1 Test Source of Truth loop executes steps in order
  - [ ] 7.2 Test BMad Master loop responds to new proof
  - [ ] 7.3 Test QA Guardian loop responds to new merge
  - [ ] 7.4 Test agents sleep when no triggers
  - [ ] 7.5 Test cross-agent wake: SoT blackboard post wakes BMM

## Dev Notes

- The event-driven loops are defined in architecture.md for each agent (C1, C2, C3) — each has a specific step sequence.
- "No polling, no wasted tokens" (FR28c) means agents should NOT periodically check for work. They should be event-driven, woken by triggers.
- Triggers between agents use OpenClaw's native event system via `agentToAgent` messages.
- The heartbeat is a time-based trigger (only for Source of Truth). BMad Master and QA Guardian are purely event-driven.
- Each agent's loop runs independently — they don't synchronize. This is the asynchronous blackboard architecture.
- Blackboard feed latency (NFR27): under 1 second from agent post to dashboard render.

### Project Structure Notes

- Create: `src/lib/agent-loop.js` — base loop framework
- Create: `src/agents/source-of-truth/event-loop.js`
- Create: `src/agents/bmad-master/event-loop.js`
- Create: `src/agents/qa-guardian/event-loop.js`

### References

- [Source: architecture.md#C1 — Source of Truth event-driven loop sequence]
- [Source: architecture.md#C2 — BMad Master event-driven loop sequence]
- [Source: architecture.md#C3 — QA Guardian event-driven loop sequence]
- [Source: prd.md#FR28 — Source of Truth event-driven loop]
- [Source: prd.md#FR28a — BMad Master event-driven loop]
- [Source: prd.md#FR28b — QA Guardian event-driven loop]
- [Source: prd.md#FR28c — agents sleep until next trigger]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
