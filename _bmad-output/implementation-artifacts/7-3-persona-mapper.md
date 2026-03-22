# Story 7.3: Persona Mapper

Status: ready-for-dev

## Story

As the system,
I want to map BMAD `.agent.yaml` persona definitions to OpenClaw `SOUL.md` + `AGENTS.md` format,
so that each container receives the correct persona configuration in OpenClaw's native format.

## Acceptance Criteria

**Given** `.bmad/personas/*.agent.yaml` files define BMAD personas
**When** a container needs to be spun up for a persona
**Then** the persona mapper reads the `.agent.yaml` file
**And** generates `SOUL.md` containing the persona definition (name, role, capabilities, constraints)
**And** generates `AGENTS.md` for the container workspace
**And** the mapper is deterministic Node.js code (no LLM calls)
**And** uses standard BMAD V6 agent definitions without modifications [NFR29]

## Tasks / Subtasks

- [ ] Task 1: Define persona mapping schema (AC: #1, #2)
  - [ ] Document the BMAD `.agent.yaml` schema: name, role, capabilities, constraints, tools, knowledge_areas
  - [ ] Document the OpenClaw `SOUL.md` format: persona description, behavioral instructions, capability definitions
  - [ ] Document the OpenClaw `AGENTS.md` format: available agents and their capabilities for inter-agent communication
  - [ ] Define the mapping rules from BMAD fields to OpenClaw fields

- [ ] Task 2: Implement BMAD persona file parser (AC: #1)
  - [ ] Create Node.js module: `src/integration/persona-mapper.js`
  - [ ] Parse YAML from `.bmad/personas/{persona}.agent.yaml`
  - [ ] Extract: name, role, capabilities (list), constraints (list), tools (list), context requirements
  - [ ] Validate required fields; error on missing required fields
  - [ ] Support all BMAD personas: analyst, pm, architect, sm, dev, qa, qa-verifier, devops, tech-writer, ux-designer

- [ ] Task 3: Implement SOUL.md generation (AC: #2)
  - [ ] Generate Markdown `SOUL.md` from parsed persona definition
  - [ ] Structure:
    ```
    # {Persona Name}
    ## Role
    {role description}
    ## Capabilities
    - {capability 1}
    - {capability 2}
    ## Constraints
    - {constraint 1}
    - {constraint 2}
    ## Tools
    - {tool 1}: {description}
    ## Context
    {context requirements for this container}
    ```
  - [ ] Include story-specific context: story file reference, branch, architecture context
  - [ ] Write to container workspace: `.openclaw/workspace/SOUL.md`

- [ ] Task 4: Implement AGENTS.md generation (AC: #3)
  - [ ] Generate `AGENTS.md` listing available agents this container can communicate with
  - [ ] For ephemeral containers: can communicate with BMad Master (proof submission, status), Source of Truth (queries)
  - [ ] For permanent agents: can communicate with all other permanent agents via blackboard
  - [ ] Include communication protocol instructions (agentToAgent usage)
  - [ ] Write to container workspace: `.openclaw/workspace/AGENTS.md`

- [ ] Task 5: Implement per-container persona generation (AC: #1, #2, #3)
  - [ ] Accept parameters: persona name, story context (story file, branch, architecture sections)
  - [ ] Generate persona files tailored to the specific container assignment
  - [ ] Ensure generation is deterministic: same inputs -> same outputs [NFR32]
  - [ ] Return paths to generated SOUL.md and AGENTS.md

- [ ] Task 6: Write unit tests for persona mapper
  - [ ] Test parsing of each persona type (dev, qa, qa-verifier, analyst, pm, architect, sm, devops, tech-writer)
  - [ ] Test SOUL.md generation matches expected format
  - [ ] Test AGENTS.md generation with correct agent listings
  - [ ] Test determinism: same input -> identical output
  - [ ] Verify no LLM calls in any code path

## Dev Notes

- This is part of the Integration Layer (C8), specifically the Persona Mapper (~200-300 LOC).
- Deterministic Node.js code only — zero LLM calls [CR5].
- Standard BMAD V6 agent definitions used without modifications [NFR29].
- The persona mapper is invoked during container spin-up, before the Lobster pipeline step begins.
- Persona files are specific to each BMAD persona defined in `.bmad/personas/`.
- OpenClaw expects SOUL.md and AGENTS.md in the container workspace directory.
- The Container Config Generator (Story 7.5) references the generated persona files.
- For permanent agents (Source of Truth, BMad Master, QA Guardian), persona files are generated once at startup.
- For ephemeral containers, persona files are generated per container spin-up with story-specific context.

### Project Structure Notes

- `src/integration/persona-mapper.js` — main persona mapper module
- `.bmad/personas/*.agent.yaml` — input BMAD persona definitions (pre-existing)
- `.openclaw/workspace/SOUL.md` — generated per-container persona (overwritten per container)
- `.openclaw/workspace/AGENTS.md` — generated per-container agent listing
- Module exports: `mapPersona(personaName, storyContext)`, `generateSoul(persona, context)`, `generateAgents(persona)`

### References

- [Source: architecture.md#C8 — Integration Layer, Persona Mapper]
- [Source: architecture.md#C5 — Ephemeral Persona Containers]
- [Source: architecture.md#File System layout — .bmad/personas/ and .openclaw/workspace/]
- [Source: prd.md#NFR29 — standard BMAD V6 agent definitions]
- [Source: prd.md#NFR32 — stateless and idempotent]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
