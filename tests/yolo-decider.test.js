import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { handleQuery } from '../src/agents/source-of-truth/query-handler.js';
import { loadYoloDecisions, reviewDecision } from '../src/agents/source-of-truth/yolo-decider.js';

describe('YOLO decisions', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-yolo-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });

    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n\n## Core\n\nWe build great software.\n');
    indexSpecs(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('returns best-effort decision in YOLO mode when specs are silent', () => {
    const response = handleQuery(tempDir, 'quantum entanglement protocol', {
      requestingAgent: 'bmad-master',
      mode: 'yolo',
    });

    assert.equal(response.type, 'yolo-decision');
    assert.equal(response.found, false);
    assert.equal(response.best_effort, true);
    assert.ok(response.yolo_decision_id);
    assert.ok(response.confidence > 0);
    assert.ok(response.confidence < 100);
  });

  it('creates solicitation in Supervised mode when specs are silent', () => {
    const response = handleQuery(tempDir, 'quantum entanglement protocol', {
      requestingAgent: 'bmad-master',
      mode: 'supervised',
    });

    assert.equal(response.type, 'solicitation');
    assert.equal(response.found, false);
    assert.ok(response.solicitation_id);
    assert.equal(response.confidence, 0);
  });

  it('logs YOLO decision with all required fields', () => {
    handleQuery(tempDir, 'page size for listings', {
      requestingAgent: 'dev-container-1',
      mode: 'yolo',
    });

    const { decisions } = loadYoloDecisions(tempDir);
    assert.equal(decisions.length, 1);
    assert.ok(decisions[0].id.startsWith('yolo-'));
    assert.equal(decisions[0].query, 'page size for listings');
    assert.ok(decisions[0].decision);
    assert.ok(typeof decisions[0].confidence === 'number');
    assert.ok(decisions[0].reasoning);
    assert.equal(decisions[0].requesting_agent, 'dev-container-1');
    assert.ok(decisions[0].timestamp);
    assert.equal(decisions[0].reviewed, false);
    assert.equal(decisions[0].user_override, null);
  });

  it('still returns citations when specs have the answer', () => {
    const response = handleQuery(tempDir, 'great software', {
      requestingAgent: 'qa-guardian',
      mode: 'yolo',
    });

    assert.equal(response.type, 'citation');
    assert.equal(response.found, true);
    assert.ok(response.citations.length > 0);
  });

  it('can review and override a YOLO decision', () => {
    handleQuery(tempDir, 'color scheme', { mode: 'yolo' });
    const { decisions } = loadYoloDecisions(tempDir);
    const id = decisions[0].id;

    const reviewed = reviewDecision(tempDir, id, {
      accepted: false,
      override: 'Use dark blue theme as primary color',
    });

    assert.equal(reviewed.reviewed, true);
    assert.ok(reviewed.reviewed_at);
    assert.equal(reviewed.user_override, 'Use dark blue theme as primary color');
  });
});
