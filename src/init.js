import { resolve } from 'node:path';
import { scaffoldDirectories, ensureGitignore } from './lib/scaffold.js';
import { startGateway, waitForGateway, GATEWAY_WS_URL } from './lib/gateway.js';

const PROJECT_ROOT = resolve(import.meta.dirname, '..');

async function init() {
  console.log('[autokda] Initializing project...');

  // Step 1: Scaffold directories
  const created = scaffoldDirectories(PROJECT_ROOT);
  if (created.length > 0) {
    console.log(`[autokda] Created directories: ${created.join(', ')}`);
  } else {
    console.log('[autokda] All directories already exist.');
  }

  // Step 2: Ensure .gitignore
  const added = ensureGitignore(PROJECT_ROOT);
  if (added.length > 0) {
    console.log(`[autokda] Added to .gitignore: ${added.join(', ')}`);
  } else {
    console.log('[autokda] .gitignore already configured.');
  }

  // Step 3: Start OpenClaw Gateway
  console.log('[autokda] Starting OpenClaw Gateway...');
  try {
    const { containerId, url } = await startGateway(PROJECT_ROOT);
    console.log(`[autokda] Gateway container started: ${containerId}`);

    console.log(`[autokda] Waiting for Gateway at ${url}...`);
    await waitForGateway(url);
    console.log(`[autokda] Gateway is ready at ${url}`);
  } catch (err) {
    console.error(`[autokda] Gateway startup failed: ${err.message}`);
    process.exit(1);
  }

  console.log('[autokda] Initialization complete.');
}

init();
