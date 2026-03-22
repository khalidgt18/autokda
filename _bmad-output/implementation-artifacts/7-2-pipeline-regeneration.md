# Story 7.2: Pipeline Regeneration on Story Changes

Status: ready-for-dev

## Story

As the system,
I want pipelines to regenerate automatically when stories are created, modified, or obsoleted,
so that pipeline definitions always reflect the current story state.

## Acceptance Criteria

**Given** a story file is created, modified, or obsoleted in /docs/stories/
**When** the change is detected
**Then** the translator regenerates the affected pipeline YAML [FR51]
**And** if a story is obsoleted, its pipeline is removed or marked inactive
**And** if dependencies changed, the pipeline triggers and sequencing are updated

## Tasks / Subtasks

- [ ] Task 1: Implement story file change detection (AC: #1)
  - [ ] Watch `/docs/stories/` for file system changes (create, modify, delete)
  - [ ] Use Node.js `fs.watch` or `chokidar` for file system monitoring
  - [ ] On change detected, read the story file and extract frontmatter
  - [ ] Compare against last-known state to determine what changed (status, dependencies, persona, etc.)
  - [ ] Debounce rapid changes (e.g., 500ms) to avoid unnecessary regeneration

- [ ] Task 2: Implement automatic pipeline regeneration (AC: #1)
  - [ ] On story create: invoke translator to generate new pipeline YAML
  - [ ] On story modify: re-invoke translator to regenerate pipeline YAML (idempotent)
  - [ ] Log regeneration events: `{ story_id, event: "created"|"modified"|"obsoleted", pipeline_path, timestamp }`
  - [ ] Emit WebSocket event for dashboard: `{ type: "pipeline.step", data: { pipeline_id, step: "regenerated", status: "complete" } }`

- [ ] Task 3: Implement pipeline removal on story obsolescence (AC: #2)
  - [ ] Detect when story frontmatter status changes to "obsolete"
  - [ ] Remove the corresponding `.openclaw/pipelines/{story-id}.lobster` file
  - [ ] Or alternatively: mark pipeline as inactive by adding `active: false` to YAML header
  - [ ] Update any dependent pipelines that referenced the obsoleted story
  - [ ] Log removal event

- [ ] Task 4: Implement dependency change propagation (AC: #3)
  - [ ] When a story's `dependencies` field changes, regenerate its pipeline with updated `depends_on`
  - [ ] When a story is obsoleted, find all stories that depend on it
  - [ ] For stories depending on an obsoleted story: flag as blocked, notify BMad Master
  - [ ] Regenerate affected dependent pipelines with updated triggers

- [ ] Task 5: Implement batch regeneration command (AC: #1)
  - [ ] Provide a function to regenerate all pipelines from scratch (useful after system resume)
  - [ ] Compare all story files against all pipeline files
  - [ ] Detect orphaned pipelines (pipeline exists but story doesn't) and clean up
  - [ ] Detect missing pipelines (story exists but pipeline doesn't) and generate

- [ ] Task 6: Write tests for pipeline regeneration
  - [ ] Test pipeline generation on new story creation
  - [ ] Test pipeline update on story modification
  - [ ] Test pipeline removal on story obsolescence
  - [ ] Test dependency change propagation
  - [ ] Test batch regeneration consistency
  - [ ] Test debounce behavior under rapid changes

## Dev Notes

- Pipeline regeneration is triggered by BMad Master (C2) when it creates/modifies/obsoletes stories in `/docs/stories/`.
- The translator module (Story 7.1) must be importable and callable from the regeneration watcher.
- Regeneration must be idempotent [NFR32] — calling it multiple times produces the same result.
- The file watcher should be part of the Integration Layer (C8), not the BMad Master agent itself.
- Story status lifecycle: drafted -> in-dev -> verifying -> in-review -> validated -> done -> obsolete.
- When BMad Master generates delta stories (FR15), new stories trigger pipeline generation and obsoleted stories trigger pipeline removal.
- Batch regeneration is needed for system resume (Story 15.6) to ensure all pipelines are current.

### Project Structure Notes

- `src/integration/pipeline-watcher.js` — file watcher and regeneration trigger
- Reuses `src/integration/translator.js` from Story 7.1
- `.openclaw/pipelines/` — pipeline files managed by this module

### References

- [Source: architecture.md#C8 — Integration Layer, BMAD-to-Lobster Translator]
- [Source: architecture.md#C2 — BMad Master generates delta stories]
- [Source: prd.md#FR51 — regenerate pipelines on story changes]
- [Source: prd.md#FR15 — delta stories and obsolete existing stories]
- [Source: prd.md#NFR32 — stateless and idempotent]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
