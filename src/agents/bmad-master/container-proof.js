import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export function submitProof(projectRoot, containerId, proof) {
  const proofDir = join(projectRoot, '.system', 'containers', 'active', containerId, 'proof');
  if (!existsSync(proofDir)) mkdirSync(proofDir, { recursive: true });

  const proofData = {
    container_id: containerId,
    submitted_at: new Date().toISOString(),
    git_diff: proof.git_diff || null,
    test_output: proof.test_output || null,
    screenshots: proof.screenshots || [],
    artifact_hashes: proof.artifact_hashes || {},
    notes: proof.notes || '',
  };

  writeFileSync(join(proofDir, 'proof.json'), JSON.stringify(proofData, null, 2), 'utf-8');
  return proofData;
}

export function getProof(projectRoot, containerId) {
  const proofPath = join(projectRoot, '.system', 'containers', 'active', containerId, 'proof', 'proof.json');
  if (!existsSync(proofPath)) return null;
  return JSON.parse(readFileSync(proofPath, 'utf-8'));
}

export function persistReasoning(projectRoot, containerId, reasoning) {
  const activeDir = join(projectRoot, '.system', 'containers', 'active', containerId);
  if (!existsSync(activeDir)) mkdirSync(activeDir, { recursive: true });

  const reasoningPath = join(activeDir, 'reasoning.jsonl');

  const entry = {
    timestamp: new Date().toISOString(),
    ...reasoning,
  };

  const line = JSON.stringify(entry) + '\n';

  // Append to JSONL file
  const existingContent = existsSync(reasoningPath) ? readFileSync(reasoningPath, 'utf-8') : '';
  writeFileSync(reasoningPath, existingContent + line, 'utf-8');
}

export function getReasoningLog(projectRoot, containerId) {
  // Check active first, then history
  for (const subdir of ['active', 'history']) {
    const reasoningPath = join(projectRoot, '.system', 'containers', subdir, containerId, 'reasoning.jsonl');
    if (existsSync(reasoningPath)) {
      const content = readFileSync(reasoningPath, 'utf-8');
      return content.trim().split('\n').filter(Boolean).map(line => {
        try { return JSON.parse(line); } catch { return { raw: line }; }
      });
    }
  }
  return [];
}
