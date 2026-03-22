# Story 1.4: Source of Truth — Basic Spec Indexing

Status: ready-for-dev

## Story

As a developer,
I want the Source of Truth agent to index all /specs/ files with SHA-256 hashes on startup,
so that the system has a baseline of all specifications and can detect changes.

## Acceptance Criteria

**Given** /specs/ contains one or more Markdown files
**When** the Source of Truth agent starts (or restarts after crash)
**Then** it scans all files in /specs/ recursively
**And** computes SHA-256 hash for each file
**And** builds a heading-based index (file path, heading hierarchy, content ranges)
**And** writes the index to `.system/spec-index.json` [FR5]
**And** the index contains: file paths, SHA-256 hashes, heading paths, and timestamps
**And** indexing completes in under 10 seconds for up to 50 files [NFR1]
**And** if the agent crashes and restarts, it rebuilds the index from filesystem without data loss [NFR18]

## Tasks / Subtasks

- [ ] Task 1: Create spec indexer module (AC: #1, #2, #3, #4, #5)
  - [ ] 1.1 Create `src/lib/spec-indexer.js` module
  - [ ] 1.2 Recursively scan `/specs/` for all `.md` files
  - [ ] 1.3 Compute SHA-256 hash for each file using Node.js `crypto` module
  - [ ] 1.4 Parse Markdown headings (H1-H6) to build heading hierarchy per file
  - [ ] 1.5 Record content byte ranges for each section (start/end offsets)
  - [ ] 1.6 Build index entry per file: `{ file_path, sha256, headings: [{ level, text, path, start_offset, end_offset }], indexed_at }`

- [ ] Task 2: Write spec-index.json (AC: #4, #5)
  - [ ] 2.1 Define `spec-index.json` schema:
    ```json
    {
      "files": [
        {
          "path": "specs/product-vision.md",
          "sha256": "abc123...",
          "size_bytes": 4200,
          "headings": [
            { "level": 1, "text": "Product Vision", "heading_path": ["Product Vision"], "start_line": 1, "end_line": 42 },
            { "level": 2, "text": "Core Features", "heading_path": ["Product Vision", "Core Features"], "start_line": 5, "end_line": 28 }
          ],
          "indexed_at": "2026-03-21T10:00:00Z"
        }
      ],
      "total_files": 3,
      "indexed_at": "2026-03-21T10:00:00Z"
    }
    ```
  - [ ] 2.2 Write atomically (temp file + rename) to prevent corruption
  - [ ] 2.3 Include total file count and global timestamp

- [ ] Task 3: Performance optimization (AC: #6)
  - [ ] 3.1 Benchmark with 50 files of ~5KB each
  - [ ] 3.2 Use streaming file reads for large files
  - [ ] 3.3 Ensure total indexing completes under 10 seconds for 50 files

- [ ] Task 4: Crash recovery (AC: #7)
  - [ ] 4.1 On startup, always rebuild index from filesystem (no reliance on prior state)
  - [ ] 4.2 If `.system/spec-index.json` exists, overwrite with fresh scan
  - [ ] 4.3 Log index rebuild event for audit trail

- [ ] Task 5: Write tests
  - [ ] 5.1 Test indexing with 1 file — verify hash, headings, timestamps
  - [ ] 5.2 Test indexing with nested directories in /specs/
  - [ ] 5.3 Test heading hierarchy parsing (H1 > H2 > H3 nesting)
  - [ ] 5.4 Test re-indexing on restart produces identical results
  - [ ] 5.5 Performance test: 50 files under 10 seconds

## Dev Notes

- The Source of Truth agent (C1) is a permanent OpenClaw instance running on Opus tier. This module provides its core indexing capability.
- The spec index is the foundation for all Source of Truth operations: change detection (Story 2.2), query answering (Story 2.1), and proactive analysis (Story 2.4).
- SHA-256 hashes are compared on each heartbeat cycle (default 60s) to detect changes. Store the full hash, not truncated.
- Heading path is an array representing the nesting: `["Business Model", "Checkout", "Tax Display"]` for a section under those parents.
- Content ranges (line numbers) enable the citation system — agents cite specific sections by file + heading path + line range.
- The indexer is a deterministic Node.js module (no LLM calls). It's called by the Source of Truth agent's event loop.
- File system is the primary data store (AR1). No database.

### Project Structure Notes

- Create: `src/lib/spec-indexer.js` — core indexing logic
- Write: `.system/spec-index.json` — the index output
- Read: `specs/**/*.md` — input files to index

### References

- [Source: architecture.md#C1 — Source of Truth watches /specs/ via heartbeat, indexes with SHA-256]
- [Source: architecture.md#DataModel — spec-index.json: SHA-256 hashes, heading index]
- [Source: architecture.md#StartupSequence — step 4: Source of Truth indexes /specs/]
- [Source: prd.md#FR5 — index all /specs/ files with SHA-256 hashes]
- [Source: prd.md#FR6 — detect file additions, modifications, deletions via heartbeat]

## Dev Agent Record

### Agent Model Used
### Debug Log References
### Completion Notes List
### File List
