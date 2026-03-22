# Story 13.3: Cost & Resources View

Status: ready-for-dev

## Story

As a user,
I want to see token consumption, container uptime, API costs, and budget tracking,
so that I can monitor and control the system's resource usage.

## Acceptance Criteria

**Given** the Cost & Resources view tab is selected
**When** the view renders
**Then** it displays total spend and running rate [FR106]
**And** token consumption table broken down by agent and model tier (Opus/Sonnet/Haiku)
**And** container uptime: permanent agents show continuous time, ephemeral show aggregate
**And** budget progress bar: green to amber at 70%, red at 90%
**And** cost trend sparkline chart showing hourly/daily spend
**And** estimated remaining cost based on current rate and remaining stories

## Tasks / Subtasks

- [ ] Task 1: Create CostResourcesView component (AC: #1)
  - [ ] 1.1 Create `src/components/views/CostResourcesView.tsx`
  - [ ] 1.2 Header: "COST & RESOURCES"
  - [ ] 1.3 Top section: total spend (large display font) and running rate
  - [ ] 1.4 Layout: summary cards at top, table below, charts at bottom

- [ ] Task 2: Implement token consumption table (AC: #2)
  - [ ] 2.1 Create `src/components/views/cost/TokenTable.tsx`
  - [ ] 2.2 Table columns: Agent, Opus, Sonnet, Haiku, Total
  - [ ] 2.3 Rows: Source of Truth, BMad Master, QA Guardian, Dev containers, QA Verifiers, Other ephemeral
  - [ ] 2.4 Token counts formatted with K suffix (e.g., "45.2K")
  - [ ] 2.5 Sortable columns
  - [ ] 2.6 Table styling: Grey-900 bg, Grey-700 borders, striped rows (alternating Grey-900/Grey-800)

- [ ] Task 3: Implement container uptime section (AC: #3)
  - [ ] 3.1 Create `src/components/views/cost/ContainerUptime.tsx`
  - [ ] 3.2 Permanent agents: show continuous uptime (e.g., "47h 23m")
  - [ ] 3.3 Ephemeral containers: show aggregate time across all instances (e.g., "Total 18h 45m across 12 instances")
  - [ ] 3.4 List format with agent icons

- [ ] Task 4: Implement budget progress bar (AC: #4)
  - [ ] 4.1 Create `src/components/views/cost/BudgetBar.tsx`
  - [ ] 4.2 Horizontal progress bar showing budget cap usage
  - [ ] 4.3 Show: "Budget cap: $X | Used: $Y | Remaining: $Z"
  - [ ] 4.4 Color: green (0-69%), amber at 70%, red at 90%
  - [ ] 4.5 Smooth color transition as percentage increases

- [ ] Task 5: Implement cost trend sparkline (AC: #5)
  - [ ] 5.1 Create `src/components/views/cost/CostTrend.tsx`
  - [ ] 5.2 Small sparkline chart using Recharts (or lightweight SVG)
  - [ ] 5.3 Show hourly/daily spend rate over project lifetime
  - [ ] 5.4 Toggle between hourly and daily view
  - [ ] 5.5 Line color: Indigo-500, fill area below: Indigo-500 at 20% opacity

- [ ] Task 6: Implement estimated remaining cost (AC: #6)
  - [ ] 6.1 Calculate: (remaining stories / completed stories) * total spend so far
  - [ ] 6.2 Display: "Estimated remaining: $X based on current rate and Y remaining stories"
  - [ ] 6.3 Grey-400 text, 14px/20px, positioned below budget bar

## Dev Notes

- **Data sources:** Token consumption and cost data aggregated from container state files in `.system/containers/`. Budget cap from `.system/config.json` (set in Config tab). Running rate calculated from recent token consumption rate.
- **Cost calculation:** Map token counts to USD costs per model tier (Opus, Sonnet, Haiku pricing). Pricing may be configurable in Config tab.
- **Real-time updates:** Subscribe to `container.status` WebSocket events for live token count updates.
- **Charting library:** Use Recharts for the sparkline chart per UX tech recommendations.

### UX DESIGN DETAILS

- **Total spend:** 24px/32px display font (Inter semibold), Grey-50 text
- **Running rate:** 16px/24px Inter, Grey-400 text, next to total spend
- **Token table:** Grey-900 bg, Grey-700 border, rounded-lg. Header row: Grey-800 bg, 12px/16px semibold. Data rows: 14px/20px. Alternating row stripes.
- **Container uptime:** 14px/20px Inter with agent icons, Grey-50 values
- **Budget bar:** Height 12px, rounded-full, Grey-700 track. Fill: green (#10B981) to amber (#F59E0B) at 70% to red (#EF4444) at 90%.
- **Sparkline:** ~100px height, Indigo-500 line, Indigo-500/20 fill area. Recharts ResponsiveContainer.
- **Card wrappers:** Grey-900 bg, 1px Grey-700 border, rounded-lg, padding 16px (UX7)
- **Typography:** Section headers 16px/24px Inter semibold (UX5)

### Project Structure Notes

- Create `src/components/views/CostResourcesView.tsx`
- Create `src/components/views/cost/TokenTable.tsx`
- Create `src/components/views/cost/ContainerUptime.tsx`
- Create `src/components/views/cost/BudgetBar.tsx`
- Create `src/components/views/cost/CostTrend.tsx`
- Create `src/stores/costStore.ts`

### References

- [Source: architecture.md#C9 — Secondary Views, Cost/Resources]
- [Source: architecture.md#DataModel — Container State]
- [Source: prd.md#FR106]
- [Source: ux-design.md#CostResourcesView]
- [Source: ux-design.md#TechnologyRecommendations — Recharts]
- [Source: ux-design.md#ComponentTokens — Cards]
- [Source: ux-design.md#Typography]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
