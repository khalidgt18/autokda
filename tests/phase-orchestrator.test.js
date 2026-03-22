import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { getPhases, getPhaseByNumber, createWorkflowStatus, updatePhaseStatus, readWorkflowStatus, getNextPhase, isPhaseReady } from '../src/agents/bmad-master/phase-orchestrator.js';

describe('phase-orchestrator', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-phase-'));
    mkdirSync(join(tempDir, 'docs'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('defines 4 phases in correct order', () => {
    const phases = getPhases();
    assert.equal(phases.length, 4);
    assert.equal(phases[0].name, 'analysis');
    assert.equal(phases[1].name, 'planning');
    assert.equal(phases[2].name, 'solutioning');
    assert.equal(phases[3].name, 'implementation');
  });

  it('each phase has correct persona assignments', () => {
    assert.deepEqual(getPhaseByNumber(1).personas, ['analyst']);
    assert.deepEqual(getPhaseByNumber(2).personas, ['pm']);
    assert.deepEqual(getPhaseByNumber(3).personas, ['architect', 'sm']);
    assert.deepEqual(getPhaseByNumber(4).personas, ['dev']);
  });

  it('creates workflow status file', () => {
    const status = createWorkflowStatus(tempDir);
    assert.equal(status.phases.length, 4);
    assert.ok(status.phases.every(p => p.status === 'pending'));

    const statusPath = join(tempDir, 'docs', 'bmm-workflow-status.yaml');
    assert.ok(existsSync(statusPath));
  });

  it('updates phase status correctly', () => {
    createWorkflowStatus(tempDir);

    updatePhaseStatus(tempDir, 1, { status: 'in-progress' });
    let status = readWorkflowStatus(tempDir);
    assert.equal(status.phases[0].status, 'in-progress');
    assert.ok(status.phases[0].started_at);
    assert.equal(status.current_phase, 1);

    updatePhaseStatus(tempDir, 1, { status: 'completed' });
    status = readWorkflowStatus(tempDir);
    assert.equal(status.phases[0].status, 'completed');
    assert.ok(status.phases[0].completed_at);
  });

  it('gets next pending phase', () => {
    createWorkflowStatus(tempDir);

    let next = getNextPhase(tempDir);
    assert.equal(next.number, 1);

    updatePhaseStatus(tempDir, 1, { status: 'completed' });
    next = getNextPhase(tempDir);
    assert.equal(next.number, 2);

    updatePhaseStatus(tempDir, 2, { status: 'completed' });
    next = getNextPhase(tempDir);
    assert.equal(next.number, 3);
  });

  it('phase 1 is always ready, others require previous phase complete', () => {
    createWorkflowStatus(tempDir);

    assert.equal(isPhaseReady(tempDir, 1), true);
    assert.equal(isPhaseReady(tempDir, 2), false);

    updatePhaseStatus(tempDir, 1, { status: 'completed' });
    assert.equal(isPhaseReady(tempDir, 2), true);
    assert.equal(isPhaseReady(tempDir, 3), false);
  });

  it('tracks containers per phase', () => {
    createWorkflowStatus(tempDir);

    updatePhaseStatus(tempDir, 1, {
      status: 'in-progress',
      containers: ['container-analyst-1-1-abc123'],
    });

    const status = readWorkflowStatus(tempDir);
    assert.equal(status.phases[0].containers.length, 1);
    assert.equal(status.phases[0].containers[0], 'container-analyst-1-1-abc123');
  });
});
