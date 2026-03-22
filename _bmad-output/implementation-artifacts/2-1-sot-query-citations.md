# Story 2.1: Source of Truth — Query Answering with Citations

Status: ready-for-dev

## Story

As an agent (any agent in the system),
I want to query the Source of Truth agent and receive exact file/section/paragraph citations,
so that all decisions are grounded in the actual specification content.

## Acceptance Criteria

**Given** the Source of Truth agent is running with an indexed /specs/ folder
**When** any agent sends a query via `agentToAgent` protocol
**Then** the Source of Truth agent searches its index for relevant content [FR8]
**And** returns the answer with: file path, section heading, paragraph text, and line numbers
**And** citations are specific (not entire files — specific sections and paragraphs)
**And** Source of Truth is the sole writer to /specs/ [FR11c]
**And** responses use OpenClaw's native `agentToAgent` protocol [NFR33]

## Tasks / Subtasks

- [ ] Task 1: Implement query handler in Source of Truth agent (AC: #1, #5)
  - [ ] 1.1 Create `src/agents/source-of-truth/query-handler.js` module
  - [ ] 1.2 Register handler for incoming `agentToAgent` queries
  - [ ] 1.3 Parse query to extract topic, scope, and context from requesting agent

- [ ] Task 2: Implement citation search engine (AC: #2, #3)
  - [ ] 2.1 Load `spec-index.json` heading index
  - [ ] 2.2 Search headings and content for query-relevant sections
  - [ ] 2.3 Extract specific paragraphs (not full files) matching the query
  - [ ] 2.4 Build citation objects: `{ file_path, section_heading, heading_path, paragraph_text, start_line, end_line }`
  - [ ] 2.5 Rank citations by relevance

- [ ] Task 3: Format and return citation response (AC: #2, #3)
  - [ ] 3.1 Define citation response schema:
    ```json
    {
      "query": "original query text",
      "citations": [
        {
          "file": "specs/business-model.md",
          "section": "§4.3 Tax Display",
          "heading_path": ["Business Model", "Checkout", "Tax Display"],
          "text": "Order confirmation must display itemized tax breakdown...",
          "start_line": 142,
          "end_line": 148
        }
      ],
      "answer_summary": "Based on specs, the requirement is...",
      "confidence": 95
    }
    ```
  - [ ] 3.2 Send response via `agentToAgent` protocol back to requesting agent

- [ ] Task 4: Enforce write exclusivity (AC: #4)
  - [ ] 4.1 Implement write guard: only Source of Truth agent can write to /specs/
  - [ ] 4.2 Reject any write attempts from other agents
  - [ ] 4.3 Log attempted write violations

- [ ] Task 5: Write tests
  - [ ] 5.1 Test query with matching content — verify citations returned
  - [ ] 5.2 Test query with no matching content — verify empty citations with explanation
  - [ ] 5.3 Test citation specificity — verify paragraph-level, not file-level
  - [ ] 5.4 Test response format matches schema

## Dev Notes

- Source of Truth is a permanent OpenClaw instance on Opus model tier (architecture.md#C1). The query handler runs within the agent's OpenClaw context.
- All inter-agent communication uses OpenClaw native `agentToAgent` — no custom protocols (NFR33).
- The citation system is foundational — BMad Master uses it for verification gate (Story 6.1), QA Guardian uses it for test assertions (Story 5.2), and QA Verifier uses citations as its test checklist.
- The heading-based index from Story 1.4 (`spec-index.json`) provides the search foundation. This story adds semantic search on top.
- Source of Truth owns /specs/ exclusively for writes (FR11c). Other agents query it; they never write to /specs/ directly.
- Data boundary enforcement is via OpenClaw container workspace mount config (architecture.md#SecurityArchitecture).

### Project Structure Notes

- Create: `src/agents/source-of-truth/query-handler.js`
- Create: `src/agents/source-of-truth/citation-search.js`
- Read: `.system/spec-index.json` — heading index from Story 1.4
- Read: `specs/**/*.md` — source content for citation extraction

### References

- [Source: architecture.md#C1 — Source of Truth: answer queries with file/section/paragraph citations]
- [Source: architecture.md#APIDesign — agentToAgent protocol for inter-agent communication]
- [Source: architecture.md#SecurityArchitecture — data boundary enforcement table]
- [Source: prd.md#FR8 — answer queries with file/section/paragraph citations]
- [Source: prd.md#FR11c — Source of Truth agent owns /specs/ exclusively]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
