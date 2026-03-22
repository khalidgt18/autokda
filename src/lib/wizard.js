import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createSolicitation } from './solicitations.js';

export function scanSpecs(projectRoot) {
  const specsDir = join(projectRoot, 'specs');
  if (!existsSync(specsDir)) {
    return { files: [], count: 0, empty: true };
  }

  const files = scanMarkdownFiles(specsDir);
  return { files, count: files.length, empty: files.length === 0 };
}

function scanMarkdownFiles(dir) {
  const results = [];
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        results.push(...scanMarkdownFiles(fullPath));
      } else if (extname(entry.name) === '.md') {
        results.push(fullPath);
      }
    }
  } catch {
    // dir doesn't exist or not readable
  }
  return results;
}

export function checkEnvironmentConfig(projectRoot) {
  const configPath = join(projectRoot, '.system', 'config.json');

  if (!existsSync(configPath)) {
    return { devConfigReady: false, prodConfigReady: false, config: null };
  }

  try {
    const config = JSON.parse(readFileSync(configPath, 'utf-8'));

    const devConfigReady = !!(
      config.dev &&
      config.dev.hosting &&
      config.dev.database &&
      config.dev.runtime
    );

    const prodConfigReady = !!(
      config.prod &&
      config.prod.hosting &&
      config.prod.domain &&
      config.prod.deploymentMethod
    );

    return { devConfigReady, prodConfigReady, config };
  } catch {
    return { devConfigReady: false, prodConfigReady: false, config: null };
  }
}

export function checkReadiness(projectRoot) {
  const specs = scanSpecs(projectRoot);
  const env = checkEnvironmentConfig(projectRoot);

  return {
    specsReady: !specs.empty,
    devConfigReady: env.devConfigReady,
    prodConfigReady: env.prodConfigReady,
    ready: !specs.empty && env.devConfigReady && env.prodConfigReady,
    details: { specs, env },
  };
}

export async function runWizard(projectRoot) {
  const readiness = checkReadiness(projectRoot);
  const solicitations = [];

  if (!readiness.specsReady) {
    solicitations.push(
      createSolicitation(projectRoot, {
        agent: 'source-of-truth',
        question: 'No specification files found in /specs/. Please add at least one .md file describing your project.',
        priority: 'HIGH',
        context: 'The system cannot begin the BMAD pipeline without specification files.',
      })
    );
  }

  if (!readiness.devConfigReady) {
    solicitations.push(
      createSolicitation(projectRoot, {
        agent: 'source-of-truth',
        question: 'Dev environment configuration is missing. Please provide: hosting platform, database type, and runtime.',
        priority: 'HIGH',
        context: 'Required fields: hosting, database, runtime. Configure via the Config tab or respond here.',
      })
    );
  }

  if (!readiness.prodConfigReady) {
    solicitations.push(
      createSolicitation(projectRoot, {
        agent: 'source-of-truth',
        question: 'Prod environment configuration is missing. Please provide: hosting platform, domain, and deployment method.',
        priority: 'HIGH',
        context: 'Required fields: hosting, domain, deploymentMethod. Configure via the Config tab or respond here.',
      })
    );
  }

  return { readiness, solicitations };
}
