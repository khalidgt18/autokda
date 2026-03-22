import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { readConfig, mergeConfig } from './config-manager.js';

// Operating Modes: Supervised / YOLO + Stop/Resume lifecycle

export function getMode(projectRoot) {
  const config = readConfig(projectRoot);
  return config.system?.mode || 'supervised';
}

export function setMode(projectRoot, mode) {
  if (mode !== 'supervised' && mode !== 'yolo') {
    throw new Error(`Invalid mode: ${mode}. Must be 'supervised' or 'yolo'.`);
  }
  mergeConfig(projectRoot, { system: { mode } });
  return mode;
}

export function toggleMode(projectRoot) {
  const current = getMode(projectRoot);
  const next = current === 'supervised' ? 'yolo' : 'supervised';
  return setMode(projectRoot, next);
}

// System State Persistence for Stop/Resume

export function saveSystemState(projectRoot) {
  const stateDir = join(projectRoot, '.system', 'state');
  if (!existsSync(stateDir)) mkdirSync(stateDir, { recursive: true });

  const snapshot = {
    saved_at: new Date().toISOString(),
    mode: getMode(projectRoot),
    system_status: 'stopped',
  };

  // Collect all state files that need to be preserved
  const stateFiles = [
    '.system/execution-queue.json',
    '.system/spec-index.json',
    '.system/config.json',
    '.system/yolo-decisions.json',
    '.system/change-log.json',
    '.system/blackboard/confidence-map.json',
    '.system/blackboard/concerns.json',
    '.system/blackboard/resolved-archive.json',
    '.system/solicitations/pending.json',
  ];

  const preservedState = {};
  for (const file of stateFiles) {
    const fullPath = join(projectRoot, file);
    if (existsSync(fullPath)) {
      try {
        preservedState[file] = JSON.parse(readFileSync(fullPath, 'utf-8'));
      } catch {
        preservedState[file] = readFileSync(fullPath, 'utf-8');
      }
    }
  }

  snapshot.preserved_files = Object.keys(preservedState);
  snapshot.state_hash = JSON.stringify(preservedState).length; // Simple integrity check

  writeFileSync(join(stateDir, 'system-snapshot.json'), JSON.stringify(snapshot, null, 2), 'utf-8');

  return snapshot;
}

export function loadSystemState(projectRoot) {
  const snapshotPath = join(projectRoot, '.system', 'state', 'system-snapshot.json');
  if (!existsSync(snapshotPath)) return null;

  try {
    return JSON.parse(readFileSync(snapshotPath, 'utf-8'));
  } catch {
    return null;
  }
}

export function canResume(projectRoot) {
  const snapshot = loadSystemState(projectRoot);
  if (!snapshot) return { canResume: false, reason: 'No saved state found' };

  // Verify all preserved files still exist
  const missingFiles = [];
  for (const file of snapshot.preserved_files) {
    if (!existsSync(join(projectRoot, file))) {
      missingFiles.push(file);
    }
  }

  if (missingFiles.length > 0) {
    return {
      canResume: false,
      reason: `Missing state files: ${missingFiles.join(', ')}`,
      missingFiles,
    };
  }

  return {
    canResume: true,
    savedAt: snapshot.saved_at,
    mode: snapshot.mode,
    preservedFiles: snapshot.preserved_files.length,
  };
}

export function clearSavedState(projectRoot) {
  const snapshotPath = join(projectRoot, '.system', 'state', 'system-snapshot.json');
  if (existsSync(snapshotPath)) {
    writeFileSync(snapshotPath, JSON.stringify({ cleared_at: new Date().toISOString() }), 'utf-8');
  }
}

// Pause/Resume per container
const pausedContainers = new Set();

export function pauseContainer(containerId) {
  pausedContainers.add(containerId);
}

export function resumeContainer(containerId) {
  pausedContainers.delete(containerId);
}

export function isContainerPaused(containerId) {
  return pausedContainers.has(containerId);
}

export function pauseAll() {
  return { paused: true, timestamp: new Date().toISOString() };
}

export function resumeAll() {
  pausedContainers.clear();
  return { paused: false, timestamp: new Date().toISOString() };
}
