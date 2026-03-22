import { spawn } from 'node:child_process';
import { WebSocket } from 'ws';

const GATEWAY_WS_URL = 'ws://127.0.0.1:18789';
const HEALTH_CHECK_TIMEOUT = 30_000;
const HEALTH_CHECK_INTERVAL = 500;

export async function startGateway(projectRoot) {
  // Start OpenClaw Gateway via Docker — no source modifications (NFR28)
  const gatewayToken = process.env.CLAWDBOT_GATEWAY_TOKEN || 'autokda-dev-token';

  const container = spawn('docker', [
    'run', '-d',
    '--name', 'autokda-gateway',
    '-p', '18789:18789',
    '-e', `CLAWDBOT_GATEWAY_TOKEN=${gatewayToken}`,
    '-v', `${projectRoot}:/home/clawdbot/workspace`,
    'adala-clawdbot:latest',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  let stdout = '';
  let stderr = '';

  container.stdout.on('data', chunk => { stdout += chunk; });
  container.stderr.on('data', chunk => { stderr += chunk; });

  return new Promise((resolve, reject) => {
    container.on('close', code => {
      if (code !== 0) {
        reject(new Error(`Gateway container failed to start (exit ${code}): ${stderr.trim()}`));
        return;
      }
      const containerId = stdout.trim().slice(0, 12);
      resolve({ containerId, url: GATEWAY_WS_URL });
    });
  });
}

export async function waitForGateway(url = GATEWAY_WS_URL, timeout = HEALTH_CHECK_TIMEOUT) {
  const deadline = Date.now() + timeout;

  while (Date.now() < deadline) {
    try {
      const connected = await checkWebSocket(url);
      if (connected) return true;
    } catch {
      // retry
    }
    await sleep(HEALTH_CHECK_INTERVAL);
  }

  throw new Error(`Gateway did not become available at ${url} within ${timeout}ms`);
}

function checkWebSocket(url) {
  return new Promise((resolve) => {
    const ws = new WebSocket(url);
    const timer = setTimeout(() => {
      ws.terminate();
      resolve(false);
    }, 2000);

    ws.on('open', () => {
      clearTimeout(timer);
      ws.close();
      resolve(true);
    });

    ws.on('error', () => {
      clearTimeout(timer);
      resolve(false);
    });
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function stopGateway() {
  return new Promise((resolve) => {
    const proc = spawn('docker', ['rm', '-f', 'autokda-gateway'], { stdio: 'ignore' });
    proc.on('close', () => resolve());
  });
}

export { GATEWAY_WS_URL };
