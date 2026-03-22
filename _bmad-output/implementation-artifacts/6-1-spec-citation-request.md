# Story 6.1: Verification Gate — Spec Citation Request

Status: ready-for-dev

## Story

As the BMad Master,
I want to request spec citations from Source of Truth for any completed story,
so that the QA Verifier knows exactly what use cases to test against.

## Acceptance Criteria

**Given** an ephemeral container has submitted proof of completion
**When** BMad Master prepares verification
**Then** it sends a query to Source of Truth: "What are the exact use cases and requirements for Story X?" [FR36]
**And** receives specific file/section/paragraph citations covering every testable requirement
**And** these citations become the verification checklist for the QA Verifier

## Tasks / Subtasks

- [ ] Task 1: Implement citation request message format (AC: #1)
  - [ ] Define the `agentToAgent` message schema for citation requests: `{ type: "citation_request", story_id, spec_sections (from story frontmatter), request: "all testable use cases" }`
  - [ ] Define the citation response schema: `{ type: "citation_response", story_id, citations: [{ file, section, heading_path, paragraph, line_numbers, testable_requirement }] }`
  - [ ] Add message type constants to the inter-agent protocol module

- [ ] Task 2: Implement BMad Master citation request logic (AC: #1)
  - [ ] In the BMad Master event-driven loop, add a handler for when proof arrives in the proof inbox
  - [ ] Extract `spec_sections` from the story frontmatter to scope the query
  - [ ] Send citation request to Source of Truth via `agentToAgent` protocol
  - [ ] Wait for citation response (with configurable timeout, fallback to solicitation)

- [ ] Task 3: Implement Source of Truth citation query handler (AC: #2)
  - [ ] In the Source of Truth event-driven loop, add a handler for `citation_request` messages
  - [ ] Search the spec-index.json for all sections matching the requested story's `spec_sections`
  - [ ] For each section, extract testable requirements (imperative statements, "must", "shall", behavioral descriptions)
  - [ ] Return structured citations with file path, section heading, paragraph text, and line numbers

- [ ] Task 4: Build verification checklist from citations (AC: #3)
  - [ ] Transform citation response into a structured verification checklist
  - [ ] Each checklist item: `{ id, spec_citation, testable_requirement, status: "pending" }`
  - [ ] Store the checklist in `.system/evidence/{story-id}-checklist.json`
  - [ ] Checklist is passed to the QA Verifier container on spin-up

- [ ] Task 5: Write unit tests for citation request flow
  - [ ] Test citation request message serialization/deserialization
  - [ ] Test Source of Truth citation extraction from spec-index
  - [ ] Test verification checklist generation from citations
  - [ ] Test timeout behavior when Source of Truth is unresponsive

## Dev Notes

- The BMad Master (C2) requests citations via OpenClaw's native `agentToAgent` protocol [NFR33]. No custom communication layer.
- Source of Truth (C1) uses its spec-index.json (built in Story 1.4) to locate relevant sections. The index contains file paths, SHA-256 hashes, heading paths, and content ranges.
- Story frontmatter includes `spec_sections` field (e.g., `["specs/business-model.md §4.1", "specs/business-model.md §4.3"]`) which scopes the citation query.
- The verification checklist produced here feeds directly into Story 6.2 (QA Verifier container spin-up) and Story 6.3 (physical testing).
- This is part of the Verification Gate Protocol (C7 in architecture.md).
- All data stored as JSON files on disk — no external database (AR1).

### Project Structure Notes

- Citation request/response schemas defined alongside existing `agentToAgent` message types
- Verification checklists stored in `.system/evidence/{story-id}-checklist.json`
- Follows existing pattern of `.system/` directory for all system state files (AR2)

### References

- [Source: architecture.md#C7 — Verification Gate Protocol]
- [Source: architecture.md#C1 — Source of Truth Agent]
- [Source: architecture.md#C2 — BMad Master]
- [Source: architecture.md#API Design — agentToAgent]
- [Source: prd.md#FR36]
- [Source: prd.md#Container Lifecycle steps 6-7]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
