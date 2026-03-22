import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { checkContradiction, applyUserResponse } from '../src/agents/source-of-truth/contradiction-guard.js';

describe('contradiction-guard', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-contradict-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'solicitations'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('detects number contradiction', () => {
    writeFileSync(join(tempDir, 'specs', 'ui.md'), [
      '# UI Specification',
      '',
      '## Pagination',
      '',
      'Display 20 items per page in search results.',
      '',
    ].join('\n'));
    indexSpecs(tempDir);

    const result = checkContradiction(tempDir, {
      proposedContent: 'Display 50 items per page in search results.',
      targetFile: 'specs/performance.md',
      targetSection: 'Pagination',
    });

    assert.equal(result.hasContradiction, true);
    assert.ok(result.citations.length > 0);
  });

  it('no contradiction when content is unrelated', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n\n## Goals\n\nBuild great products.\n');
    indexSpecs(tempDir);

    const result = checkContradiction(tempDir, {
      proposedContent: 'Use PostgreSQL for the database.',
      targetFile: 'specs/technical.md',
      targetSection: 'Database',
    });

    assert.equal(result.hasContradiction, false);
  });

  it('applies update when no contradiction found', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n\n## Goals\n\nBuild stuff.\n');
    indexSpecs(tempDir);

    const result = applyUserResponse(tempDir, {
      proposedContent: 'Target response time under 3 seconds.',
      targetFile: 'specs/performance.md',
      targetSection: 'Response Time',
    });

    assert.equal(result.applied, true);
    assert.ok(existsSync(join(tempDir, 'specs', 'performance.md')));
  });

  it('blocks update and creates solicitation on contradiction', () => {
    writeFileSync(join(tempDir, 'specs', 'config.md'), [
      '# Configuration',
      '',
      '## Display Settings',
      '',
      'Show 20 items per page for all listings.',
      '',
    ].join('\n'));
    indexSpecs(tempDir);

    const result = applyUserResponse(tempDir, {
      proposedContent: 'Show 50 items per page for all listings.',
      targetFile: 'specs/ui-overrides.md',
      targetSection: 'Display',
      responseId: 'resp-123',
    });

    assert.equal(result.applied, false);
    assert.equal(result.reason, 'contradiction_detected');
    assert.ok(result.solicitation_id);

    // Verify the file was NOT created
    assert.ok(!existsSync(join(tempDir, 'specs', 'ui-overrides.md')));
  });

  it('contradiction solicitation includes both sides', () => {
    writeFileSync(join(tempDir, 'specs', 'pricing.md'), [
      '# Pricing',
      '',
      '## Model',
      '',
      'We offer a free tier with limited features.',
      '',
    ].join('\n'));
    indexSpecs(tempDir);

    const result = applyUserResponse(tempDir, {
      proposedContent: 'We do not offer any free tier. All plans are paid.',
      targetFile: 'specs/pricing-update.md',
      targetSection: 'Model',
    });

    assert.equal(result.applied, false);
    assert.ok(result.conflicts.length > 0);
    assert.ok(result.conflicts[0].existing_text.includes('free'));
  });
});
