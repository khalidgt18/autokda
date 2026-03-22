import { existsSync, readFileSync, writeFileSync, renameSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

const DEFAULT_CONFIG = {
  github: { remote_url: '', auth_method: 'ssh', token: '' },
  anthropic: { api_key: '', model_default: 'claude-sonnet-4-20250514' },
  environments: {
    dev: { hosting: '', database: '', runtime: '', url: '' },
    prod: { hosting: '', domain: '', deployment_method: '' },
  },
  models: {
    architecture_tier: 'claude-opus-4-20250514',
    development_tier: 'claude-sonnet-4-20250514',
    validation_tier: 'claude-sonnet-4-20250514',
    budget_cap: null,
    budget_period: 'monthly',
  },
  system: {
    heartbeat_interval: 60,
    max_concurrent_containers: 8,
    verification_timeout: 300,
    blackboard_poll_interval: 5,
    yolo_auto_decide_timeout: 300,
    mode: 'supervised',
  },
};

export function getConfigPath(projectRoot) {
  return join(projectRoot, '.system', 'config.json');
}

export function readConfig(projectRoot) {
  const configPath = getConfigPath(projectRoot);
  if (!existsSync(configPath)) {
    return structuredClone(DEFAULT_CONFIG);
  }
  try {
    const raw = readFileSync(configPath, 'utf-8');
    return { ...structuredClone(DEFAULT_CONFIG), ...JSON.parse(raw) };
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

export function writeConfig(projectRoot, config) {
  const configPath = getConfigPath(projectRoot);
  const dir = dirname(configPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  // Atomic write: write to temp, then rename
  const tempPath = configPath + '.' + randomUUID().slice(0, 8) + '.tmp';
  writeFileSync(tempPath, JSON.stringify(config, null, 2), 'utf-8');
  renameSync(tempPath, configPath);
}

export function mergeConfig(projectRoot, partial) {
  const config = readConfig(projectRoot);
  deepMerge(config, partial);
  writeConfig(projectRoot, config);
  return config;
}

function deepMerge(target, source) {
  for (const key of Object.keys(source)) {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === 'object'
    ) {
      deepMerge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
}

export { DEFAULT_CONFIG };
