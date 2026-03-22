import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const REQUIRED_DIRS = [
  'specs',
  'docs',
  'docs/stories',
  'docs/epics',
  'src',
  'tests',
  '.bmad/personas',
  '.openclaw',
  '.openclaw/configs',
  '.openclaw/pipelines',
  '.system',
  '.system/blackboard',
  '.system/containers/active',
  '.system/containers/history',
  '.system/evidence',
  '.system/solicitations',
  '.system/state',
];

const GITIGNORE_ENTRIES = [
  '.system/',
  'node_modules/',
];

export function scaffoldDirectories(projectRoot) {
  const created = [];
  for (const dir of REQUIRED_DIRS) {
    const fullPath = join(projectRoot, dir);
    if (!existsSync(fullPath)) {
      mkdirSync(fullPath, { recursive: true });
      created.push(dir);
    }
  }
  return created;
}

export function ensureGitignore(projectRoot) {
  const gitignorePath = join(projectRoot, '.gitignore');
  let content = '';

  if (existsSync(gitignorePath)) {
    content = readFileSync(gitignorePath, 'utf-8');
  }

  const lines = content.split('\n');
  const added = [];

  for (const entry of GITIGNORE_ENTRIES) {
    if (!lines.some(line => line.trim() === entry)) {
      added.push(entry);
    }
  }

  if (added.length > 0) {
    const separator = content.length > 0 && !content.endsWith('\n') ? '\n' : '';
    const newContent = content + separator + added.join('\n') + '\n';
    writeFileSync(gitignorePath, newContent, 'utf-8');
  }

  return added;
}

export { REQUIRED_DIRS, GITIGNORE_ENTRIES };
