import { getConcernsByStatus, transitionConcern, archiveResolved, readConcerns } from './blackboard.js';
import { applyUserResponse } from '../agents/source-of-truth/contradiction-guard.js';
import { createSolicitation } from './solicitations.js';

// Alert-to-Execution Flow Handler
// Blackboard deadlock -> alert panel -> user response -> Source of Truth -> impact -> stories

export function getActiveAlerts(projectRoot) {
  const deadlocked = getConcernsByStatus(projectRoot, 'deadlock');
  const escalated = getConcernsByStatus(projectRoot, 'escalated');
  return [...deadlocked, ...escalated];
}

export function escalateConcern(projectRoot, concernId) {
  const concern = transitionConcern(projectRoot, concernId, 'escalated');
  if (!concern) return null;

  // Create a solicitation for the user
  const solicitation = createSolicitation(projectRoot, {
    agent: 'blackboard',
    question: `The three permanent agents could not reach consensus on: "${concern.title}". Please review their positions and provide guidance.`,
    priority: 'HIGH',
    context: JSON.stringify({
      type: 'blackboard_escalation',
      concern_id: concern.id,
      positions: concern.positions,
    }),
  });

  return { concern, solicitation };
}

export function handleAlertResponse(projectRoot, { concernId, userResponse, targetFile, targetSection }) {
  // Route user response through Source of Truth with contradiction check
  const result = applyUserResponse(projectRoot, {
    proposedContent: userResponse,
    targetFile: targetFile || 'specs/user-decisions.md',
    targetSection: targetSection || 'User Decisions',
    responseId: concernId,
  });

  if (result.applied) {
    // Resolve the concern
    const { concerns } = readConcerns(projectRoot);
    const concern = concerns.find(c => c.id === concernId);

    if (concern) {
      // Transition to resolved
      transitionConcern(projectRoot, concernId, 'resolved');
      archiveResolved(projectRoot, concern, {
        decision: userResponse,
        actions: [{ type: 'spec_updated', file: result.file }],
      });
    }
  }

  return result;
}

export function handleYoloAutoDecision(projectRoot, concernId, { decision, confidence }) {
  const { concerns } = readConcerns(projectRoot);
  const concern = concerns.find(c => c.id === concernId);
  if (!concern) return null;

  // In YOLO mode, auto-decide after timeout
  transitionConcern(projectRoot, concernId, 'consensus');
  transitionConcern(projectRoot, concernId, 'resolved');

  archiveResolved(projectRoot, concern, {
    decision: `[YOLO Auto-Decision] ${decision}`,
    actions: [{ type: 'yolo_auto_decided', confidence }],
  });

  return { concern, decision, confidence, auto: true };
}
