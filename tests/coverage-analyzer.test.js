import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { analyzeCoverage } from '../src/agents/source-of-truth/coverage-analyzer.js';

describe('coverage-analyzer', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-coverage-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });
    mkdirSync(join(tempDir, 'docs', 'stories'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('reports 100% when all sections covered by stories', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n\n## Core Features\n\nBuild great stuff.\n');
    indexSpecs(tempDir);

    writeFileSync(join(tempDir, 'docs', 'stories', '1.1.md'), [
      '---',
      'spec_sections: ["specs/vision.md §Core Features"]',
      '---',
      '# Story 1.1',
    ].join('\n'));

    const result = analyzeCoverage(tempDir);
    assert.equal(result.coverage_percentage, 100);
    assert.equal(result.uncovered_sections.length, 0);
  });

  it('detects uncovered spec sections', () => {
    writeFileSync(join(tempDir, 'specs', 'compliance.md'), [
      '# Compliance',
      '',
      '## Data Retention',
      '',
      'All user data must be retained for 7 years.',
      '',
      '## GDPR',
      '',
      'GDPR compliance is mandatory.',
      '',
    ].join('\n'));
    indexSpecs(tempDir);

    // Only one section covered
    writeFileSync(join(tempDir, 'docs', 'stories', '2.1.md'), [
      '---',
      'spec_sections: ["specs/compliance.md §GDPR"]',
      '---',
      '# Story 2.1',
    ].join('\n'));

    const result = analyzeCoverage(tempDir);
    assert.ok(result.coverage_percentage < 100);
    assert.ok(result.uncovered_sections.length > 0);
    assert.ok(result.uncovered_sections.some(s => s.section.includes('Data Retention')));
  });

  it('calculates coverage percentage correctly', () => {
    writeFileSync(join(tempDir, 'specs', 'features.md'), [
      '# Features',
      '',
      '## Auth',
      '',
      'Login system.',
      '',
      '## Search',
      '',
      'Search system.',
      '',
      '## Notifications',
      '',
      'Notification system.',
      '',
    ].join('\n'));
    indexSpecs(tempDir);

    // Cover 2 of 3 sections
    writeFileSync(join(tempDir, 'docs', 'stories', '1.1.md'), [
      '---',
      'spec_sections: ["specs/features.md §Auth", "specs/features.md §Search"]',
      '---',
      '# Story 1.1',
    ].join('\n'));

    const result = analyzeCoverage(tempDir);
    assert.equal(result.total_sections, 3);
    assert.equal(result.covered_sections, 2);
    assert.ok(result.coverage_percentage > 60 && result.coverage_percentage < 70);
  });

  it('includes content preview in uncovered sections', () => {
    writeFileSync(join(tempDir, 'specs', 'test.md'), [
      '# Test',
      '',
      '## Uncovered Feature',
      '',
      'This feature needs implementation urgently.',
      '',
    ].join('\n'));
    indexSpecs(tempDir);

    const result = analyzeCoverage(tempDir);
    assert.ok(result.uncovered_sections.length > 0);
    assert.ok(result.uncovered_sections[0].content_preview.length > 0);
  });

  it('handles empty stories directory', () => {
    writeFileSync(join(tempDir, 'specs', 'test.md'), '# Test\n\n## Feature\n\nContent.\n');
    indexSpecs(tempDir);

    const result = analyzeCoverage(tempDir);
    assert.equal(result.covered_sections, 0);
    assert.ok(result.uncovered_sections.length > 0);
  });
});
