# Story 14.7: Cost Report

Status: ready-for-dev

## Story

As a user,
I want a cost report with token usage per agent per model and total API spend,
so that I can understand and optimize the system's operational costs.

## Acceptance Criteria

**Given** the system has been running and consuming tokens
**When** the cost report is generated
**Then** it shows token usage broken down by: agent, model tier (Opus/Sonnet/Haiku), and time period [FR121]
**And** total API spend is calculated
**And** trends over time are included

## Tasks / Subtasks

- [ ] Task 1: Create cost report data aggregator (AC: #1)
  - [ ] 1.1 Create `src/services/costReportGenerator.ts`
  - [ ] 1.2 Read token consumption data from container state files (`.system/containers/active/*.json` and `.system/containers/history/*.json`)
  - [ ] 1.3 Aggregate by agent type: Source of Truth, BMad Master, QA Guardian, Dev containers, QA Verifiers, Other ephemeral
  - [ ] 1.4 Aggregate by model tier: Opus, Sonnet, Haiku
  - [ ] 1.5 Aggregate by time period: hourly, daily, weekly, total

- [ ] Task 2: Calculate total API spend (AC: #2)
  - [ ] 2.1 Define pricing per model tier (configurable — stored in `.system/config.json`)
  - [ ] 2.2 Default pricing: Opus input/output per 1K tokens, Sonnet input/output per 1K tokens, Haiku input/output per 1K tokens
  - [ ] 2.3 Calculate cost = sum(tokens * price_per_token) across all agents and tiers
  - [ ] 2.4 Show input tokens and output tokens separately if data available

- [ ] Task 3: Create cost report UI (AC: #1, #2, #3)
  - [ ] 3.1 Create `src/components/views/reports/CostReport.tsx`
  - [ ] 3.2 Header: "COST REPORT" with generation timestamp
  - [ ] 3.3 Summary section: total spend, average daily rate, budget remaining
  - [ ] 3.4 Token consumption table: same format as Cost & Resources view (Story 13.3) but with time period breakdown
  - [ ] 3.5 Time period selector: hourly, daily, weekly, all-time

- [ ] Task 4: Implement cost trends (AC: #3)
  - [ ] 4.1 Line chart showing spend over time using Recharts
  - [ ] 4.2 X-axis: time (hourly or daily based on selector)
  - [ ] 4.3 Y-axis: cost in USD
  - [ ] 4.4 Multiple lines: one per agent category (color-coded by agent color)
  - [ ] 4.5 Stacked area variant toggle for cumulative view
  - [ ] 4.6 Chart dimensions: full width, 300px height

- [ ] Task 5: Implement report export
  - [ ] 5.1 [Export as Markdown] button generates downloadable Markdown file
  - [ ] 5.2 [Export as CSV] button generates CSV with token counts and costs
  - [ ] 5.3 Include: generation timestamp, time range, agent breakdown, model tier breakdown, total spend

- [ ] Task 6: Integrate with dashboard
  - [ ] 6.1 Accessible from Cost & Resources view via [Generate Full Report] button
  - [ ] 6.2 Opens as a slide-over or dedicated sub-view
  - [ ] 6.3 Cache generated report

## Dev Notes

- **Data source:** Container state files contain `tokens_consumed` per container. Aggregate across all active and historical containers. Group by persona (agent type) and model_tier fields.
- **Pricing configuration:** Model pricing stored in `.system/config.json` (set via Config tab, Story 1.5). If not configured, use sensible defaults.
- **Trend data:** Requires time-series data. Build from container state files by grouping token consumption by hour/day based on container start/end times.
- **Charting:** Use Recharts (per UX tech recommendations). Line chart with agent-colored lines.

### UX DESIGN DETAILS

- **Token table:** Same styling as Story 13.3 Cost & Resources view table
- **Trend chart:** Recharts LineChart or AreaChart. Agent colors: SoT=Teal-500, BMM=Indigo-500, QAG=Emerald-500, Dev=Blue-400, QA Verifier=Amber-400. Grey-900 bg, Grey-700 grid lines.
- **Summary cards:** 24px/32px display font for total spend. Grey-900 bg, Grey-700 border, rounded-lg cards.
- **Export buttons:** Ghost style, Grey-300 text, download icons
- **Typography:** Section headers 16px/24px Inter semibold, table data 14px/20px Inter

### Project Structure Notes

- Create `src/services/costReportGenerator.ts`
- Create `src/components/views/reports/CostReport.tsx`

### References

- [Source: architecture.md#C2 — BMad Master, resource allocation and budget tracking]
- [Source: architecture.md#DataModel — Container State schema (tokens_consumed, model_tier)]
- [Source: prd.md#FR121]
- [Source: ux-design.md#CostResourcesView]
- [Source: ux-design.md#TechnologyRecommendations — Recharts]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
