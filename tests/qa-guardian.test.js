import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { updateConfidence, markUntested } from '../src/lib/blackboard.js';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { getTestPriorities, detectRegressions, getCoverageGaps, getTestKnowledge, runValidationCycle } from '../src/agents/qa-guardian/index.js';

describe('qa-guardian', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-qag-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('prioritizes lowest confidence first, then untested', () => {
    updateConfidence(tempDir, 'specs/a.md', '§High', { confidence: 95 });
    updateConfidence(tempDir, 'specs/b.md', '§Low', { confidence: 30 });
    markUntested(tempDir, 'specs/c.md', '§Untested');

    const priorities = getTestPriorities(tempDir);
    assert.ok(priorities.length >= 2);
    // Low confidence should come first
    assert.equal(priorities[0].section, '§Low');
    // Untested should come after low confidence
    const untestedIdx = priorities.findIndex(p => p.priority_reason === 'untested');
    assert.ok(untestedIdx > 0);
  });

  it('detects regressions (confidence dropped with multiple evidence)', () => {
    updateConfidence(tempDir, 'specs/feature.md', '§Login', {
      confidence: 90, evidenceRef: 'evidence/run-1.json',
    });
    // Simulate regression
    updateConfidence(tempDir, 'specs/feature.md', '§Login', {
      confidence: 30, evidenceRef: 'evidence/run-2.json',
    });

    const regressions = detectRegressions(tempDir);
    assert.equal(regressions.length, 1);
    assert.equal(regressions[0].section, '§Login');
    assert.equal(regressions[0].confidence, 30);
  });

  it('finds coverage gaps — spec sections with no validation', () => {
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
    ].join('\n'));
    indexSpecs(tempDir);

    // Only validate Auth, not Search
    updateConfidence(tempDir, 'specs/features.md', '§Features > Auth', { confidence: 80 });

    const gaps = getCoverageGaps(tempDir);
    assert.ok(gaps.length > 0);
    assert.ok(gaps.some(g => g.section.includes('Search')));
  });

  it('provides living test knowledge summary', () => {
    updateConfidence(tempDir, 'specs/a.md', '§Solid', { confidence: 95 });
    updateConfidence(tempDir, 'specs/b.md', '§Solid2', { confidence: 92 });
    updateConfidence(tempDir, 'specs/c.md', '§Flaky', { confidence: 55, evidenceRef: 'r1' });
    updateConfidence(tempDir, 'specs/c.md', '§Flaky', { confidence: 50, evidenceRef: 'r2' });
    updateConfidence(tempDir, 'specs/d.md', '§Failing', { confidence: 20 });
    markUntested(tempDir, 'specs/e.md', '§Untested');

    const knowledge = getTestKnowledge(tempDir);
    assert.equal(knowledge.solid, 2);
    assert.ok(knowledge.flaky >= 1, `Expected at least 1 flaky, got ${knowledge.flaky}`);
    assert.ok(knowledge.failing >= 1, `Expected at least 1 failing, got ${knowledge.failing}`);
    assert.equal(knowledge.untested, 1);
    assert.ok(knowledge.total >= 5);
  });

  it('runs validation cycle without test runner gracefully', () => {
    updateConfidence(tempDir, 'specs/a.md', '§Test', { confidence: 50 });

    const results = runValidationCycle(tempDir, { testRunner: null });
    assert.ok(results.length > 0);
    assert.equal(results[0].tested, false);
  });

  it('runs validation cycle with mock test runner', () => {
    updateConfidence(tempDir, 'specs/a.md', '§Test', { confidence: 50 });

    writeFileSync(join(tempDir, 'specs', 'a.md'), '# A\n\n## Test\n\nTest content.\n');
    indexSpecs(tempDir);

    const mockRunner = (section) => ({
      confidence: 85,
      reason: 'All checks passed',
      evidenceRef: 'evidence/mock-1.json',
    });

    const results = runValidationCycle(tempDir, { testRunner: mockRunner });
    assert.ok(results.length > 0);
    assert.equal(results[0].tested, true);
    assert.equal(results[0].confidence, 85);
  });
});
