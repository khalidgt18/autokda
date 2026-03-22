import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import {
  requestSpecCitations, createVerificationRequest, submitVerificationResult,
  getVerificationResult, evaluateVerification, checkVerificationTimeout,
} from '../src/lib/verification-gate.js';

describe('verification-gate', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-verify-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'evidence'), { recursive: true });
    mkdirSync(join(tempDir, 'docs', 'stories'), { recursive: true });

    writeFileSync(join(tempDir, 'specs', 'features.md'), '# Features\n\n## Auth\n\nUsers can login with email and password.\n\n## Search\n\nFull-text search available.\n');
    indexSpecs(tempDir);
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('requests spec citations for a story', () => {
    writeFileSync(join(tempDir, 'docs', 'stories', '1.1.story.md'), [
      '---',
      'spec_sections: ["specs/features.md §Auth"]',
      '---',
      '# Story 1.1: User Login',
    ].join('\n'));

    const result = requestSpecCitations(tempDir, '1.1', '1.1.story.md');
    assert.equal(result.storyId, '1.1');
    assert.ok(result.specSections.length > 0);
  });

  it('creates verification request', () => {
    const request = createVerificationRequest(tempDir, {
      containerId: 'container-dev-1-1-abc',
      storyId: '1.1',
      proof: { git_diff: 'diff...', test_output: '3 passed' },
      citations: [{ file: 'specs/features.md', section: '§Auth', text: 'Users can login' }],
    });

    assert.ok(request.id.startsWith('verify-'));
    assert.equal(request.status, 'pending');
    assert.equal(request.story_id, '1.1');
  });

  it('submits verification result — all passed', () => {
    const request = createVerificationRequest(tempDir, {
      containerId: 'c1', storyId: '1.1',
      proof: {}, citations: [],
    });

    submitVerificationResult(tempDir, request.id, {
      allPassed: true,
      useCases: [
        { name: 'Login with valid credentials', passed: true },
        { name: 'Login shows error on invalid', passed: true },
      ],
      screenshots: ['login-success.png'],
      summary: 'All use cases verified',
    });

    const result = getVerificationResult(tempDir, request.id);
    assert.equal(result.status, 'passed');
    assert.equal(result.result.passed_count, 2);
    assert.equal(result.result.failed_count, 0);
  });

  it('submits verification result — some failed', () => {
    const request = createVerificationRequest(tempDir, {
      containerId: 'c1', storyId: '1.1', proof: {}, citations: [],
    });

    submitVerificationResult(tempDir, request.id, {
      allPassed: false,
      useCases: [
        { name: 'Login works', passed: true },
        { name: 'Password reset', passed: false, reason: 'Email not sent' },
      ],
    });

    const result = getVerificationResult(tempDir, request.id);
    assert.equal(result.status, 'failed');
    assert.equal(result.result.failed_count, 1);
  });

  it('evaluates: approve when all passed', () => {
    const request = { result: { all_passed: true, passed_count: 3, use_cases: [] } };
    const evaluation = evaluateVerification(request);
    assert.equal(evaluation.decision, 'approve');
  });

  it('evaluates: reject when some failed', () => {
    const request = {
      result: {
        all_passed: false, passed_count: 1, failed_count: 1,
        use_cases: [
          { name: 'A', passed: true },
          { name: 'B', passed: false },
        ],
      },
    };
    const evaluation = evaluateVerification(request);
    assert.equal(evaluation.decision, 'reject');
    assert.ok(evaluation.failed_cases.includes('B'));
  });

  it('evaluates: flag when all skipped', () => {
    const request = {
      result: {
        all_passed: false, passed_count: 0, failed_count: 0, skipped_count: 2,
        use_cases: [
          { name: 'A', passed: false, skipped: true },
          { name: 'B', passed: false, skipped: true },
        ],
      },
    };
    const evaluation = evaluateVerification(request);
    assert.equal(evaluation.decision, 'flag');
  });

  it('detects verification timeout', () => {
    const request = {
      created_at: new Date(Date.now() - 400000).toISOString(), // 400s ago
      status: 'pending',
    };

    const check = checkVerificationTimeout(request, 300000); // 5 min timeout
    assert.equal(check.timedOut, true);
  });

  it('no timeout when within limit', () => {
    const request = {
      created_at: new Date().toISOString(),
      status: 'pending',
    };

    const check = checkVerificationTimeout(request, 300000);
    assert.equal(check.timedOut, false);
  });
});
