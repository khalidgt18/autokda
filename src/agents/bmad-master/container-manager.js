import { spawn } from 'node:child_process';
import { existsSync, writeFileSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { mapPersona } from '../../lib/persona-mapper.js';
import { readConfig } from '../../lib/config-manager.js';

export function createContainerId(persona, storyId) {
  const ts = Date.now().toString(36);
  const rand = randomUUID().slice(0, 4);
  return `container-${persona}-${storyId.replace('.', '-')}-${ts}-${rand}`;
}

export async function spinUpContainer(projectRoot, { persona, storyId, branch, storyFile, architectureFile }) {
  const containerId = createContainerId(persona, storyId);
  const config = readConfig(projectRoot);

  // Map persona to SOUL.md
  const soulMd = mapPersona(projectRoot, persona);

  // Determine model tier based on persona
  const modelTier = getModelTier(persona, config);

  // Create container workspace directory
  const workspaceDir = join(projectRoot, '.system', 'containers', 'active', containerId);
  mkdirSync(workspaceDir, { recursive: true });

  // Write SOUL.md to workspace
  writeFileSync(join(workspaceDir, 'SOUL.md'), soulMd, 'utf-8');

  // Write container state
  const state = {
    id: containerId,
    persona,
    story_id: storyId,
    branch,
    model_tier: modelTier,
    status: 'starting',
    started_at: new Date().toISOString(),
    tokens_used: 0,
    checkpoint: null,
  };

  writeFileSync(join(workspaceDir, 'state.json'), JSON.stringify(state, null, 2), 'utf-8');

  // Start Docker container
  const gatewayToken = process.env.CLAWDBOT_GATEWAY_TOKEN || 'autokda-dev-token';
  const anthropicKey = config.anthropic?.api_key || process.env.ANTHROPIC_API_KEY || '';

  try {
    const dockerId = await startDockerContainer(containerId, {
      projectRoot,
      workspaceDir,
      branch,
      gatewayToken,
      anthropicKey,
      modelTier,
    });

    state.status = 'running';
    state.docker_id = dockerId;
    writeFileSync(join(workspaceDir, 'state.json'), JSON.stringify(state, null, 2), 'utf-8');

    return { containerId, state, workspaceDir };
  } catch (err) {
    state.status = 'failed';
    state.error = err.message;
    writeFileSync(join(workspaceDir, 'state.json'), JSON.stringify(state, null, 2), 'utf-8');
    throw err;
  }
}

function startDockerContainer(containerId, { projectRoot, workspaceDir, branch, gatewayToken, anthropicKey, modelTier }) {
  const envArgs = [
    '-e', `CLAWDBOT_GATEWAY_TOKEN=${gatewayToken}`,
    '-e', `STORY_BRANCH=${branch}`,
  ];

  // Inject Anthropic API key securely — never log this value
  if (anthropicKey) {
    envArgs.push('-e', `ANTHROPIC_API_KEY=${anthropicKey}`);
  }
  if (modelTier) {
    envArgs.push('-e', `ANTHROPIC_MODEL=${modelTier}`);
  }

  return new Promise((resolve, reject) => {
    const proc = spawn('docker', [
      'run', '-d',
      '--name', containerId,
      ...envArgs,
      '-v', `${projectRoot}:/home/clawdbot/project:rw`,
      '-v', `${workspaceDir}/SOUL.md:/home/clawdbot/.openclaw/SOUL.md:ro`,
      '--network', 'host',
      'adala-clawdbot:latest',
    ], { stdio: ['ignore', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', chunk => { stdout += chunk; });
    proc.stderr.on('data', chunk => { stderr += chunk; });

    proc.on('close', code => {
      if (code !== 0) {
        reject(new Error(`Container ${containerId} failed to start: ${stderr.trim()}`));
        return;
      }
      resolve(stdout.trim().slice(0, 12));
    });
  });
}

function getModelTier(persona, config) {
  const tiers = {
    analyst: config.models?.architecture_tier || 'opus',
    architect: config.models?.architecture_tier || 'opus',
    pm: config.models?.architecture_tier || 'opus',
    sm: config.models?.development_tier || 'sonnet',
    dev: config.models?.development_tier || 'sonnet',
    'qa-verifier': config.models?.validation_tier || 'sonnet',
    devops: config.models?.development_tier || 'sonnet',
    'tech-writer': config.models?.validation_tier || 'sonnet',
    'ux-designer': config.models?.development_tier || 'sonnet',
  };
  return tiers[persona] || 'sonnet';
}

export function getContainerState(projectRoot, containerId) {
  const statePath = join(projectRoot, '.system', 'containers', 'active', containerId, 'state.json');
  if (!existsSync(statePath)) return null;
  return JSON.parse(readFileSync(statePath, 'utf-8'));
}

export function updateContainerState(projectRoot, containerId, updates) {
  const statePath = join(projectRoot, '.system', 'containers', 'active', containerId, 'state.json');
  const state = JSON.parse(readFileSync(statePath, 'utf-8'));
  Object.assign(state, updates);
  writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf-8');
  return state;
}

export async function freeContainer(projectRoot, containerId) {
  // Move from active to history
  const activePath = join(projectRoot, '.system', 'containers', 'active', containerId);
  const historyPath = join(projectRoot, '.system', 'containers', 'history', containerId);

  if (existsSync(activePath)) {
    const state = getContainerState(projectRoot, containerId);
    if (state) {
      state.status = 'terminated';
      state.terminated_at = new Date().toISOString();
      mkdirSync(historyPath, { recursive: true });
      writeFileSync(join(historyPath, 'state.json'), JSON.stringify(state, null, 2), 'utf-8');
      // Copy SOUL.md for historical reference
      const soulPath = join(activePath, 'SOUL.md');
      if (existsSync(soulPath)) {
        writeFileSync(join(historyPath, 'SOUL.md'), readFileSync(soulPath, 'utf-8'));
      }
    }
    rmSync(activePath, { recursive: true, force: true });
  }

  // Stop Docker container
  return new Promise(resolve => {
    const proc = spawn('docker', ['rm', '-f', containerId], { stdio: 'ignore' });
    proc.on('close', () => resolve());
  });
}

export { getModelTier };
