import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { generateBranchName, ensureGitignoreEntries } from '../src/lib/git-manager.js';
import { updateConfidence, markUntested } from '../src/lib/blackboard.js';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { runAssertionCycle, detectDrift, getAssertionSummary } from '../src/lib/assertion-loop.js';

describe('git-manager', () => {
  let tempDir;
  beforeEach(() => { tempDir = mkdtempSync(join(tmpdir(), 'autokda-git-')); });
  afterEach(() => rmSync(tempDir, { recursive: true, force: true }));

  it('generates correct branch names', () => {
    assert.equal(generateBranchName('1.1'), 'story/1-1');
    assert.equal(generateBranchName('3.2'), 'story/3-2');
    assert.equal(generateBranchName('12.5'), 'story/12-5');
  });

  it('adds gitignore entries without duplicates', () => {
    writeFileSync(join(tempDir, '.gitignore'), 'node_modules/\n');

    const added = ensureGitignoreEntries(tempDir, ['node_modules/', '.system/', 'dist/']);
    assert.deepEqual(added, ['.system/', 'dist/']);

    const content = readFileSync(join(tempDir, '.gitignore'), 'utf-8');
    assert.ok(content.includes('.system/'));
    assert.ok(content.includes('dist/'));
    // node_modules should appear only once
    assert.equal(content.split('node_modules/').length - 1, 1);
  });
});

describe('assertion-loop', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-assert-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });

    writeFileSync(join(tempDir, 'specs', 'features.md'), '# Features\n\n## Auth\n\nLogin works.\n\n## Search\n\nSearch available.\n');
    indexSpecs(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('runs assertion cycle with mock test executor', () => {
    updateConfidence(tempDir, 'specs/features.md', '§Auth', { confidence: 80 });
    updateConfidence(tempDir, 'specs/features.md', '§Search', { confidence: 70 });

    const result = runAssertionCycle(tempDir, {
      environment: 'dev',
      testExecutor: ({ section }) => ({
        passed: true,
        confidence: 90,
        reason: 'All checks passed',
        evidenceRef: 'evidence/assert-1.json',
      }),
    });

    assert.equal(result.environment, 'dev');
    assert.equal(result.tested, 2);
    assert.equal(result.passed, 2);
  });

  it('raises concern on drift detection', () => {
    updateConfidence(tempDir, 'specs/features.md', '§Auth', { confidence: 80 });

    runAssertionCycle(tempDir, {
      environment: 'prod',
      testExecutor: () => ({
        passed: false,
        confidence: 25,
        reason: 'Login page returns 500 error',
        evidence: ['screenshot-500.png'],
      }),
    });

    // Check that a concern was created
    const concernsPath = join(tempDir, '.system', 'blackboard', 'concerns.json');
    assert.ok(existsSync(concernsPath));
    const concerns = JSON.parse(readFileSync(concernsPath, 'utf-8'));
    assert.ok(concerns.concerns.length > 0);
    assert.ok(concerns.concerns[0].title.includes('Drift'));
  });

  it('detects sections with low confidence (drift)', () => {
    updateConfidence(tempDir, 'specs/features.md', '§Auth', { confidence: 90 });
    updateConfidence(tempDir, 'specs/features.md', '§Search', { confidence: 40 });

    const drifting = detectDrift(tempDir);
    assert.equal(drifting.length, 1);
    assert.equal(drifting[0].section, '§Search');
  });

  it('provides assertion summary', () => {
    updateConfidence(tempDir, 'specs/features.md', '§Auth', { confidence: 90 });
    updateConfidence(tempDir, 'specs/features.md', '§Search', { confidence: 45 });
    markUntested(tempDir, 'specs/features.md', '§Notifications');

    const summary = getAssertionSummary(tempDir);
    assert.equal(summary.total_sections, 3);
    assert.equal(summary.tested, 2);
    assert.equal(summary.untested, 1);
    assert.equal(summary.high_confidence, 1);
    assert.equal(summary.low_confidence, 1);
  });

  it('handles no test executor gracefully', () => {
    updateConfidence(tempDir, 'specs/features.md', '§Auth', { confidence: 80 });

    const result = runAssertionCycle(tempDir, {
      environment: 'dev',
      testExecutor: null,
    });

    assert.equal(result.tested, 0);
    assert.ok(result.results[0].reason.includes('No test executor'));
  });
});
