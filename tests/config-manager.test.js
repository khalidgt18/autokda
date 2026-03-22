import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { readConfig, writeConfig, mergeConfig, DEFAULT_CONFIG } from '../src/lib/config-manager.js';

describe('config-manager', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-config-'));
    mkdirSync(join(tempDir, '.system'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('returns default config when no config.json exists', () => {
    const config = readConfig(tempDir);
    assert.ok(config.models.architecture_tier.includes('opus'));
    assert.equal(config.system.heartbeat_interval, 60);
    assert.equal(config.environments.dev.hosting, '');
  });

  it('writes and reads config atomically', () => {
    const config = { ...DEFAULT_CONFIG, github: { remote_url: 'git@github.com:test/repo.git', auth_method: 'ssh', token: '' } };
    writeConfig(tempDir, config);

    const read = readConfig(tempDir);
    assert.equal(read.github.remote_url, 'git@github.com:test/repo.git');
  });

  it('merges partial config without losing existing values', () => {
    writeConfig(tempDir, DEFAULT_CONFIG);

    mergeConfig(tempDir, {
      environments: { dev: { hosting: 'local', database: 'postgres', runtime: 'node' } },
    });

    const config = readConfig(tempDir);
    assert.equal(config.environments.dev.hosting, 'local');
    assert.equal(config.environments.dev.database, 'postgres');
    assert.equal(config.environments.dev.runtime, 'node');
    // prod should still be default (empty)
    assert.equal(config.environments.prod.hosting, '');
    // models should be untouched
    assert.ok(config.models.architecture_tier.includes('opus'));
  });

  it('persists partial responses (dev answered, prod pending)', () => {
    mergeConfig(tempDir, {
      environments: { dev: { hosting: 'aws', database: 'rds', runtime: 'node' } },
    });

    const config = readConfig(tempDir);
    assert.equal(config.environments.dev.hosting, 'aws');
    assert.equal(config.environments.prod.hosting, '');
  });

  it('handles missing .system directory gracefully', () => {
    rmSync(join(tempDir, '.system'), { recursive: true, force: true });

    writeConfig(tempDir, DEFAULT_CONFIG);
    assert.ok(existsSync(join(tempDir, '.system', 'config.json')));
  });
});
