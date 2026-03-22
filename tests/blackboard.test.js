import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  readConfidenceMap, updateConfidence, markUntested, getLowestConfidence, getUntestedSections,
  readConcerns, createConcern, postPosition, transitionConcern, getConcernsByStatus,
  readResolvedArchive, archiveResolved,
} from '../src/lib/blackboard.js';

describe('confidence-map', () => {
  let tempDir;
  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-bb-'));
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
  });
  afterEach(() => rmSync(tempDir, { recursive: true, force: true }));

  it('starts empty', () => {
    const map = readConfidenceMap(tempDir);
    assert.equal(map.sections.length, 0);
    assert.equal(map.overall_confidence, 0);
  });

  it('updates confidence for a spec section', () => {
    updateConfidence(tempDir, 'specs/vision.md', '§Core Features', {
      confidence: 85, evidenceRef: 'evidence/run-1.json', linkedStories: ['1.1'],
    });

    const map = readConfidenceMap(tempDir);
    assert.equal(map.sections.length, 1);
    assert.equal(map.sections[0].confidence, 85);
    assert.equal(map.overall_confidence, 85);
  });

  it('marks sections as untested', () => {
    markUntested(tempDir, 'specs/compliance.md', '§Data Retention');
    const map = readConfidenceMap(tempDir);
    assert.equal(map.untested_count, 1);
    assert.equal(map.sections[0].status, 'untested');
  });

  it('returns lowest confidence sections', () => {
    updateConfidence(tempDir, 'specs/a.md', '§High', { confidence: 95 });
    updateConfidence(tempDir, 'specs/b.md', '§Low', { confidence: 30 });
    updateConfidence(tempDir, 'specs/c.md', '§Med', { confidence: 60 });

    const lowest = getLowestConfidence(tempDir, 2);
    assert.equal(lowest.length, 2);
    assert.equal(lowest[0].confidence, 30);
    assert.equal(lowest[1].confidence, 60);
  });

  it('calculates overall confidence correctly', () => {
    updateConfidence(tempDir, 'specs/a.md', '§A', { confidence: 80 });
    updateConfidence(tempDir, 'specs/b.md', '§B', { confidence: 60 });
    markUntested(tempDir, 'specs/c.md', '§C'); // untested doesn't count toward average

    const map = readConfidenceMap(tempDir);
    assert.equal(map.overall_confidence, 70); // (80+60)/2
    assert.equal(map.untested_count, 1);
  });
});

describe('concerns', () => {
  let tempDir;
  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-bb-'));
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
  });
  afterEach(() => rmSync(tempDir, { recursive: true, force: true }));

  it('creates a concern with agent position', () => {
    const concern = createConcern(tempDir, {
      priority: 'HIGH',
      title: 'Tax display missing',
      agent: 'qa-guardian',
      position: 'Multi-jurisdiction tax not showing',
      evidence: ['screenshot.png'],
    });

    assert.ok(concern.id.startsWith('C-'));
    assert.equal(concern.status, 'open');
    assert.equal(concern.positions.length, 1);
  });

  it('allows agents to post positions', () => {
    const concern = createConcern(tempDir, {
      priority: 'HIGH', title: 'Issue', agent: 'qa-guardian',
      position: 'Broken', evidence: [],
    });

    postPosition(tempDir, concern.id, {
      agent: 'source-of-truth',
      position: 'Spec says it should work',
      evidence: ['citation.json'],
    });

    const data = readConcerns(tempDir);
    const updated = data.concerns.find(c => c.id === concern.id);
    assert.equal(updated.positions.length, 2);
  });

  it('enforces concern lifecycle — only forward transitions', () => {
    const c = createConcern(tempDir, { priority: 'MED', title: 'Test', agent: 'qa-guardian', position: 'X' });

    // Valid: open -> investigating
    const r1 = transitionConcern(tempDir, c.id, 'investigating');
    assert.equal(r1.status, 'investigating');

    // Valid: investigating -> consensus
    const r2 = transitionConcern(tempDir, c.id, 'consensus');
    assert.equal(r2.status, 'consensus');

    // Invalid: consensus -> open (can't go back)
    const r3 = transitionConcern(tempDir, c.id, 'open');
    assert.equal(r3, null);
  });

  it('supports deadlock -> escalated -> resolved path', () => {
    const c = createConcern(tempDir, { priority: 'HIGH', title: 'Deadlock test', agent: 'qa-guardian', position: 'X' });

    transitionConcern(tempDir, c.id, 'investigating');
    transitionConcern(tempDir, c.id, 'deadlock');
    transitionConcern(tempDir, c.id, 'escalated');
    const final = transitionConcern(tempDir, c.id, 'resolved');

    assert.equal(final.status, 'resolved');
    assert.equal(final.lifecycle_log.length, 5); // new->open, open->investigating, inv->deadlock, dead->escalated, esc->resolved
  });

  it('filters concerns by status', () => {
    createConcern(tempDir, { priority: 'HIGH', title: 'A', agent: 'qa', position: 'X' });
    const c2 = createConcern(tempDir, { priority: 'MED', title: 'B', agent: 'qa', position: 'Y' });
    transitionConcern(tempDir, c2.id, 'investigating');

    assert.equal(getConcernsByStatus(tempDir, 'open').length, 1);
    assert.equal(getConcernsByStatus(tempDir, 'investigating').length, 1);
  });
});

describe('resolved-archive', () => {
  let tempDir;
  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-bb-'));
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
  });
  afterEach(() => rmSync(tempDir, { recursive: true, force: true }));

  it('archives resolved concern and removes from active', () => {
    const concern = createConcern(tempDir, {
      priority: 'HIGH', title: 'Resolved issue', agent: 'qa-guardian',
      position: 'Problem found', evidence: ['screenshot.png'],
    });

    archiveResolved(tempDir, concern, {
      decision: 'Fixed via story 8.1',
      actions: [{ type: 'create_story', story: '8.1' }],
    });

    const archive = readResolvedArchive(tempDir);
    assert.equal(archive.resolved.length, 1);
    assert.equal(archive.resolved[0].decision, 'Fixed via story 8.1');

    const active = readConcerns(tempDir);
    assert.equal(active.concerns.length, 0);
  });
});
