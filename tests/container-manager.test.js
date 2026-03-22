import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createContainerId, getContainerState, updateContainerState, freeContainer } from '../src/agents/bmad-master/container-manager.js';
import { mapPersona } from '../src/lib/persona-mapper.js';

describe('container-manager', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-container-'));
    mkdirSync(join(tempDir, '.system', 'containers', 'active'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'containers', 'history'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });
    mkdirSync(join(tempDir, '.bmad', 'personas'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('generates correct container IDs', () => {
    const id = createContainerId('dev', '2.1');
    assert.ok(id.startsWith('container-dev-2-1-'));
    assert.ok(id.length > 20);
  });

  it('generates unique container IDs', () => {
    const id1 = createContainerId('dev', '2.1');
    const id2 = createContainerId('dev', '2.1');
    assert.notEqual(id1, id2);
  });

  it('tracks container state in active directory', () => {
    const containerId = createContainerId('dev', '3.1');
    const stateDir = join(tempDir, '.system', 'containers', 'active', containerId);
    mkdirSync(stateDir, { recursive: true });

    const state = {
      id: containerId,
      persona: 'dev',
      story_id: '3.1',
      branch: 'story/3-1',
      status: 'running',
      started_at: new Date().toISOString(),
    };
    writeFileSync(join(stateDir, 'state.json'), JSON.stringify(state), 'utf-8');

    const read = getContainerState(tempDir, containerId);
    assert.equal(read.persona, 'dev');
    assert.equal(read.status, 'running');
    assert.equal(read.branch, 'story/3-1');
  });

  it('updates container state', () => {
    const containerId = 'test-container';
    const stateDir = join(tempDir, '.system', 'containers', 'active', containerId);
    mkdirSync(stateDir, { recursive: true });

    writeFileSync(join(stateDir, 'state.json'), JSON.stringify({ id: containerId, status: 'running' }), 'utf-8');

    updateContainerState(tempDir, containerId, { status: 'completed', tokens_used: 5000 });
    const state = getContainerState(tempDir, containerId);
    assert.equal(state.status, 'completed');
    assert.equal(state.tokens_used, 5000);
  });

  it('moves container to history on free', async () => {
    const containerId = 'test-free-container';
    const activeDir = join(tempDir, '.system', 'containers', 'active', containerId);
    mkdirSync(activeDir, { recursive: true });

    writeFileSync(join(activeDir, 'state.json'), JSON.stringify({ id: containerId, status: 'running' }), 'utf-8');
    writeFileSync(join(activeDir, 'SOUL.md'), '# Dev Agent\n');

    await freeContainer(tempDir, containerId);

    assert.ok(!existsSync(activeDir), 'Active dir should be removed');
    const historyDir = join(tempDir, '.system', 'containers', 'history', containerId);
    assert.ok(existsSync(historyDir), 'History dir should exist');

    const historyState = JSON.parse(readFileSync(join(historyDir, 'state.json'), 'utf-8'));
    assert.equal(historyState.status, 'terminated');
    assert.ok(historyState.terminated_at);
  });
});

describe('persona-mapper', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-persona-'));
    mkdirSync(join(tempDir, '.bmad', 'personas'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('generates default SOUL.md for known persona', () => {
    const soul = mapPersona(tempDir, 'dev');
    assert.ok(soul.includes('Senior Software Engineer'));
    assert.ok(soul.includes('Submit proof of completion'));
    assert.ok(soul.includes('assigned branch'));
  });

  it('converts .agent.yaml persona definition', () => {
    writeFileSync(join(tempDir, '.bmad', 'personas', 'dev.yaml'), [
      'role: "Elite Full-Stack Developer"',
      'style: "Direct, confident, implementation-focused"',
      'identity: "10 years of shipping products"',
    ].join('\n'));

    const soul = mapPersona(tempDir, 'dev');
    assert.ok(soul.includes('Elite Full-Stack Developer'));
    assert.ok(soul.includes('Direct, confident'));
  });

  it('generates default for unknown persona', () => {
    const soul = mapPersona(tempDir, 'custom-agent');
    assert.ok(soul.includes('custom-agent'));
    assert.ok(soul.includes('Critical Rules'));
  });
});
