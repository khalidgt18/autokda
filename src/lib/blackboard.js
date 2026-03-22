import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

// --- Confidence Map ---

export function readConfidenceMap(projectRoot) {
  const path = getPath(projectRoot, 'confidence-map.json');
  if (!existsSync(path)) return { sections: [], overall_confidence: 0, untested_count: 0, last_updated: null };
  return JSON.parse(readFileSync(path, 'utf-8'));
}

export function updateConfidence(projectRoot, specFile, section, { confidence, evidenceRef, linkedStories }) {
  const map = readConfidenceMap(projectRoot);

  const existing = map.sections.find(s => s.spec_file === specFile && s.section === section);
  if (existing) {
    existing.confidence = confidence;
    existing.status = 'tested';
    existing.last_tested = new Date().toISOString();
    if (evidenceRef) existing.evidence_refs.push(evidenceRef);
    if (linkedStories) existing.linked_stories = [...new Set([...existing.linked_stories, ...linkedStories])];
    existing.decay_next_retest = computeDecayRetest(confidence);
  } else {
    map.sections.push({
      spec_file: specFile,
      section,
      heading_path: section.split(' > '),
      confidence,
      status: 'tested',
      last_tested: new Date().toISOString(),
      evidence_refs: evidenceRef ? [evidenceRef] : [],
      linked_stories: linkedStories || [],
      decay_next_retest: computeDecayRetest(confidence),
    });
  }

  recalculateOverall(map);
  savePath(projectRoot, 'confidence-map.json', map);
  return map;
}

export function markUntested(projectRoot, specFile, section) {
  const map = readConfidenceMap(projectRoot);

  if (!map.sections.find(s => s.spec_file === specFile && s.section === section)) {
    map.sections.push({
      spec_file: specFile,
      section,
      heading_path: section.split(' > '),
      confidence: 0,
      status: 'untested',
      last_tested: null,
      evidence_refs: [],
      linked_stories: [],
      decay_next_retest: null,
    });
  }

  recalculateOverall(map);
  savePath(projectRoot, 'confidence-map.json', map);
  return map;
}

export function getLowestConfidence(projectRoot, count = 5) {
  const map = readConfidenceMap(projectRoot);
  return [...map.sections]
    .sort((a, b) => a.confidence - b.confidence)
    .slice(0, count);
}

export function getUntestedSections(projectRoot) {
  const map = readConfidenceMap(projectRoot);
  return map.sections.filter(s => s.status === 'untested');
}

function computeDecayRetest(confidence) {
  // Higher confidence = longer before retest needed
  const hours = confidence >= 90 ? 24 : confidence >= 70 ? 12 : confidence >= 50 ? 6 : 2;
  return new Date(Date.now() + hours * 3600000).toISOString();
}

function recalculateOverall(map) {
  const tested = map.sections.filter(s => s.status === 'tested');
  map.untested_count = map.sections.filter(s => s.status === 'untested').length;
  map.overall_confidence = tested.length === 0 ? 0
    : Math.round(tested.reduce((sum, s) => sum + s.confidence, 0) / tested.length);
  map.last_updated = new Date().toISOString();
}

// --- Concerns ---

export function readConcerns(projectRoot) {
  const path = getPath(projectRoot, 'concerns.json');
  if (!existsSync(path)) return { concerns: [] };
  return JSON.parse(readFileSync(path, 'utf-8'));
}

export function createConcern(projectRoot, { priority, title, agent, position, evidence }) {
  const data = readConcerns(projectRoot);

  const concern = {
    id: `C-${randomUUID().slice(0, 6)}`,
    priority: priority || 'MED',
    status: 'open',
    title,
    created: new Date().toISOString(),
    positions: [{
      agent,
      posted: new Date().toISOString(),
      position,
      evidence: evidence || [],
    }],
    lifecycle_log: [
      { from: 'new', to: 'open', at: new Date().toISOString() },
    ],
  };

  data.concerns.push(concern);
  savePath(projectRoot, 'concerns.json', data);
  return concern;
}

export function postPosition(projectRoot, concernId, { agent, position, evidence }) {
  const data = readConcerns(projectRoot);
  const concern = data.concerns.find(c => c.id === concernId);
  if (!concern) return null;

  concern.positions.push({
    agent,
    posted: new Date().toISOString(),
    position,
    evidence: evidence || [],
  });

  savePath(projectRoot, 'concerns.json', data);
  return concern;
}

export function transitionConcern(projectRoot, concernId, newStatus) {
  const data = readConcerns(projectRoot);
  const concern = data.concerns.find(c => c.id === concernId);
  if (!concern) return null;

  const VALID_TRANSITIONS = {
    'open': ['investigating'],
    'investigating': ['consensus', 'deadlock'],
    'deadlock': ['escalated'],
    'escalated': ['resolved'],
    'consensus': ['resolved'],
  };

  const allowed = VALID_TRANSITIONS[concern.status] || [];
  if (!allowed.includes(newStatus)) return null; // Invalid transition — concerns only move forward

  concern.lifecycle_log.push({
    from: concern.status,
    to: newStatus,
    at: new Date().toISOString(),
  });
  concern.status = newStatus;

  savePath(projectRoot, 'concerns.json', data);
  return concern;
}

export function getConcernsByStatus(projectRoot, status) {
  const { concerns } = readConcerns(projectRoot);
  return concerns.filter(c => c.status === status);
}

// --- Resolved Archive ---

export function readResolvedArchive(projectRoot) {
  const path = getPath(projectRoot, 'resolved-archive.json');
  if (!existsSync(path)) return { resolved: [] };
  return JSON.parse(readFileSync(path, 'utf-8'));
}

export function archiveResolved(projectRoot, concern, { decision, actions }) {
  const archive = readResolvedArchive(projectRoot);

  archive.resolved.push({
    id: concern.id,
    title: concern.title,
    decision,
    actions: actions || [],
    positions: concern.positions,
    lifecycle_log: concern.lifecycle_log,
    resolved_at: new Date().toISOString(),
  });

  savePath(projectRoot, 'resolved-archive.json', archive);

  // Remove from active concerns
  const data = readConcerns(projectRoot);
  data.concerns = data.concerns.filter(c => c.id !== concern.id);
  savePath(projectRoot, 'concerns.json', data);
}

// --- Helpers ---

function getPath(projectRoot, filename) {
  return join(projectRoot, '.system', 'blackboard', filename);
}

function savePath(projectRoot, filename, data) {
  const path = getPath(projectRoot, filename);
  const dir = dirname(path);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(path, JSON.stringify(data, null, 2), 'utf-8');
}
