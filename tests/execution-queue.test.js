import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createExecutionQueue, addToQueue, getNextReady, getParallelReady, updateStoryStatus, readQueue } from '../src/agents/bmad-master/execution-queue.js';

describe('execution-queue', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-queue-'));
    mkdirSync(join(tempDir, '.system'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates empty queue', () => {
    const queue = createExecutionQueue(tempDir);
    assert.deepEqual(queue.stories, []);
  });

  it('adds stories to queue', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'Setup' });
    addToQueue(tempDir, { id: '1.2', epic: 1, title: 'Wizard' });

    const queue = readQueue(tempDir);
    assert.equal(queue.stories.length, 2);
    assert.equal(queue.stories[0].status, 'queued');
  });

  it('prevents duplicate stories', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'Setup' });
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'Setup' });

    const queue = readQueue(tempDir);
    assert.equal(queue.stories.length, 1);
  });

  it('gets next ready story respecting dependencies', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'A', dependencies: [] });
    addToQueue(tempDir, { id: '1.2', epic: 1, title: 'B', dependencies: ['1.1'] });

    const next = getNextReady(tempDir);
    assert.equal(next.id, '1.1');

    updateStoryStatus(tempDir, '1.1', 'completed');
    const next2 = getNextReady(tempDir);
    assert.equal(next2.id, '1.2');
  });

  it('returns null when max concurrent reached', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'A' });
    updateStoryStatus(tempDir, '1.1', 'active');

    const next = getNextReady(tempDir, 1); // max 1
    assert.equal(next, null);
  });

  it('gets parallel ready stories', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'A', dependencies: [] });
    addToQueue(tempDir, { id: '2.1', epic: 2, title: 'B', dependencies: [] });
    addToQueue(tempDir, { id: '2.2', epic: 2, title: 'C', dependencies: ['2.1'] });

    const ready = getParallelReady(tempDir);
    assert.equal(ready.length, 2); // 1.1 and 2.1 (2.2 depends on 2.1)
  });

  it('prioritizes injected stories', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'Normal' });
    addToQueue(tempDir, { id: '7.1', epic: 7, title: 'Injected Fix', injected: true, priority: 'high' });

    const ready = getParallelReady(tempDir);
    assert.equal(ready[0].id, '7.1');
  });

  it('updates story status with timestamps', () => {
    addToQueue(tempDir, { id: '1.1', epic: 1, title: 'Test' });

    updateStoryStatus(tempDir, '1.1', 'active');
    let queue = readQueue(tempDir);
    assert.equal(queue.stories[0].status, 'active');
    assert.ok(queue.stories[0].started_at);

    updateStoryStatus(tempDir, '1.1', 'completed');
    queue = readQueue(tempDir);
    assert.equal(queue.stories[0].status, 'completed');
    assert.ok(queue.stories[0].completed_at);
  });

  it('tags injected stories with origin', () => {
    addToQueue(tempDir, {
      id: '8.1', epic: 8, title: 'Fix tax display',
      injected: true, injected_from: 'alert-C-12',
    });

    const queue = readQueue(tempDir);
    assert.equal(queue.stories[0].injected, true);
    assert.equal(queue.stories[0].injected_from, 'alert-C-12');
  });
});
