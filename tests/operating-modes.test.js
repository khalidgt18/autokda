import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { writeConfig, DEFAULT_CONFIG } from '../src/lib/config-manager.js';
import {
  getMode, setMode, toggleMode,
  saveSystemState, loadSystemState, canResume, clearSavedState,
  pauseContainer, resumeContainer, isContainerPaused, pauseAll, resumeAll,
} from '../src/lib/operating-modes.js';

describe('operating-modes', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-modes-'));
    mkdirSync(join(tempDir, '.system', 'state'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
    writeConfig(tempDir, DEFAULT_CONFIG);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('defaults to supervised mode', () => {
    assert.equal(getMode(tempDir), 'supervised');
  });

  it('sets mode to yolo', () => {
    setMode(tempDir, 'yolo');
    assert.equal(getMode(tempDir), 'yolo');
  });

  it('toggles mode', () => {
    assert.equal(toggleMode(tempDir), 'yolo');
    assert.equal(toggleMode(tempDir), 'supervised');
  });

  it('rejects invalid mode', () => {
    assert.throws(() => setMode(tempDir, 'chaos'), /Invalid mode/);
  });
});

describe('stop-resume', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-stopresume-'));
    mkdirSync(join(tempDir, '.system', 'state'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
    writeConfig(tempDir, DEFAULT_CONFIG);

    // Create some state files
    writeFileSync(join(tempDir, '.system', 'execution-queue.json'), '{"stories":[]}');
    writeFileSync(join(tempDir, '.system', 'blackboard', 'confidence-map.json'), '{"sections":[]}');
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('saves system snapshot', () => {
    const snapshot = saveSystemState(tempDir);
    assert.ok(snapshot.saved_at);
    assert.equal(snapshot.system_status, 'stopped');
    assert.ok(snapshot.preserved_files.length > 0);
  });

  it('loads saved state', () => {
    saveSystemState(tempDir);
    const loaded = loadSystemState(tempDir);
    assert.ok(loaded);
    assert.ok(loaded.saved_at);
  });

  it('checks resume eligibility — all files present', () => {
    saveSystemState(tempDir);
    const result = canResume(tempDir);
    assert.equal(result.canResume, true);
  });

  it('detects missing files on resume', () => {
    saveSystemState(tempDir);

    // Delete a state file
    rmSync(join(tempDir, '.system', 'execution-queue.json'));

    const result = canResume(tempDir);
    assert.equal(result.canResume, false);
    assert.ok(result.reason.includes('Missing'));
  });

  it('clears saved state', () => {
    saveSystemState(tempDir);
    clearSavedState(tempDir);

    const loaded = loadSystemState(tempDir);
    assert.ok(loaded.cleared_at);
    assert.ok(!loaded.preserved_files);
  });
});

describe('pause-resume containers', () => {
  it('pauses and resumes individual containers', () => {
    pauseContainer('container-abc');
    assert.equal(isContainerPaused('container-abc'), true);

    resumeContainer('container-abc');
    assert.equal(isContainerPaused('container-abc'), false);
  });

  it('pauses and resumes all', () => {
    pauseContainer('c1');
    pauseContainer('c2');

    resumeAll();
    assert.equal(isContainerPaused('c1'), false);
    assert.equal(isContainerPaused('c2'), false);
  });
});
