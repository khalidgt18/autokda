import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { addToQueue } from './execution-queue.js';

export function processDeltaFromImpactReport(projectRoot, impactReport) {
  const results = {
    created: [],
    modified: [],
    obsoleted: [],
  };

  for (const action of impactReport.recommended_actions) {
    switch (action.action) {
      case 'create_story':
      case 'analyze_new_spec': {
        const story = createDeltaStory(projectRoot, {
          reason: action.reason,
          impactId: impactReport.id,
          changedFiles: impactReport.changes.map(c => c.file),
        });
        results.created.push(story);
        break;
      }
      case 'review_stories': {
        for (const storyId of impactReport.affected_stories) {
          results.modified.push({ storyId, reason: action.reason });
        }
        break;
      }
      case 'obsolete_stories': {
        for (const storyId of impactReport.affected_stories) {
          const obsoleted = obsoleteStory(projectRoot, storyId, action.reason);
          if (obsoleted) results.obsoleted.push(obsoleted);
        }
        break;
      }
    }
  }

  return results;
}

function createDeltaStory(projectRoot, { reason, impactId, changedFiles }) {
  const id = `delta-${randomUUID().slice(0, 6)}`;
  const storyId = `injected.${id}`;

  const storyContent = `---
id: "${storyId}"
status: "ready-for-dev"
injected: true
injected_from: "${impactId}"
spec_sections: ${JSON.stringify(changedFiles)}
---

# Story ${storyId}: ${reason}

Status: ready-for-dev

## Story

As the system,
I want to address the specification change: ${reason},
so that the implementation stays aligned with the source of truth.

## Acceptance Criteria

**Given** the specification has changed
**When** this story is implemented
**Then** the codebase reflects the updated spec requirements
**And** relevant tests pass
**And** QA Verifier validates against the new spec content
`;

  const storiesDir = join(projectRoot, 'docs', 'stories');
  if (!existsSync(storiesDir)) mkdirSync(storiesDir, { recursive: true });
  writeFileSync(join(storiesDir, `${storyId}.story.md`), storyContent, 'utf-8');

  // Add to execution queue
  addToQueue(projectRoot, {
    id: storyId,
    epic: 'injected',
    title: reason,
    injected: true,
    injected_from: impactId,
    priority: 'high',
    dependencies: [],
  });

  return { id: storyId, reason, impactId };
}

function obsoleteStory(projectRoot, storyId, reason) {
  const storyPath = join(projectRoot, 'docs', 'stories', `${storyId}.story.md`);
  if (!existsSync(storyPath)) return null;

  const content = readFileSync(storyPath, 'utf-8');
  const updated = content
    .replace(/status:\s*"[^"]*"/, 'status: "obsolete"')
    .replace(/Status:\s*\S+/, 'Status: obsolete');

  const obsoleteNote = `\n\n## Obsoleted\n\nReason: ${reason}\nObsoleted at: ${new Date().toISOString()}\n`;

  writeFileSync(storyPath, updated + obsoleteNote, 'utf-8');
  return { storyId, reason };
}

export { createDeltaStory, obsoleteStory };
