import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { scaffoldDirectories, ensureGitignore, REQUIRED_DIRS } from '../src/lib/scaffold.js';

describe('scaffoldDirectories', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-test-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates all required directories on fresh init', () => {
    const created = scaffoldDirectories(tempDir);

    for (const dir of REQUIRED_DIRS) {
      const fullPath = join(tempDir, dir);
      assert.ok(existsSync(fullPath), `Directory ${dir} should exist`);
    }

    assert.equal(created.length, REQUIRED_DIRS.length);
  });

  it('is idempotent — no errors on existing dirs', () => {
    scaffoldDirectories(tempDir);
    const created = scaffoldDirectories(tempDir);

    assert.equal(created.length, 0, 'No directories should be created on second run');

    for (const dir of REQUIRED_DIRS) {
      assert.ok(existsSync(join(tempDir, dir)), `Directory ${dir} should still exist`);
    }
  });
});

describe('ensureGitignore', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-test-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates .gitignore with required entries when missing', () => {
    const added = ensureGitignore(tempDir);

    const content = readFileSync(join(tempDir, '.gitignore'), 'utf-8');
    assert.ok(content.includes('.system/'), '.gitignore should contain .system/');
    assert.ok(content.includes('node_modules/'), '.gitignore should contain node_modules/');
    assert.ok(added.length > 0);
  });

  it('preserves existing content and adds missing entries', () => {
    const gitignorePath = join(tempDir, '.gitignore');
    const existing = '*.log\n.env\n';
    writeFileSync(gitignorePath, existing);

    ensureGitignore(tempDir);

    const content = readFileSync(gitignorePath, 'utf-8');
    assert.ok(content.includes('*.log'), 'Should preserve existing entries');
    assert.ok(content.includes('.env'), 'Should preserve existing entries');
    assert.ok(content.includes('.system/'), 'Should add .system/');
  });

  it('does not duplicate entries on re-run', () => {
    ensureGitignore(tempDir);
    const added = ensureGitignore(tempDir);

    assert.equal(added.length, 0, 'No entries should be added on second run');

    const content = readFileSync(join(tempDir, '.gitignore'), 'utf-8');
    const occurrences = content.split('.system/').length - 1;
    assert.equal(occurrences, 1, '.system/ should appear exactly once');
  });
});
