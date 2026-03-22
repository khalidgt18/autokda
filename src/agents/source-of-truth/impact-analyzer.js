import { readdirSync, readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';

export function analyzeImpact(projectRoot, changes) {
  const affectedStories = findAffectedStories(projectRoot, changes);
  const affectedArchSections = findAffectedArchSections(changes);

  const report = {
    id: `impact-${randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    changes: changes.map(c => ({
      file: c.file,
      type: c.type,
      sections_changed: c.sections_changed,
    })),
    affected_stories: affectedStories,
    affected_architecture_sections: affectedArchSections,
    recommended_actions: generateRecommendations(changes, affectedStories),
  };

  // Persist to change log
  appendChangeLog(projectRoot, report);

  return report;
}

function findAffectedStories(projectRoot, changes) {
  const storiesDir = join(projectRoot, 'docs', 'stories');
  if (!existsSync(storiesDir)) return [];

  const affected = [];
  const changedFiles = new Set(changes.map(c => c.file));

  try {
    const storyFiles = readdirSync(storiesDir).filter(f => f.endsWith('.story.md'));
    for (const file of storyFiles) {
      const content = readFileSync(join(storiesDir, file), 'utf-8');
      // Check if story references any changed spec file
      for (const changedFile of changedFiles) {
        if (content.includes(changedFile)) {
          const storyId = file.replace('.story.md', '');
          affected.push(storyId);
          break;
        }
      }
    }
  } catch {
    // stories dir might not have files yet
  }

  return affected;
}

function findAffectedArchSections(changes) {
  const sections = new Set();
  for (const change of changes) {
    for (const section of change.sections_changed) {
      // Map spec sections to likely architecture areas
      const lower = section.toLowerCase();
      if (lower.includes('data') || lower.includes('database')) sections.add('Data Layer');
      if (lower.includes('auth') || lower.includes('security')) sections.add('Security Architecture');
      if (lower.includes('api') || lower.includes('endpoint')) sections.add('API Design');
      if (lower.includes('compliance') || lower.includes('gdpr')) sections.add('Compliance Architecture');
      if (lower.includes('payment') || lower.includes('checkout')) sections.add('Checkout Flow');
    }
  }
  return [...sections];
}

function generateRecommendations(changes, affectedStories) {
  const recommendations = [];

  for (const change of changes) {
    if (change.type === 'added') {
      recommendations.push({
        action: 'analyze_new_spec',
        reason: `New spec file ${change.file} — may require new stories`,
      });
    } else if (change.type === 'modified') {
      recommendations.push({
        action: 'review_stories',
        reason: `Spec ${change.file} modified — check affected stories for alignment`,
      });
    } else if (change.type === 'deleted') {
      recommendations.push({
        action: 'obsolete_stories',
        reason: `Spec ${change.file} deleted — affected stories may need to be obsoleted`,
      });
    }
  }

  for (const story of affectedStories) {
    recommendations.push({
      action: 'notify_container',
      story,
      reason: `Story ${story} references changed spec — notify if container is active`,
    });
  }

  return recommendations;
}

function appendChangeLog(projectRoot, report) {
  const logPath = join(projectRoot, '.system', 'change-log.json');
  const dir = dirname(logPath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  let log = [];
  if (existsSync(logPath)) {
    try { log = JSON.parse(readFileSync(logPath, 'utf-8')); } catch { log = []; }
  }

  log.push(report);
  writeFileSync(logPath, JSON.stringify(log, null, 2), 'utf-8');
}
