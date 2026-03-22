import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { processDeltaFromImpactReport, obsoleteStory } from '../src/agents/bmad-master/delta-stories.js';
import { getProjectHealth } from '../src/agents/bmad-master/project-health.js';
import { submitProof, getProof, persistReasoning, getReasoningLog } from '../src/agents/bmad-master/container-proof.js';
import { createExecutionQueue, addToQueue, updateStoryStatus } from '../src/agents/bmad-master/execution-queue.js';
import { createWorkflowStatus } from '../src/agents/bmad-master/phase-orchestrator.js';

describe('delta-stories', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-delta-'));
    mkdirSync(join(tempDir, '.system'), { recursive: true });
    mkdirSync(join(tempDir, 'docs', 'stories'), { recursive: true });
    createExecutionQueue(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates delta stories from impact report', () => {
    const impact = {
      id: 'impact-abc',
      changes: [{ file: 'specs/compliance.md', type: 'modified' }],
      affected_stories: [],
      recommended_actions: [
        { action: 'create_story', reason: 'New GDPR data residency requirement' },
      ],
    };

    const result = processDeltaFromImpactReport(tempDir, impact);
    assert.equal(result.created.length, 1);
    assert.ok(result.created[0].id.startsWith('injected.delta-'));
    assert.equal(result.created[0].impactId, 'impact-abc');
  });

  it('obsoletes a story with reason', () => {
    writeFileSync(join(tempDir, 'docs', 'stories', 'old-story.story.md'),
      '---\nstatus: "in-dev"\n---\n# Story\nStatus: in-dev\n');

    const result = obsoleteStory(tempDir, 'old-story', 'Spec deleted');
    assert.equal(result.storyId, 'old-story');

    const content = readFileSync(join(tempDir, 'docs', 'stories', 'old-story.story.md'), 'utf-8');
    assert.ok(content.includes('obsolete'));
    assert.ok(content.includes('Spec deleted'));
  });
});

describe('project-health', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-health-'));
    mkdirSync(join(tempDir, '.system', 'containers', 'history'), { recursive: true });
    mkdirSync(join(tempDir, 'docs'), { recursive: true });
    createExecutionQueue(tempDir);
    createWorkflowStatus(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('returns health summary with counts', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'A' });
    addToQueue(tempDir, { id: '1.2', epic: 1, title: 'B' });
    updateStoryStatus(tempDir, '1.1', 'completed');

    const health = getProjectHealth(tempDir);
    assert.equal(health.summary.total_stories, 2);
    assert.equal(health.summary.completed, 1);
    assert.equal(health.summary.completion_percentage, 50);
  });

  it('tracks injected story count', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'A' });
    addToQueue(tempDir, { id: '7.1', epic: 7, title: 'Fix', injected: true });

    const health = getProjectHealth(tempDir);
    assert.equal(health.summary.injected, 1);
  });
});

describe('container-proof', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-proof-'));
    mkdirSync(join(tempDir, '.system', 'containers', 'active', 'test-container'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'containers', 'history'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('submits and retrieves proof', () => {
    const proof = submitProof(tempDir, 'test-container', {
      git_diff: 'diff --git a/src/app.js',
      test_output: '5 tests passed',
      screenshots: ['screenshot1.png'],
    });

    assert.ok(proof.submitted_at);
    assert.equal(proof.git_diff, 'diff --git a/src/app.js');

    const retrieved = getProof(tempDir, 'test-container');
    assert.equal(retrieved.test_output, '5 tests passed');
  });

  it('persists and retrieves reasoning log', () => {
    persistReasoning(tempDir, 'test-container', { type: 'thinking', content: 'Analyzing story...' });
    persistReasoning(tempDir, 'test-container', { type: 'tool_call', tool: 'read', file: 'src/app.js' });
    persistReasoning(tempDir, 'test-container', { type: 'thinking', content: 'Writing implementation...' });

    const log = getReasoningLog(tempDir, 'test-container');
    assert.equal(log.length, 3);
    assert.equal(log[0].type, 'thinking');
    assert.equal(log[1].tool, 'read');
  });

  it('retrieves reasoning from history (terminated containers)', () => {
    mkdirSync(join(tempDir, '.system', 'containers', 'history', 'old-container'), { recursive: true });
    const reasoningPath = join(tempDir, '.system', 'containers', 'history', 'old-container', 'reasoning.jsonl');
    writeFileSync(reasoningPath, '{"type":"thinking","content":"Old reasoning"}\n');

    const log = getReasoningLog(tempDir, 'old-container');
    assert.equal(log.length, 1);
    assert.equal(log[0].content, 'Old reasoning');
  });
});
