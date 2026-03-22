import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export function createSolicitation(projectRoot, { agent, question, priority, context }) {
  const pendingPath = join(projectRoot, '.system', 'solicitations', 'pending.json');
  const solicitations = loadSolicitations(pendingPath);

  const entry = {
    id: randomUUID(),
    agent,
    question,
    priority: priority || 'MEDIUM',
    context: context || '',
    timestamp: new Date().toISOString(),
    status: 'pending',
    bestEffortDecision: null,
  };

  solicitations.push(entry);
  saveSolicitations(pendingPath, solicitations);

  return entry;
}

export function loadSolicitations(pendingPath) {
  if (!existsSync(pendingPath)) return [];
  try {
    return JSON.parse(readFileSync(pendingPath, 'utf-8'));
  } catch {
    return [];
  }
}

export function saveSolicitations(pendingPath, solicitations) {
  const dir = dirname(pendingPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(pendingPath, JSON.stringify(solicitations, null, 2), 'utf-8');
}

export function answerSolicitation(projectRoot, solicitationId, answer) {
  const pendingPath = join(projectRoot, '.system', 'solicitations', 'pending.json');
  const solicitations = loadSolicitations(pendingPath);

  const idx = solicitations.findIndex(s => s.id === solicitationId);
  if (idx === -1) return null;

  const resolved = solicitations.splice(idx, 1)[0];
  resolved.status = 'answered';
  resolved.answer = answer;
  resolved.answeredAt = new Date().toISOString();

  saveSolicitations(pendingPath, solicitations);

  // Archive to resolved
  const resolvedPath = join(projectRoot, '.system', 'solicitations', 'resolved.json');
  const resolvedList = loadSolicitations(resolvedPath);
  resolvedList.push(resolved);
  saveSolicitations(resolvedPath, resolvedList);

  return resolved;
}
