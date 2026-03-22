import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { searchCitations } from '../agents/source-of-truth/citation-search.js';

// --- Verification Gate Protocol ---
// Dev submits proof -> Master requests citations -> QA Verifier tests -> Master approves/rejects

export function requestSpecCitations(projectRoot, storyId, storyFile) {
  // Read story file to get spec_sections
  const storyPath = join(projectRoot, 'docs', 'stories', storyFile || `${storyId}.story.md`);
  let specSections = [];

  if (existsSync(storyPath)) {
    const content = readFileSync(storyPath, 'utf-8');
    const match = content.match(/spec_sections:\s*\[(.*?)\]/s);
    if (match) {
      specSections = match[1].split(',').map(s => s.trim().replace(/['"]/g, '')).filter(Boolean);
    }
  }

  // Get citations for each spec section
  const citations = [];
  for (const section of specSections) {
    const result = searchCitations(projectRoot, section);
    citations.push(...result.citations);
  }

  // Also search by story title
  const titleMatch = storyFile?.match(/\d+-\d+-(.+)\.story/);
  if (titleMatch) {
    const result = searchCitations(projectRoot, titleMatch[1].replace(/-/g, ' '));
    citations.push(...result.citations);
  }

  return { storyId, citations, specSections };
}

export function createVerificationRequest(projectRoot, { containerId, storyId, proof, citations }) {
  const requestId = `verify-${randomUUID().slice(0, 8)}`;
  const requestDir = join(projectRoot, '.system', 'evidence', requestId);
  mkdirSync(requestDir, { recursive: true });

  const request = {
    id: requestId,
    container_id: containerId,
    story_id: storyId,
    proof,
    citations,
    status: 'pending',
    created_at: new Date().toISOString(),
    result: null,
  };

  writeFileSync(join(requestDir, 'request.json'), JSON.stringify(request, null, 2), 'utf-8');
  return request;
}

export function submitVerificationResult(projectRoot, requestId, result) {
  const requestDir = join(projectRoot, '.system', 'evidence', requestId);
  const requestPath = join(requestDir, 'request.json');

  if (!existsSync(requestPath)) return null;

  const request = JSON.parse(readFileSync(requestPath, 'utf-8'));
  request.status = result.allPassed ? 'passed' : 'failed';
  request.result = {
    use_cases: result.useCases,
    all_passed: result.allPassed,
    passed_count: result.useCases.filter(uc => uc.passed).length,
    failed_count: result.useCases.filter(uc => !uc.passed).length,
    skipped_count: result.useCases.filter(uc => uc.skipped).length,
    completed_at: new Date().toISOString(),
    screenshots: result.screenshots || [],
    evidence_summary: result.summary || '',
  };

  writeFileSync(requestPath, JSON.stringify(request, null, 2), 'utf-8');
  return request;
}

export function getVerificationResult(projectRoot, requestId) {
  const requestPath = join(projectRoot, '.system', 'evidence', requestId, 'request.json');
  if (!existsSync(requestPath)) return null;
  return JSON.parse(readFileSync(requestPath, 'utf-8'));
}

// Approve or reject based on verification result
export function evaluateVerification(request) {
  if (!request.result) return { decision: 'pending', reason: 'No result yet' };

  if (request.result.all_passed) {
    return {
      decision: 'approve',
      reason: `All ${request.result.passed_count} use cases passed.`,
    };
  }

  if (request.result.failed_count > 0) {
    const failedCases = request.result.use_cases
      .filter(uc => !uc.passed && !uc.skipped)
      .map(uc => uc.name);

    return {
      decision: 'reject',
      reason: `${request.result.failed_count} use case(s) failed: ${failedCases.join(', ')}`,
      failed_cases: failedCases,
    };
  }

  // All skipped — best-effort
  return {
    decision: 'flag',
    reason: `All ${request.result.skipped_count} use cases were skipped (blocked). Flagged for review.`,
  };
}

// Anti-blocking: timeout handler
export function checkVerificationTimeout(request, timeoutMs = 300000) {
  const elapsed = Date.now() - new Date(request.created_at).getTime();
  if (elapsed > timeoutMs && request.status === 'pending') {
    return { timedOut: true, elapsed, timeoutMs };
  }
  return { timedOut: false, elapsed, timeoutMs };
}
