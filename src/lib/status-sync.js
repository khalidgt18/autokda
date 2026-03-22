import { readWorkflowStatus } from '../agents/bmad-master/phase-orchestrator.js';
import { send } from './ws-server.js';

let lastStatusHash = '';

export function syncStatus(projectRoot) {
  const status = readWorkflowStatus(projectRoot);
  const statusHash = JSON.stringify(status);

  // Only emit if status actually changed (idempotent)
  if (statusHash === lastStatusHash) return false;

  lastStatusHash = statusHash;

  // Emit to dashboard via WebSocket
  send('system.status_update', {
    current_phase: status.current_phase,
    phases: status.phases,
    updated_at: status.updated_at,
  });

  return true;
}

export function emitContainerEvent(containerId, event, data) {
  send('container.event', {
    container_id: containerId,
    event, // 'started', 'completed', 'failed', 'proof_submitted'
    data,
    timestamp: new Date().toISOString(),
  });
}

export function emitPhaseEvent(phaseNumber, event) {
  send('phase.event', {
    phase: phaseNumber,
    event, // 'started', 'completed'
    timestamp: new Date().toISOString(),
  });
}
