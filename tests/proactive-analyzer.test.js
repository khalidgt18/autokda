import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { analyzeSpecs } from '../src/agents/source-of-truth/proactive-analyzer.js';

describe('proactive-analyzer', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-proactive-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('detects vague/ambiguous language', () => {
    writeFileSync(join(tempDir, 'specs', 'requirements.md'), [
      '# Requirements',
      '',
      '## Performance',
      '',
      'The system should be reasonably fast and respond in adequate time.',
      'Users may experience some delay as appropriate.',
      '',
    ].join('\n'));

    indexSpecs(tempDir);
    const findings = analyzeSpecs(tempDir);

    const ambiguities = findings.filter(f => f.type === 'ambiguity');
    assert.ok(ambiguities.length > 0, 'Should detect ambiguous terms');
    assert.ok(ambiguities.some(f => f.title.includes('should')), 'Should flag "should"');
  });

  it('detects cross-file inconsistencies', () => {
    writeFileSync(join(tempDir, 'specs', 'business.md'), [
      '# Business Model',
      '',
      '## Pricing',
      '',
      'We use a freemium model with 30-day trial.',
      '',
    ].join('\n'));

    writeFileSync(join(tempDir, 'specs', 'marketing.md'), [
      '# Marketing Strategy',
      '',
      '## Pricing',
      '',
      'We use a premium-only model with no free tier.',
      '',
    ].join('\n'));

    indexSpecs(tempDir);
    const findings = analyzeSpecs(tempDir);

    const inconsistencies = findings.filter(f => f.type === 'inconsistency');
    assert.ok(inconsistencies.length > 0, 'Should detect pricing inconsistency');
  });

  it('detects gap — reference to undefined section', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), [
      '# Vision',
      '',
      '## Overview',
      '',
      'For details, see section "Advanced Security Protocols" for compliance.',
      '',
    ].join('\n'));

    indexSpecs(tempDir);
    const findings = analyzeSpecs(tempDir);

    const gaps = findings.filter(f => f.type === 'gap');
    assert.ok(gaps.length > 0, 'Should detect undefined section reference');
  });

  it('findings include proper citations', () => {
    writeFileSync(join(tempDir, 'specs', 'test.md'), [
      '# Test Spec',
      '',
      '## Section One',
      '',
      'The system should possibly handle various edge cases etc.',
      '',
    ].join('\n'));

    indexSpecs(tempDir);
    const findings = analyzeSpecs(tempDir);

    for (const finding of findings) {
      assert.ok(finding.id);
      assert.ok(finding.type);
      assert.ok(finding.severity);
      assert.ok(Array.isArray(finding.citations));
      assert.ok(finding.citations.length > 0);
      assert.ok(finding.citations[0].file);
    }
  });

  it('does not duplicate findings on re-run', () => {
    writeFileSync(join(tempDir, 'specs', 'test.md'), '# Test\n\n## Scope\n\nShould be fast.\n');
    indexSpecs(tempDir);

    const first = analyzeSpecs(tempDir);
    const second = analyzeSpecs(tempDir);

    assert.ok(first.length > 0, 'First run should find issues');
    assert.equal(second.length, 0, 'Second run should not re-report same issues');
  });
});
