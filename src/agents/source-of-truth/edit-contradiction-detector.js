import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { checkContradiction } from './contradiction-guard.js';

export function checkDirectEditContradictions(projectRoot, changes) {
  const contradictions = [];

  for (const change of changes) {
    if (change.type !== 'modified' && change.type !== 'added') continue;

    // Get the new content
    const filePath = join(projectRoot, change.file);
    if (!existsSync(filePath)) continue;

    const content = readFileSync(filePath, 'utf-8');

    // Extract key statements from changed sections
    const statements = extractKeyStatements(content);

    for (const statement of statements) {
      const result = checkContradiction(projectRoot, {
        proposedContent: statement,
        targetFile: change.file,
        targetSection: '',
      });

      if (result.hasContradiction) {
        contradictions.push({
          edited_file: change.file,
          edited_content: statement,
          conflicts: result.citations,
        });
      }
    }
  }

  return contradictions;
}

function extractKeyStatements(content) {
  const lines = content.split('\n');
  const statements = [];

  for (const line of lines) {
    const trimmed = line.trim();
    // Skip headings, empty lines, and very short lines
    if (!trimmed || trimmed.startsWith('#') || trimmed.length < 20) continue;
    // Skip list markers only
    if (trimmed.startsWith('-') && trimmed.length < 30) continue;
    statements.push(trimmed);
  }

  // Cap at 20 statements to avoid excessive checking
  return statements.slice(0, 20);
}

export function raiseContradictionConcern(projectRoot, contradiction) {
  const concernsPath = join(projectRoot, '.system', 'blackboard', 'concerns.json');
  const dir = dirname(concernsPath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  let data = { concerns: [] };
  if (existsSync(concernsPath)) {
    try { data = JSON.parse(readFileSync(concernsPath, 'utf-8')); } catch { data = { concerns: [] }; }
  }

  const conflict = contradiction.conflicts[0];
  const concern = {
    id: `C-${randomUUID().slice(0, 6)}`,
    priority: 'HIGH',
    status: 'open',
    title: `Direct edit contradiction: ${contradiction.edited_file} vs ${conflict.existing_file}`,
    created: new Date().toISOString(),
    positions: [
      {
        agent: 'source-of-truth',
        posted: new Date().toISOString(),
        position: `Direct edit to ${contradiction.edited_file} says: "${contradiction.edited_content.slice(0, 200)}" but ${conflict.existing_file} ${conflict.existing_section} says: "${conflict.existing_text.slice(0, 200)}"`,
        evidence: [],
      },
    ],
    lifecycle_log: [
      { from: 'new', to: 'open', at: new Date().toISOString() },
    ],
  };

  data.concerns.push(concern);
  writeFileSync(concernsPath, JSON.stringify(data, null, 2), 'utf-8');

  return concern;
}

export function logContradictionResolution(projectRoot, { oldContent, newContent, winner, reasoning }) {
  const archivePath = join(projectRoot, '.system', 'blackboard', 'resolved-archive.json');
  const dir = dirname(archivePath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  let archive = { resolved: [] };
  if (existsSync(archivePath)) {
    try { archive = JSON.parse(readFileSync(archivePath, 'utf-8')); } catch { archive = { resolved: [] }; }
  }

  archive.resolved.push({
    id: `res-${randomUUID().slice(0, 8)}`,
    type: 'contradiction_resolution',
    old_content: oldContent,
    new_content: newContent,
    winner,
    reasoning,
    resolved_at: new Date().toISOString(),
  });

  writeFileSync(archivePath, JSON.stringify(archive, null, 2), 'utf-8');
}
