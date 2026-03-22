import { searchCitations } from './citation-search.js';
import { makeYoloDecision } from './yolo-decider.js';
import { createSolicitation } from '../../lib/solicitations.js';
import { readConfig } from '../../lib/config-manager.js';

export function handleQuery(projectRoot, query, { requestingAgent, mode } = {}) {
  const { citations, found } = searchCitations(projectRoot, query);

  if (found) {
    return {
      type: 'citation',
      query,
      citations,
      answer_summary: `Found ${citations.length} relevant spec section(s) for: "${query}"`,
      confidence: estimateConfidence(citations),
      found: true,
    };
  }

  // Specs are silent — branch by mode
  const systemMode = mode || getSystemMode(projectRoot);

  if (systemMode === 'yolo') {
    const decision = makeYoloDecision(projectRoot, {
      query,
      requestingAgent,
      availableContext: '',
    });

    return {
      type: 'yolo-decision',
      query,
      citations: [],
      answer_summary: decision.decision,
      confidence: decision.confidence,
      found: false,
      best_effort: true,
      yolo_decision_id: decision.id,
    };
  }

  // Supervised mode — create solicitation
  const solicitation = createSolicitation(projectRoot, {
    agent: 'source-of-truth',
    question: `Specification query could not be answered: "${query}". Please provide guidance or add the relevant specification.`,
    priority: 'HIGH',
    context: `Requesting agent: ${requestingAgent || 'unknown'}. The current specifications are silent on this topic.`,
  });

  return {
    type: 'solicitation',
    query,
    citations: [],
    answer_summary: `Specs are silent on "${query}". Escalated to user (Supervised mode).`,
    confidence: 0,
    found: false,
    solicitation_id: solicitation.id,
  };
}

function getSystemMode(projectRoot) {
  try {
    const config = readConfig(projectRoot);
    return config.system?.mode || 'supervised';
  } catch {
    return 'supervised';
  }
}

function estimateConfidence(citations) {
  if (citations.length === 0) return 0;
  if (citations.length >= 3) return 95;
  if (citations.length >= 2) return 85;
  return 70;
}
