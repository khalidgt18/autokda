import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function execGit(projectRoot, args) {
  return new Promise((resolve, reject) => {
    const proc = spawn('git', args, {
      cwd: projectRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', chunk => { stdout += chunk; });
    proc.stderr.on('data', chunk => { stderr += chunk; });

    proc.on('close', code => {
      if (code !== 0) reject(new Error(`git ${args.join(' ')} failed: ${stderr.trim()}`));
      else resolve(stdout.trim());
    });
  });
}

export async function createBranch(projectRoot, branchName) {
  await execGit(projectRoot, ['checkout', '-b', branchName]);
  return branchName;
}

export async function switchBranch(projectRoot, branchName) {
  await execGit(projectRoot, ['checkout', branchName]);
}

export async function commitAll(projectRoot, message) {
  await execGit(projectRoot, ['add', '-A']);
  await execGit(projectRoot, ['commit', '-m', message]);
}

export async function pushBranch(projectRoot, branchName) {
  await execGit(projectRoot, ['push', '-u', 'origin', branchName]);
}

export async function createPR(projectRoot, { base, head, title, body }) {
  return new Promise((resolve, reject) => {
    const proc = spawn('gh', [
      'pr', 'create',
      '--base', base || 'main',
      '--head', head,
      '--title', title,
      '--body', body || '',
    ], {
      cwd: projectRoot,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', chunk => { stdout += chunk; });
    proc.stderr.on('data', chunk => { stderr += chunk; });

    proc.on('close', code => {
      if (code !== 0) reject(new Error(`gh pr create failed: ${stderr.trim()}`));
      else resolve(stdout.trim());
    });
  });
}

export async function getCurrentBranch(projectRoot) {
  return execGit(projectRoot, ['branch', '--show-current']);
}

export async function getBranchDiff(projectRoot, branch) {
  try {
    return await execGit(projectRoot, ['diff', 'main...' + branch, '--stat']);
  } catch {
    return '';
  }
}

export async function checkMergeConflicts(projectRoot, branch) {
  try {
    await execGit(projectRoot, ['merge', '--no-commit', '--no-ff', branch]);
    await execGit(projectRoot, ['merge', '--abort']);
    return { hasConflicts: false };
  } catch {
    try { await execGit(projectRoot, ['merge', '--abort']); } catch { /* ignore */ }
    return { hasConflicts: true, branch };
  }
}

export function generateBranchName(storyId) {
  return `story/${storyId.replace('.', '-')}`;
}

export function ensureGitignoreEntries(projectRoot, entries) {
  const gitignorePath = join(projectRoot, '.gitignore');
  let content = existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf-8') : '';
  const lines = content.split('\n');
  const added = [];

  for (const entry of entries) {
    if (!lines.some(l => l.trim() === entry)) {
      added.push(entry);
    }
  }

  if (added.length > 0) {
    const sep = content.length > 0 && !content.endsWith('\n') ? '\n' : '';
    writeFileSync(gitignorePath, content + sep + added.join('\n') + '\n', 'utf-8');
  }

  return added;
}
