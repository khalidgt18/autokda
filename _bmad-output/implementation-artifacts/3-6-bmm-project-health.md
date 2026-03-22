# Story 3.6: BMad Master — Project Health & Resource Tracking

Status: ready-for-dev

## Story

As a user,
I want the BMad Master to track project health metrics and manage resource allocation,
so that I have visibility into velocity, retry rates, container usage, and budget.

## Acceptance Criteria

**Given** the BMad Master is managing active workflows
**When** it runs its project health analysis cycle
**Then** it tracks: velocity trends, retry rates, container failure patterns, and stale branches [FR17a]
**And** it manages resource allocation: model tier usage per container, concurrent container count, and budget tracking [FR17b]
**And** health metrics are posted to the blackboard or status file for dashboard consumption
**And** insights about resource optimization are posted to the blackboard during idle periods

## Tasks / Subtasks

- [ ] Task 1: Implement health metrics collector (AC: #1)
  - [ ] 1.1 Create `src/agents/bmad-master/health-tracker.js`
  - [ ] 1.2 Calculate velocity: stories completed per time period, average story completion time
  - [ ] 1.3 Track retry rates: verification rejections, container restarts per story
  - [ ] 1.4 Detect container failure patterns: recurring failures by persona, by story, by phase
  - [ ] 1.5 Detect stale branches: branches with no commits for configurable period

- [ ] Task 2: Implement resource allocation tracker (AC: #2)
  - [ ] 2.1 Track model tier usage: tokens consumed per model tier (Opus/Sonnet/Haiku) per container
  - [ ] 2.2 Track concurrent container count over time
  - [ ] 2.3 Implement budget tracking: total spend, spend rate, projected burn
  - [ ] 2.4 Compare against budget cap from config (FR102)

- [ ] Task 3: Persist and publish metrics (AC: #3)
  - [ ] 3.1 Write health metrics to `.system/health-metrics.json`
  - [ ] 3.2 Emit WebSocket events for dashboard consumption
  - [ ] 3.3 Structure for Cost & Resources view (FR106):
    ```json
    {
      "velocity": { "stories_per_day": 3.2, "avg_completion_hours": 2.5 },
      "retries": { "total": 5, "by_persona": { "dev": 3, "qa-verifier": 2 } },
      "resources": {
        "tokens": { "opus": 45000, "sonnet": 120000, "haiku": 8000 },
        "containers": { "active": 4, "peak": 7, "total_launched": 23 },
        "budget": { "spent": 12.50, "cap": 100.00, "period": "monthly" }
      },
      "stale_branches": ["story/1.3"],
      "last_updated": "2026-03-21T14:30:00Z"
    }
    ```

- [ ] Task 4: Generate optimization insights (AC: #4)
  - [ ] 4.1 During idle periods, analyze metrics for optimization opportunities
  - [ ] 4.2 Examples: "Dev containers using Opus could be downgraded to Sonnet", "Story X.Y has been retried 3 times — consider spec clarification"
  - [ ] 4.3 Post insights to blackboard for user visibility

- [ ] Task 5: Integrate into BMad Master event loop
  - [ ] 5.1 Add health check as a step in the BMad Master loop: "... -> project health -> sleep"
  - [ ] 5.2 Run after higher-priority tasks (execution queue, proof inbox, blackboard)

- [ ] Task 6: Write tests
  - [ ] 6.1 Test velocity calculation with story completion data
  - [ ] 6.2 Test budget tracking against cap
  - [ ] 6.3 Test stale branch detection
  - [ ] 6.4 Test metrics persistence to health-metrics.json

## Dev Notes

- BMad Master event loop (architecture.md#C2): "check execution queue -> check proof inbox -> read blackboard -> post feasibility -> project health -> sleep."
- Project health runs as the lowest-priority step — only when there's nothing more urgent.
- The Cost & Resources view (FR106, Epic 13 Story 13.3) consumes these metrics.
- Budget cap and model tier preferences come from Config tab (FR102, Story 1.5).
- Token consumption is tracked per container in container state (architecture.md#DataModel).

### Project Structure Notes

- Create: `src/agents/bmad-master/health-tracker.js`
- Write: `.system/health-metrics.json`
- Read: `.system/containers/history/*.json` — completed container data
- Read: `.system/config.json` — budget cap, model preferences

### References

- [Source: architecture.md#C2 — project health: velocity, retry rates, container failures, stale branches]
- [Source: architecture.md#C2 — resource allocation: model tier usage, concurrent containers, budget]
- [Source: prd.md#FR17a — track project health]
- [Source: prd.md#FR17b — manage resource allocation]
- [Source: prd.md#FR106 — Cost and Resources view]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
