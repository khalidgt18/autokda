import { indexSpecs, readIndex } from '../../lib/spec-indexer.js';
import { readConfig } from '../../lib/config-manager.js';
import { analyzeImpact } from './impact-analyzer.js';

export function detectChanges(projectRoot) {
  const previousIndex = readIndex(projectRoot);
  const currentIndex = indexSpecs(projectRoot); // re-indexes and writes new spec-index.json

  if (!previousIndex) {
    // First run — no previous state to compare
    return { changes: [], hasChanges: false };
  }

  const prevMap = new Map(previousIndex.files.map(f => [f.path, f]));
  const currMap = new Map(currentIndex.files.map(f => [f.path, f]));

  const changes = [];

  // Additions and modifications
  for (const [path, curr] of currMap) {
    const prev = prevMap.get(path);
    if (!prev) {
      changes.push({ file: path, type: 'added', sections_changed: curr.headings.map(h => `§${h.heading_path.join(' > ')}`) });
    } else if (prev.sha256 !== curr.sha256) {
      const changedSections = identifyChangedSections(prev, curr);
      changes.push({ file: path, type: 'modified', sections_changed: changedSections });
    }
  }

  // Deletions
  for (const [path] of prevMap) {
    if (!currMap.has(path)) {
      changes.push({ file: path, type: 'deleted', sections_changed: [] });
    }
  }

  return { changes, hasChanges: changes.length > 0 };
}

function identifyChangedSections(prev, curr) {
  // Compare heading structures — report all sections from current as changed
  // In a more sophisticated version, this could diff section content
  return curr.headings.map(h => `§${h.heading_path.join(' > ')}`);
}

export function createHeartbeat(projectRoot, { onChanges, onError } = {}) {
  const config = readConfig(projectRoot);
  const interval = (config.system?.heartbeat_interval || 60) * 1000;
  let timer = null;

  function tick() {
    try {
      const { changes, hasChanges } = detectChanges(projectRoot);
      if (hasChanges && onChanges) {
        const impactReport = analyzeImpact(projectRoot, changes);
        onChanges(impactReport);
      }
    } catch (err) {
      if (onError) onError(err);
    }
  }

  function start() {
    tick(); // immediate first check
    timer = setInterval(tick, interval);
    return { stop };
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  return { start, stop, tick };
}
