# Story 1.5: Config Tab — System Configuration UI

Status: ready-for-dev

## Story

As a user,
I want a Config tab in the dashboard where I can set GitHub remote, environment details, model preferences, budget caps, and system parameters,
so that I have a single place to configure all system settings.

## Acceptance Criteria

**Given** the dashboard is loaded and the Config tab is selected
**When** the user views the Config tab
**Then** the following configuration sections are displayed:
**And** GitHub Integration: remote URL field, auth method selector (SSH/Token), token field (masked) [FR100]
**And** Environments: dev section (hosting, database, runtime, URL) and prod section (hosting, domain, deployment method) [FR101]
**And** Model Preferences: architecture tier selector, development tier selector, validation tier selector, budget cap with period selector [FR102]
**And** System Parameters: heartbeat interval (seconds), max concurrent containers, verification timeout (seconds), blackboard poll interval, YOLO auto-decide timeout [FR103]
**And** required fields are marked with asterisks and validated inline
**And** Save button persists configuration and changes take effect immediately
**And** sensitive fields (tokens) are masked with show/hide toggle [NFR10]

## Tasks / Subtasks

- [ ] Task 1: Create Config view component (AC: #1)
  - [ ] 1.1 Create `src/dashboard/views/ConfigView.tsx` React component
  - [ ] 1.2 Implement tab navigation integration — Config tab in the global shell tab bar
  - [ ] 1.3 Layout: scrollable single-column form with section cards

- [ ] Task 2: GitHub Integration section (AC: #2)
  - [ ] 2.1 Remote URL text input with URL validation
  - [ ] 2.2 Auth method segmented control: SSH / Token
  - [ ] 2.3 Token field: password input with show/hide eye icon toggle
  - [ ] 2.4 Connection test button (optional: verify GitHub connectivity)

- [ ] Task 3: Environments section (AC: #3)
  - [ ] 3.1 Dev environment card: hosting (text), database (text), runtime (text), URL (URL input)
  - [ ] 3.2 Prod environment card: hosting (text), domain (text), deployment method (select: GitHub Actions / manual)
  - [ ] 3.3 Required field indicators (asterisks)

- [ ] Task 4: Model Preferences section (AC: #4)
  - [ ] 4.1 Architecture tier selector: dropdown (Opus / Sonnet / Haiku)
  - [ ] 4.2 Development tier selector: dropdown
  - [ ] 4.3 Validation tier selector: dropdown
  - [ ] 4.4 Budget cap: numeric input with period selector (daily / weekly / monthly)

- [ ] Task 5: System Parameters section (AC: #5)
  - [ ] 5.1 Heartbeat interval: numeric input (seconds), default 60
  - [ ] 5.2 Max concurrent containers: numeric input, default 8
  - [ ] 5.3 Verification timeout: numeric input (seconds), default 300
  - [ ] 5.4 Blackboard poll interval: numeric input (seconds), default 5
  - [ ] 5.5 YOLO auto-decide timeout: numeric input (seconds), default 300

- [ ] Task 6: Validation and persistence (AC: #6, #7)
  - [ ] 6.1 Inline validation for required fields, URL formats, numeric ranges
  - [ ] 6.2 Save button sends `user.config_update` WebSocket message
  - [ ] 6.3 Backend handler writes to `.system/config.json` via config-manager
  - [ ] 6.4 Show success toast on save, error toast on failure
  - [ ] 6.5 Changes take effect immediately (no restart required)

- [ ] Task 7: Security — mask sensitive fields (AC: #8)
  - [ ] 7.1 Token field uses `type="password"` by default
  - [ ] 7.2 Show/hide toggle changes type between "password" and "text"
  - [ ] 7.3 Token is never logged in WebSocket messages or reasoning chains

- [ ] Task 8: Write tests
  - [ ] 8.1 Render test: all four sections display
  - [ ] 8.2 Validation test: required fields prevent save when empty
  - [ ] 8.3 Persistence test: save sends correct WebSocket message
  - [ ] 8.4 Security test: token field is masked by default

## Dev Notes

- Dashboard stack: React 18+, Tailwind CSS 3+, native WebSocket client (architecture.md#C9).
- Dark mode only (AR11). Use Grey-950 background, Grey-900 card backgrounds, 1px Grey-700 borders, rounded-lg (UX7).
- Typography: Inter for UI text, JetBrains Mono for code/config values (UX5).
- 4px spacing grid (UX6).
- WebSocket message for config updates: `{ type: "user.config_update", data: { key, value } }` — defined in architecture.md API Design.
- The Config tab is one of the global shell tabs (UX3): Dashboard, Confidence, Concerns, Stories, Timeline, Cost, YOLO Queue, Evidence, Config.
- Config persistence goes to `.system/config.json` via the config-manager module (Story 1.3).

### Project Structure Notes

- Create: `src/dashboard/views/ConfigView.tsx`
- Create: `src/dashboard/components/config/GitHubSection.tsx`
- Create: `src/dashboard/components/config/EnvironmentsSection.tsx`
- Create: `src/dashboard/components/config/ModelPreferencesSection.tsx`
- Create: `src/dashboard/components/config/SystemParamsSection.tsx`
- Dashboard lives under `src/dashboard/`

### References

- [Source: architecture.md#C9 — Admin Dashboard: React 18+, Tailwind CSS 3+, native WebSocket]
- [Source: architecture.md#APIDesign — WebSocket message schema: user.config_update]
- [Source: prd.md#FR100 — Config tab GitHub remote and auth]
- [Source: prd.md#FR101 — Config tab dev/prod environment details]
- [Source: prd.md#FR102 — Config tab model tier preferences and budget caps]
- [Source: prd.md#FR103 — Config tab system parameters]
- [Source: ux-design.md#ViewHierarchy — Config view purpose and FR coverage]
- [Source: ux-design.md#DesignSystem — dark mode palette, typography, spacing]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
