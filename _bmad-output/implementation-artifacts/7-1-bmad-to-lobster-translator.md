# Story 7.1: BMAD-to-Lobster Translator

Status: ready-for-dev

## Story

As the system,
I want to convert BMAD story Markdown with frontmatter into executable Lobster pipeline YAML,
so that stories are automatically translated into container orchestration instructions.

## Acceptance Criteria

**Given** a BMAD story file exists in /docs/stories/ with frontmatter (id, dependencies, persona, acceptance criteria)
**When** the translator processes the story
**Then** it generates a `.lobster` pipeline YAML file in `.openclaw/pipelines/` [FR49]
**And** the pipeline contains steps: container-spin-up -> execute -> proof-submit -> qa-verify -> approve/reject -> pr-create
**And** dependencies from story frontmatter are parsed and used for step sequencing and pipeline triggers [FR50]
**And** the generated YAML uses standard Lobster format without Lobster engine modifications [NFR30]
**And** the translator is deterministic Node.js code (no LLM calls) [CR5]
**And** integration components are stateless and idempotently re-runnable [NFR32]

## Tasks / Subtasks

- [ ] Task 1: Implement story frontmatter parser (AC: #1, #3)
  - [ ] Create Node.js module: `src/integration/translator.js` (or `.ts`)
  - [ ] Parse YAML frontmatter from Markdown story files in `/docs/stories/`
  - [ ] Extract fields: `id`, `epic`, `title`, `status`, `branch`, `persona`, `model_tier`, `dependencies`, `spec_sections`
  - [ ] Validate required fields; error on missing required fields
  - [ ] Handle optional fields with defaults (e.g., `model_tier` defaults based on persona)

- [ ] Task 2: Implement pipeline YAML generation (AC: #2)
  - [ ] Generate Lobster pipeline YAML with the following steps in order:
    1. `dev-execute`: container config ref, persona, branch, model tier, timeout (30m default)
    2. `proof-submit`: collect proof action (git-diff, test-output, screenshots)
    3. `qa-verify`: QA Verifier container config ref, persona=qa-verifier, branch, model=sonnet, env_access=dev, timeout (5m default)
    4. `gate-decision`: bmad-master-validate action with on_pass=create-pr, on_fail=retry-dev, on_timeout with YOLO/Supervised branches
    5. `create-pr`: gh-pr-create action with base=main, head=story branch
  - [ ] Use YAML serialization library (e.g., `js-yaml`) for output
  - [ ] Follow the exact Lobster pipeline format from architecture.md

- [ ] Task 3: Implement dependency parsing and sequencing (AC: #3)
  - [ ] Parse `dependencies` array from story frontmatter
  - [ ] Generate `depends_on` section in pipeline YAML referencing dependency story IDs
  - [ ] Generate `triggers` section: `story_ready: {story-id}`
  - [ ] Validate that dependency stories exist in `/docs/stories/`
  - [ ] Handle circular dependency detection (error if found)

- [ ] Task 4: Implement pipeline file management (AC: #1, #4)
  - [ ] Write generated pipeline to `.openclaw/pipelines/{story-id}.lobster`
  - [ ] Ensure output directory `.openclaw/pipelines/` exists
  - [ ] Make generation idempotent: running translator twice on same input produces identical output [NFR32]
  - [ ] No side effects: translator reads story files, writes pipeline files, nothing else

- [ ] Task 5: Implement model tier assignment logic (AC: #2)
  - [ ] Assign model tiers based on persona:
    - Opus: architect, analyst (comprehension-heavy)
    - Sonnet: dev, qa, qa-verifier (execution-heavy)
    - Haiku: validation, status checks
  - [ ] Allow override via story frontmatter `model_tier` field
  - [ ] Allow override via Config tab model preferences (`.system/config.json`)

- [ ] Task 6: Implement batch translation (AC: #1)
  - [ ] Scan `/docs/stories/` for all story files
  - [ ] Translate each story file to a pipeline
  - [ ] Support single-story translation (by story ID) and full-batch translation
  - [ ] Report: stories translated, stories skipped (obsolete status), errors

- [ ] Task 7: Write unit tests for translator
  - [ ] Test frontmatter parsing with valid/invalid input
  - [ ] Test pipeline YAML generation matches expected format
  - [ ] Test dependency parsing and sequencing
  - [ ] Test idempotency: same input -> same output
  - [ ] Test model tier assignment logic
  - [ ] Test circular dependency detection
  - [ ] Verify no LLM calls in any code path

## Dev Notes

- This is part of the Integration Layer (C8), specifically the BMAD-to-Lobster Translator (~300-500 LOC).
- Deterministic Node.js code only — zero LLM calls. This is a hard constraint [CR5].
- Integration components must be stateless and idempotent [NFR32].
- The generated pipeline YAML format follows the Lobster Pipeline Interface defined in architecture.md.
- Uses standard Lobster format without modifications [NFR30].
- Model tier preferences can be overridden via Config tab [FR102].
- The translator reads from `/docs/stories/` and writes to `.openclaw/pipelines/`.
- Story frontmatter schema is defined in architecture.md under Key Data Structures.

### Project Structure Notes

- `src/integration/translator.js` — main translator module
- `.openclaw/pipelines/{story-id}.lobster` — generated pipeline files
- Module should export: `translateStory(storyPath)`, `translateAll()`, `validateStory(frontmatter)`
- Uses `js-yaml` for YAML serialization, `gray-matter` or equivalent for frontmatter parsing

### References

- [Source: architecture.md#C8 — Integration Layer, BMAD-to-Lobster Translator]
- [Source: architecture.md#Lobster Pipeline Interface — pipeline YAML structure]
- [Source: architecture.md#Story Frontmatter schema]
- [Source: prd.md#FR49 — convert BMAD story to Lobster pipeline YAML]
- [Source: prd.md#FR50 — parse dependencies and sequence steps]
- [Source: prd.md#NFR30 — standard Lobster format]
- [Source: prd.md#NFR32 — stateless and idempotent]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
