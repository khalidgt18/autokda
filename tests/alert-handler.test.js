import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createConcern, transitionConcern, readResolvedArchive } from '../src/lib/blackboard.js';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { getActiveAlerts, escalateConcern, handleAlertResponse } from '../src/lib/alert-handler.js';

describe('alert-handler', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-alert-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'solicitations'), { recursive: true });

    writeFileSync(join(tempDir, 'specs', 'existing.md'), '# Existing\n\n## Features\n\nBasic features here.\n');
    indexSpecs(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('gets active alerts (deadlocked and escalated concerns)', () => {
    const c = createConcern(tempDir, {
      priority: 'HIGH', title: 'Deadlocked issue', agent: 'qa-guardian',
      position: 'Problem found',
    });
    transitionConcern(tempDir, c.id, 'investigating');
    transitionConcern(tempDir, c.id, 'deadlock');

    const alerts = getActiveAlerts(tempDir);
    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].status, 'deadlock');
  });

  it('escalates a concern and creates solicitation', () => {
    const c = createConcern(tempDir, {
      priority: 'HIGH', title: 'No consensus', agent: 'qa-guardian',
      position: 'Tests show issue',
    });
    transitionConcern(tempDir, c.id, 'investigating');
    transitionConcern(tempDir, c.id, 'deadlock');

    const result = escalateConcern(tempDir, c.id);
    assert.ok(result);
    assert.equal(result.concern.status, 'escalated');
    assert.ok(result.solicitation.id);

    const pendingPath = join(tempDir, '.system', 'solicitations', 'pending.json');
    const pending = JSON.parse(readFileSync(pendingPath, 'utf-8'));
    assert.ok(pending.some(s => s.question.includes('consensus')));
  });

  it('handles user alert response — applies update and resolves concern', () => {
    const c = createConcern(tempDir, {
      priority: 'HIGH', title: 'Speed issue', agent: 'qa-guardian',
      position: 'Checkout too slow',
    });
    transitionConcern(tempDir, c.id, 'investigating');
    transitionConcern(tempDir, c.id, 'deadlock');
    transitionConcern(tempDir, c.id, 'escalated');

    const result = handleAlertResponse(tempDir, {
      concernId: c.id,
      userResponse: 'Target checkout load time under 3 seconds.',
      targetFile: 'specs/performance.md',
      targetSection: 'Checkout Performance',
    });

    assert.equal(result.applied, true);

    // Check concern was resolved and archived
    const archive = readResolvedArchive(tempDir);
    assert.ok(archive.resolved.length > 0);
  });
});
