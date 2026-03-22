import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { searchCitations } from '../src/agents/source-of-truth/citation-search.js';
import { handleQuery } from '../src/agents/source-of-truth/query-handler.js';

describe('citation-search', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-citations-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });

    // Create test spec files
    writeFileSync(join(tempDir, 'specs', 'business-model.md'), [
      '# Business Model',
      '',
      '## Revenue Streams',
      '',
      'The primary revenue comes from subscriptions.',
      'Enterprise plans include premium support.',
      '',
      '## Checkout Flow',
      '',
      '### Tax Display',
      '',
      'Order confirmation must display itemized tax breakdown by jurisdiction.',
      'Each line item shows the applicable tax rate and amount.',
      '',
      '### Payment Methods',
      '',
      'We accept credit cards, PayPal, and bank transfers.',
      '',
    ].join('\n'));

    writeFileSync(join(tempDir, 'specs', 'compliance.md'), [
      '# Compliance Requirements',
      '',
      '## Data Residency',
      '',
      'All EU user data must be stored in EU data centers.',
      'GDPR Article 44 governs international data transfers.',
      '',
      '## Retention Policy',
      '',
      'User data retained for 7 years after account closure.',
      '',
    ].join('\n'));

    indexSpecs(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('finds citations for matching query', () => {
    const result = searchCitations(tempDir, 'tax breakdown jurisdiction');
    assert.equal(result.found, true);
    assert.ok(result.citations.length > 0);
    assert.ok(result.citations[0].file.includes('business-model.md'));
    assert.ok(result.citations[0].text.includes('tax breakdown'));
  });

  it('returns specific paragraphs, not entire files', () => {
    const result = searchCitations(tempDir, 'GDPR data residency');
    assert.equal(result.found, true);

    for (const citation of result.citations) {
      // Each citation should be paragraph-level, not the whole file
      assert.ok(citation.text.length < 500, `Citation too long: ${citation.text.length} chars`);
      assert.ok(citation.start_line > 0);
      assert.ok(citation.end_line >= citation.start_line);
    }
  });

  it('returns empty citations for unrelated query', () => {
    const result = searchCitations(tempDir, 'quantum computing blockchain');
    assert.equal(result.found, false);
    assert.equal(result.citations.length, 0);
  });

  it('includes heading path in citations', () => {
    const result = searchCitations(tempDir, 'tax display');
    assert.equal(result.found, true);
    const taxCitation = result.citations.find(c => c.section.includes('Tax Display'));
    assert.ok(taxCitation);
    assert.ok(taxCitation.heading_path.includes('Tax Display'));
  });
});

describe('query-handler', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-query-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });

    writeFileSync(join(tempDir, 'specs', 'vision.md'), [
      '# Product Vision',
      '',
      '## Core Problem',
      '',
      'Users struggle with manual data entry across multiple systems.',
      '',
    ].join('\n'));

    indexSpecs(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('returns proper response format with citations', () => {
    const response = handleQuery(tempDir, 'data entry problem');
    assert.ok(response.query);
    assert.ok(Array.isArray(response.citations));
    assert.ok(typeof response.answer_summary === 'string');
    assert.ok(typeof response.confidence === 'number');
    assert.ok(typeof response.found === 'boolean');
  });

  it('returns found=false when no match', () => {
    const response = handleQuery(tempDir, 'alien invasion protocol');
    assert.equal(response.found, false);
    assert.equal(response.confidence, 0);
    assert.ok(response.answer_summary.includes('silent'));
  });
});
