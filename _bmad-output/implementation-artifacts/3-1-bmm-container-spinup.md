# Story 3.1: BMad Master — Ephemeral Container Spin-Up & Persona Assignment

Status: ready-for-dev

## Story

As the BMad Master,
I want to spin up ephemeral OpenClaw containers with the correct persona, story context, and branch assignment,
so that each BMAD persona can execute its role in an isolated container.

## Acceptance Criteria

**Given** the BMad Master has a work item requiring a specific persona (e.g., Dev for Story 2.1)
**When** BMad Master initiates container creation
**Then** an OpenClaw container spins up with: SOUL.md containing the persona definition, the story file, architecture context, and git access to the assigned branch [FR29]
**And** the container can read files, write code, run commands, commit to its branch, and communicate via `agentToAgent` [FR30]
**And** the container receives its persona from `.bmad/personas/*.agent.yaml` mapped to SOUL.md format
**And** ambiguity in requirements routes to Source of Truth agent or solicitation queue [FR35]
**And** BMad Master is the sole writer to /docs/ (along with ephemeral BMAD agents it controls) [FR17c]
**And** container spin-up to first tool execution completes in under 10 seconds [NFR5]
**And** worker container failure does not affect other running workers [NFR19]

## Tasks / Subtasks

- [ ] Task 1: Implement container spin-up orchestrator (AC: #1, #6)
  - [ ] 1.1 Create `src/agents/bmad-master/container-manager.js`
  - [ ] 1.2 Accept work item: `{ persona, story_id, branch, context }`
  - [ ] 1.3 Generate container ID: `container-{persona}-{story_id}-{timestamp}`
  - [ ] 1.4 Call Container Config Generator (C8) to produce `openclaw.json` for the container
  - [ ] 1.5 Call Persona Mapper (C8) to convert `.bmad/personas/{persona}.agent.yaml` to `SOUL.md`
  - [ ] 1.6 Start OpenClaw container via Docker with generated config
  - [ ] 1.7 Track container state in `.system/containers/active/{id}.json`

- [ ] Task 2: Configure container workspace (AC: #1, #2)
  - [ ] 2.1 Mount workspace with: `SOUL.md`, `AGENTS.md`, story file, architecture docs
  - [ ] 2.2 Configure git access to assigned branch only
  - [ ] 2.3 Set up `agentToAgent` communication channel back to permanent agents
  - [ ] 2.4 Apply data boundary rules (architecture.md#SecurityArchitecture table)

- [ ] Task 3: Persona mapping (AC: #3)
  - [ ] 3.1 Use Persona Mapper module to convert `.agent.yaml` format to OpenClaw `SOUL.md` + `AGENTS.md`
  - [ ] 3.2 Map BMAD persona attributes: name, role, capabilities, constraints
  - [ ] 3.3 Include persona-specific tool access (Dev gets shell+git, QA gets browser+DB)

- [ ] Task 4: Ambiguity routing (AC: #4)
  - [ ] 4.1 Configure container's `agentToAgent` to route unclear requirements to Source of Truth
  - [ ] 4.2 If Source of Truth cannot answer, route to solicitation queue
  - [ ] 4.3 Container continues working on unblocked tasks while waiting

- [ ] Task 5: Isolation and failure handling (AC: #5, #7)
  - [ ] 5.1 Each container runs in isolated Docker with least-privilege (NFR9)
  - [ ] 5.2 Container failure (crash, OOM) is caught and logged without affecting others
  - [ ] 5.3 On failure, update container state to "failed" and notify BMad Master
  - [ ] 5.4 BMad Master can retry with a new container

- [ ] Task 6: Write tests
  - [ ] 6.1 Test container spin-up with Dev persona — verify SOUL.md content
  - [ ] 6.2 Test container has correct git branch access
  - [ ] 6.3 Test container failure isolation — other containers unaffected
  - [ ] 6.4 Test spin-up time under 10 seconds

## Dev Notes

- Container lifecycle (architecture.md#C5): 1) BMad Master determines work and persona, 2) Container spins up with SOUL.md + story + context + branch, 3) Container executes, 4) Full reasoning persisted, 5) Proof submitted, 6) Only BMad Master can free.
- Persona files live at `.bmad/personas/*.agent.yaml` — standard BMAD V6 format (NFR29).
- The Persona Mapper and Container Config Generator are part of the Integration Layer (C8, ~200-300 LOC each).
- Data boundary enforcement table (architecture.md#SecurityArchitecture):
  - Dev containers: R/W on assigned branch `/src/`, `/tests/`; Read `/docs/stories/`; No `.system/` access.
  - QA Verifier: Read code; Read story files; R/W evidence; Full test access to running software.
- Container state schema: `{ id, persona, story, branch, model_tier, status, started_at, tokens_consumed, last_checkpoint, reasoning_log }`.

### Project Structure Notes

- Create: `src/agents/bmad-master/container-manager.js`
- Use: `src/integration/persona-mapper.js` (from Epic 7)
- Use: `src/integration/config-generator.js` (from Epic 7)
- Write: `.system/containers/active/{id}.json`
- Read: `.bmad/personas/*.agent.yaml`

### References

- [Source: architecture.md#C5 — Ephemeral Persona Containers lifecycle]
- [Source: architecture.md#C8 — Persona Mapper, Container Config Generator]
- [Source: architecture.md#SecurityArchitecture — data boundary enforcement table]
- [Source: prd.md#FR29 — spin up OpenClaw container per persona]
- [Source: prd.md#FR30 — containers execute BMAD role]
- [Source: prd.md#FR35 — route ambiguity to Source of Truth or solicitation]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
