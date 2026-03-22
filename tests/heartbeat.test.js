import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { detectChanges } from '../src/agents/source-of-truth/heartbeat.js';
import { analyzeImpact } from '../src/agents/source-of-truth/impact-analyzer.js';

describe('heartbeat change detection', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-heartbeat-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });
    mkdirSync(join(tempDir, 'docs', 'stories'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('detects file addition', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n');
    indexSpecs(tempDir); // baseline

    writeFileSync(join(tempDir, 'specs', 'compliance.md'), '# Compliance\n');
    const { changes, hasChanges } = detectChanges(tempDir);

    assert.equal(hasChanges, true);
    const addition = changes.find(c => c.type === 'added');
    assert.ok(addition);
    assert.ok(addition.file.includes('compliance.md'));
  });

  it('detects file modification', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\nOriginal content.\n');
    indexSpecs(tempDir);

    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\nModified content!\n');
    const { changes, hasChanges } = detectChanges(tempDir);

    assert.equal(hasChanges, true);
    const modification = changes.find(c => c.type === 'modified');
    assert.ok(modification);
    assert.ok(modification.file.includes('vision.md'));
  });

  it('detects file deletion', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n');
    writeFileSync(join(tempDir, 'specs', 'temp.md'), '# Temp\n');
    indexSpecs(tempDir);

    rmSync(join(tempDir, 'specs', 'temp.md'));
    const { changes, hasChanges } = detectChanges(tempDir);

    assert.equal(hasChanges, true);
    const deletion = changes.find(c => c.type === 'deleted');
    assert.ok(deletion);
    assert.ok(deletion.file.includes('temp.md'));
  });

  it('reports no changes when nothing changed', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n');
    indexSpecs(tempDir);

    const { changes, hasChanges } = detectChanges(tempDir);
    assert.equal(hasChanges, false);
    assert.equal(changes.length, 0);
  });

  it('updates spec-index.json after detection', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n');
    indexSpecs(tempDir);

    writeFileSync(join(tempDir, 'specs', 'new.md'), '# New\n');
    detectChanges(tempDir);

    const index = JSON.parse(readFileSync(join(tempDir, '.system', 'spec-index.json'), 'utf-8'));
    assert.equal(index.total_files, 2);
  });
});

describe('impact-analyzer', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-impact-'));
    mkdirSync(join(tempDir, '.system'), { recursive: true });
    mkdirSync(join(tempDir, 'docs', 'stories'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('generates impact report with required fields', () => {
    const changes = [
      { file: 'specs/business-model.md', type: 'modified', sections_changed: ['§Checkout > Tax Display'] },
    ];

    const report = analyzeImpact(tempDir, changes);

    assert.ok(report.id);
    assert.ok(report.timestamp);
    assert.ok(Array.isArray(report.changes));
    assert.ok(Array.isArray(report.affected_stories));
    assert.ok(Array.isArray(report.affected_architecture_sections));
    assert.ok(Array.isArray(report.recommended_actions));
  });

  it('finds affected stories referencing changed spec', () => {
    writeFileSync(
      join(tempDir, 'docs', 'stories', '3.2.story.md'),
      '# Story 3.2\nThis implements specs/business-model.md checkout flow.\n'
    );

    const changes = [
      { file: 'specs/business-model.md', type: 'modified', sections_changed: ['§Checkout'] },
    ];

    const report = analyzeImpact(tempDir, changes);
    assert.ok(report.affected_stories.includes('3.2'));
  });

  it('logs report to change-log.json', () => {
    const changes = [{ file: 'specs/test.md', type: 'added', sections_changed: [] }];
    analyzeImpact(tempDir, changes);

    const logPath = join(tempDir, '.system', 'change-log.json');
    assert.ok(existsSync(logPath));

    const log = JSON.parse(readFileSync(logPath, 'utf-8'));
    assert.equal(log.length, 1);
    assert.ok(log[0].id.startsWith('impact-'));
  });

  it('maps spec sections to architecture areas', () => {
    const changes = [
      { file: 'specs/compliance.md', type: 'modified', sections_changed: ['§GDPR Data Residency'] },
    ];

    const report = analyzeImpact(tempDir, changes);
    assert.ok(report.affected_architecture_sections.includes('Compliance Architecture'));
  });
});
