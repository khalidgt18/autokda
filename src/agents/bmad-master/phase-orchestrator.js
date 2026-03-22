import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

const PHASES = [
  {
    name: 'analysis',
    number: 1,
    personas: ['analyst'],
    outputs: ['docs/project-brief.md'],
    description: 'Analyst produces project brief from spec digest',
  },
  {
    name: 'planning',
    number: 2,
    personas: ['pm'],
    inputs: ['docs/project-brief.md'],
    outputs: ['docs/prd.md'],
    description: 'PM produces PRD from project brief',
  },
  {
    name: 'solutioning',
    number: 3,
    personas: ['architect', 'sm'],
    inputs: ['docs/prd.md'],
    outputs: ['docs/architecture.md', 'docs/stories/'],
    description: 'Architect designs architecture, SM creates stories',
  },
  {
    name: 'implementation',
    number: 4,
    personas: ['dev'],
    inputs: ['docs/stories/', 'docs/architecture.md'],
    outputs: ['src/', 'tests/'],
    description: 'Dev containers implement stories on branches',
  },
];

export function getPhases() {
  return PHASES;
}

export function getPhaseByNumber(num) {
  return PHASES.find(p => p.number === num);
}

export function createWorkflowStatus(projectRoot) {
  const statusPath = join(projectRoot, 'docs', 'bmm-workflow-status.yaml');
  const dir = dirname(statusPath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const status = {
    project: 'autokda',
    current_phase: null,
    phases: PHASES.map(p => ({
      number: p.number,
      name: p.name,
      status: 'pending',
      started_at: null,
      completed_at: null,
      containers: [],
    })),
    updated_at: new Date().toISOString(),
  };

  writeFileSync(statusPath, serializeYaml(status), 'utf-8');
  return status;
}

export function updatePhaseStatus(projectRoot, phaseNumber, updates) {
  const statusPath = join(projectRoot, 'docs', 'bmm-workflow-status.yaml');
  const status = readWorkflowStatus(projectRoot);

  const phase = status.phases.find(p => p.number === phaseNumber);
  if (phase) {
    Object.assign(phase, updates);
    if (updates.status === 'in-progress' && !phase.started_at) {
      phase.started_at = new Date().toISOString();
    }
    if (updates.status === 'completed') {
      phase.completed_at = new Date().toISOString();
    }
    status.current_phase = phaseNumber;
    status.updated_at = new Date().toISOString();
  }

  writeFileSync(statusPath, serializeYaml(status), 'utf-8');
  return status;
}

export function readWorkflowStatus(projectRoot) {
  const statusPath = join(projectRoot, 'docs', 'bmm-workflow-status.yaml');
  if (!existsSync(statusPath)) return createWorkflowStatus(projectRoot);

  // Simple YAML-like JSON parse (we write JSON-compatible YAML)
  const content = readFileSync(statusPath, 'utf-8');
  try {
    return JSON.parse(content);
  } catch {
    return createWorkflowStatus(projectRoot);
  }
}

export function getNextPhase(projectRoot) {
  const status = readWorkflowStatus(projectRoot);
  return status.phases.find(p => p.status === 'pending');
}

export function isPhaseReady(projectRoot, phaseNumber) {
  if (phaseNumber === 1) return true; // Analysis has no prerequisites

  const status = readWorkflowStatus(projectRoot);
  const prevPhase = status.phases.find(p => p.number === phaseNumber - 1);
  return prevPhase?.status === 'completed';
}

function serializeYaml(obj) {
  // Store as JSON for reliable read/write — YAML parsing adds unnecessary complexity
  return JSON.stringify(obj, null, 2);
}
