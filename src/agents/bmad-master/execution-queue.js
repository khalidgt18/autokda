import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

export function createExecutionQueue(projectRoot) {
  const queuePath = getQueuePath(projectRoot);
  const dir = dirname(queuePath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const queue = { stories: [], updated_at: new Date().toISOString() };
  writeFileSync(queuePath, JSON.stringify(queue, null, 2), 'utf-8');
  return queue;
}

export function addToQueue(projectRoot, story) {
  const queue = readQueue(projectRoot);

  // Check for duplicates
  if (queue.stories.some(s => s.id === story.id)) return queue;

  queue.stories.push({
    id: story.id,
    epic: story.epic,
    title: story.title,
    branch: story.branch || `story/${story.id.replace('.', '-')}`,
    status: 'queued',
    priority: story.priority || 'normal',
    injected: story.injected || false,
    injected_from: story.injected_from || null,
    dependencies: story.dependencies || [],
    queued_at: new Date().toISOString(),
  });

  queue.updated_at = new Date().toISOString();
  saveQueue(projectRoot, queue);
  return queue;
}

export function getNextReady(projectRoot, maxConcurrent = 8) {
  const queue = readQueue(projectRoot);
  const activeCount = queue.stories.filter(s => s.status === 'active').length;

  if (activeCount >= maxConcurrent) return null;

  // Find first queued story whose dependencies are all completed
  const completed = new Set(
    queue.stories.filter(s => s.status === 'completed').map(s => s.id)
  );

  return queue.stories.find(s =>
    s.status === 'queued' &&
    s.dependencies.every(dep => completed.has(dep))
  ) || null;
}

export function getParallelReady(projectRoot, maxConcurrent = 8) {
  const queue = readQueue(projectRoot);
  const activeCount = queue.stories.filter(s => s.status === 'active').length;
  const slots = maxConcurrent - activeCount;
  if (slots <= 0) return [];

  const completed = new Set(
    queue.stories.filter(s => s.status === 'completed').map(s => s.id)
  );

  const ready = queue.stories.filter(s =>
    s.status === 'queued' &&
    s.dependencies.every(dep => completed.has(dep))
  );

  // Prioritize: injected HIGH > injected normal > normal
  ready.sort((a, b) => {
    if (a.injected && !b.injected) return -1;
    if (!a.injected && b.injected) return 1;
    if (a.priority === 'high' && b.priority !== 'high') return -1;
    if (a.priority !== 'high' && b.priority === 'high') return 1;
    return 0;
  });

  return ready.slice(0, slots);
}

export function updateStoryStatus(projectRoot, storyId, status, extra = {}) {
  const queue = readQueue(projectRoot);
  const story = queue.stories.find(s => s.id === storyId);
  if (!story) return null;

  story.status = status;
  Object.assign(story, extra);

  if (status === 'active') story.started_at = new Date().toISOString();
  if (status === 'completed') story.completed_at = new Date().toISOString();
  if (status === 'failed') story.failed_at = new Date().toISOString();

  queue.updated_at = new Date().toISOString();
  saveQueue(projectRoot, queue);
  return story;
}

export function readQueue(projectRoot) {
  const queuePath = getQueuePath(projectRoot);
  if (!existsSync(queuePath)) return createExecutionQueue(projectRoot);
  try { return JSON.parse(readFileSync(queuePath, 'utf-8')); }
  catch { return createExecutionQueue(projectRoot); }
}

function saveQueue(projectRoot, queue) {
  writeFileSync(getQueuePath(projectRoot), JSON.stringify(queue, null, 2), 'utf-8');
}

function getQueuePath(projectRoot) {
  return join(projectRoot, '.system', 'execution-queue.json');
}
