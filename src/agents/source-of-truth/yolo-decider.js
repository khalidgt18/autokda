import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export function makeYoloDecision(projectRoot, { query, requestingAgent, availableContext }) {
  const decision = {
    id: `yolo-${randomUUID().slice(0, 8)}`,
    query,
    decision: generateBestEffort(query, availableContext),
    confidence: estimateConfidence(availableContext),
    reasoning: `No explicit spec coverage found for: "${query}". Decision based on available context: ${availableContext || 'general engineering best practices'}.`,
    requesting_agent: requestingAgent || 'unknown',
    timestamp: new Date().toISOString(),
    reviewed: false,
    user_override: null,
  };

  appendYoloDecision(projectRoot, decision);
  return decision;
}

function generateBestEffort(query, context) {
  // In production, this would call the LLM. For now, return a structured placeholder.
  return `Best-effort decision for: "${query}". Based on available context and engineering best practices.`;
}

function estimateConfidence(context) {
  // Higher confidence if more context is available
  if (!context) return 30;
  if (context.length > 500) return 65;
  if (context.length > 100) return 50;
  return 40;
}

function appendYoloDecision(projectRoot, decision) {
  const yoloPath = join(projectRoot, '.system', 'yolo-decisions.json');
  const dir = dirname(yoloPath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  let data = { decisions: [] };
  if (existsSync(yoloPath)) {
    try { data = JSON.parse(readFileSync(yoloPath, 'utf-8')); } catch { data = { decisions: [] }; }
  }

  data.decisions.push(decision);
  writeFileSync(yoloPath, JSON.stringify(data, null, 2), 'utf-8');
}

export function loadYoloDecisions(projectRoot) {
  const yoloPath = join(projectRoot, '.system', 'yolo-decisions.json');
  if (!existsSync(yoloPath)) return { decisions: [] };
  try { return JSON.parse(readFileSync(yoloPath, 'utf-8')); } catch { return { decisions: [] }; }
}

export function reviewDecision(projectRoot, decisionId, { accepted, override }) {
  const yoloPath = join(projectRoot, '.system', 'yolo-decisions.json');
  const data = loadYoloDecisions(projectRoot);
  const decision = data.decisions.find(d => d.id === decisionId);
  if (!decision) return null;

  decision.reviewed = true;
  decision.reviewed_at = new Date().toISOString();
  if (!accepted) {
    decision.user_override = override;
  }

  writeFileSync(yoloPath, JSON.stringify(data, null, 2), 'utf-8');
  return decision;
}
