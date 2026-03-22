# Story 7.5: Container Config Generator

Status: ready-for-dev

## Story

As the system,
I want to generate per-story `openclaw.json` container configurations with correct persona, workspace paths, sandbox config, and model tier,
so that each container is properly configured for its role and access boundaries.

## Acceptance Criteria

**Given** a story requires a container spin-up
**When** the config generator runs
**Then** it produces `.openclaw/configs/{story-id}.json` with: persona reference, workspace paths, sandbox configuration, and model tier selection
**And** model tier assignment follows: Opus for architecture/comprehension, Sonnet for Dev/QA/routine, Haiku for validation/status [FR102]
**And** data boundary rules are enforced via mount configuration: Dev containers get branch access only, QA Verifier gets test access, etc. (AR8)
**And** sensitive files (`.system/yolo-decisions.json`, `.system/escalations.json`) are not mounted in worker containers [NFR12]

## Tasks / Subtasks

- [ ] Task 1: Define container config schema (AC: #1)
  - [ ] Create the `openclaw.json` config schema for containers:
    ```json
    {
      "persona": "dev",
      "soul_md": ".openclaw/workspace/SOUL.md",
      "agents_md": ".openclaw/workspace/AGENTS.md",
      "workspace": { "root": "...", "mounts": [...] },
      "sandbox": { "network": "...", "filesystem": [...] },
      "model_tier": "sonnet",
      "story": "story-2.1",
      "branch": "story/2.1",
      "timeout": 1800
    }
    ```
  - [ ] Document each field's purpose and valid values

- [ ] Task 2: Implement model tier assignment (AC: #2)
  - [ ] Create Node.js module: `src/integration/config-generator.js`
  - [ ] Default model tier mapping:
    - Opus: architect, analyst (comprehension-heavy personas)
    - Sonnet: dev, qa, qa-verifier, pm, sm (execution-heavy personas)
    - Haiku: validation, status checks (lightweight tasks)
  - [ ] Check for persona-level overrides in story frontmatter `model_tier` field
  - [ ] Check for global overrides in `.system/config.json` model preferences (Config tab)
  - [ ] Priority: story frontmatter > config.json > default mapping

- [ ] Task 3: Implement data boundary enforcement via mounts (AC: #3)
  - [ ] Define mount configurations per persona type:
    - **Ephemeral Dev**: read `/docs/stories/` (own story), read+write `/src/` and `/tests/` (assigned branch only), query Source of Truth for specs
    - **Ephemeral QA Verifier**: read `/docs/stories/`, read `/src/`, read `.system/evidence/` (write evidence), full test access to running software
    - **Source of Truth**: read+write `/specs/`, read `/docs/`, read+write `.system/blackboard/`, read+write `.system/spec-index.json`
    - **BMad Master**: read `/docs/`, read+write `/docs/stories/`, read+write `/docs/epics/`, read+write `.system/blackboard/`, read+write `bmm-workflow-status.yaml`
    - **QA Guardian**: read `/docs/`, read `/src/` (git log), read+write `.system/blackboard/`, read `.system/evidence/`, full test access
  - [ ] Generate Docker volume mount specifications for each persona

- [ ] Task 4: Implement sensitive file exclusion (AC: #4)
  - [ ] Ensure `.system/yolo-decisions.json` is NOT mounted in any ephemeral worker container
  - [ ] Ensure `.system/escalations.json` is NOT mounted in any ephemeral worker container
  - [ ] Validate mount configuration against exclusion list before generating config
  - [ ] Log a warning if any excluded file would be accessible

- [ ] Task 5: Implement config file generation (AC: #1)
  - [ ] Accept parameters: story_id, persona, branch, additional context
  - [ ] Read persona mapping from Story 7.3 (persona-mapper)
  - [ ] Generate `.openclaw/configs/{story-id}.json` for Dev containers
  - [ ] Generate `.openclaw/configs/{story-id}-verify.json` for QA Verifier containers
  - [ ] Ensure generation is deterministic and idempotent [NFR32]

- [ ] Task 6: Implement sandbox configuration (AC: #3)
  - [ ] Network configuration: Dev containers get restricted network, QA containers get dev environment access
  - [ ] Filesystem configuration: least-privilege per persona [NFR9]
  - [ ] Resource limits: memory, CPU (configurable per model tier)
  - [ ] Environment variables: inject API tokens, git credentials from host (not stored in .system/) [NFR10]

- [ ] Task 7: Write unit tests for config generator
  - [ ] Test config generation for each persona type
  - [ ] Test model tier assignment with defaults and overrides
  - [ ] Test data boundary enforcement (correct mounts per persona)
  - [ ] Test sensitive file exclusion
  - [ ] Test idempotency
  - [ ] Test sandbox configuration correctness

## Dev Notes

- This is part of the Integration Layer (C8), specifically the Container Config Generator (part of translator).
- Deterministic Node.js code — no LLM calls [CR5].
- Data boundary enforcement is the primary security mechanism for container isolation [AR8].
- The data boundary table in architecture.md defines exactly which directories each agent type can access.
- Git credentials and API tokens are stored in host credential manager, injected via environment variables [NFR10].
- Container isolation uses Docker with least-privilege [NFR9].
- Up to 8 concurrent containers supported [NFR14].
- Config generator is called by the Lobster pipeline during the container-spin-up step.
- The generated config references SOUL.md and AGENTS.md produced by the Persona Mapper (Story 7.3).

### Project Structure Notes

- `src/integration/config-generator.js` — config generator module
- `.openclaw/configs/{story-id}.json` — per-story Dev container configs
- `.openclaw/configs/{story-id}-verify.json` — per-story QA Verifier container configs
- Module exports: `generateConfig(storyId, persona, branch, options)`, `getModelTier(persona, overrides)`, `getMounts(persona)`

### References

- [Source: architecture.md#C8 — Integration Layer, Container Config Generator]
- [Source: architecture.md#Data Boundary Enforcement table]
- [Source: architecture.md#Security Architecture — Container Isolation]
- [Source: architecture.md#Container State schema]
- [Source: prd.md#FR102 — model tier preferences]
- [Source: prd.md#NFR9 — least-privilege isolation]
- [Source: prd.md#NFR10 — secure credential storage]
- [Source: prd.md#NFR12 — sensitive files excluded from workers]
- [Source: prd.md#NFR14 — up to 8 concurrent containers]
- [Source: prd.md#AR8 — data boundary enforcement]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
