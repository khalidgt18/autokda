import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { scanSpecs, checkEnvironmentConfig, checkReadiness, runWizard } from '../src/lib/wizard.js';

describe('scanSpecs', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-wizard-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'solicitations'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('reports empty when /specs/ has no .md files', () => {
    const result = scanSpecs(tempDir);
    assert.equal(result.empty, true);
    assert.equal(result.count, 0);
  });

  it('reports populated when /specs/ has .md files', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision');
    writeFileSync(join(tempDir, 'specs', 'compliance.md'), '# Compliance');

    const result = scanSpecs(tempDir);
    assert.equal(result.empty, false);
    assert.equal(result.count, 2);
  });

  it('scans recursively', () => {
    mkdirSync(join(tempDir, 'specs', 'legal'), { recursive: true });
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision');
    writeFileSync(join(tempDir, 'specs', 'legal', 'gdpr.md'), '# GDPR');

    const result = scanSpecs(tempDir);
    assert.equal(result.count, 2);
  });
});

describe('checkEnvironmentConfig', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-wizard-'));
    mkdirSync(join(tempDir, '.system'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('reports both absent when no config.json', () => {
    const result = checkEnvironmentConfig(tempDir);
    assert.equal(result.devConfigReady, false);
    assert.equal(result.prodConfigReady, false);
  });

  it('reports dev ready when all dev fields present', () => {
    writeFileSync(join(tempDir, '.system', 'config.json'), JSON.stringify({
      dev: { hosting: 'local', database: 'postgres', runtime: 'node' },
    }));

    const result = checkEnvironmentConfig(tempDir);
    assert.equal(result.devConfigReady, true);
    assert.equal(result.prodConfigReady, false);
  });

  it('reports both ready when all fields present', () => {
    writeFileSync(join(tempDir, '.system', 'config.json'), JSON.stringify({
      dev: { hosting: 'local', database: 'postgres', runtime: 'node' },
      prod: { hosting: 'aws', domain: 'app.example.com', deploymentMethod: 'docker' },
    }));

    const result = checkEnvironmentConfig(tempDir);
    assert.equal(result.devConfigReady, true);
    assert.equal(result.prodConfigReady, true);
  });
});

describe('checkReadiness', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-wizard-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('not ready when specs empty and no config', () => {
    const result = checkReadiness(tempDir);
    assert.equal(result.ready, false);
    assert.equal(result.specsReady, false);
  });

  it('ready when specs present and full config', () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision');
    writeFileSync(join(tempDir, '.system', 'config.json'), JSON.stringify({
      dev: { hosting: 'local', database: 'postgres', runtime: 'node' },
      prod: { hosting: 'aws', domain: 'app.example.com', deploymentMethod: 'docker' },
    }));

    const result = checkReadiness(tempDir);
    assert.equal(result.ready, true);
  });
});

describe('runWizard', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-wizard-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'solicitations'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('creates solicitations for all missing items', async () => {
    const { readiness, solicitations } = await runWizard(tempDir);

    assert.equal(readiness.ready, false);
    assert.equal(solicitations.length, 3); // specs, dev config, prod config

    const pendingPath = join(tempDir, '.system', 'solicitations', 'pending.json');
    assert.ok(existsSync(pendingPath));

    const pending = JSON.parse(readFileSync(pendingPath, 'utf-8'));
    assert.equal(pending.length, 3);
    assert.ok(pending[0].question.includes('No specification files'));
    assert.equal(pending[0].priority, 'HIGH');
    assert.equal(pending[0].agent, 'source-of-truth');
  });

  it('creates no solicitations when everything is ready', async () => {
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision');
    writeFileSync(join(tempDir, '.system', 'config.json'), JSON.stringify({
      dev: { hosting: 'local', database: 'postgres', runtime: 'node' },
      prod: { hosting: 'aws', domain: 'app.example.com', deploymentMethod: 'docker' },
    }));

    const { readiness, solicitations } = await runWizard(tempDir);

    assert.equal(readiness.ready, true);
    assert.equal(solicitations.length, 0);
  });
});
