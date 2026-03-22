import { readQueue } from './execution-queue.js';
import { readWorkflowStatus } from './phase-orchestrator.js';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export function getProjectHealth(projectRoot) {
  const queue = readQueue(projectRoot);
  const workflow = readWorkflowStatus(projectRoot);

  const stories = queue.stories;
  const total = stories.length;
  const completed = stories.filter(s => s.status === 'completed').length;
  const active = stories.filter(s => s.status === 'active').length;
  const queued = stories.filter(s => s.status === 'queued').length;
  const failed = stories.filter(s => s.status === 'failed').length;
  const injected = stories.filter(s => s.injected).length;

  // Calculate velocity (stories completed per hour)
  const completedStories = stories.filter(s => s.completed_at && s.started_at);
  let avgDurationMs = 0;
  if (completedStories.length > 0) {
    const totalDuration = completedStories.reduce((sum, s) => {
      return sum + (new Date(s.completed_at) - new Date(s.started_at));
    }, 0);
    avgDurationMs = totalDuration / completedStories.length;
  }

  // Count container history for retry analysis
  const retryCount = countRetries(projectRoot);

  return {
    summary: {
      total_stories: total,
      completed,
      active,
      queued,
      failed,
      injected,
      completion_percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
    },
    velocity: {
      stories_completed: completed,
      avg_duration_ms: Math.round(avgDurationMs),
      avg_duration_human: formatDuration(avgDurationMs),
    },
    reliability: {
      retry_count: retryCount,
      failure_rate: total === 0 ? 0 : Math.round((failed / total) * 100),
    },
    current_phase: workflow.current_phase,
    phases: workflow.phases,
    updated_at: new Date().toISOString(),
  };
}

function countRetries(projectRoot) {
  const historyDir = join(projectRoot, '.system', 'containers', 'history');
  if (!existsSync(historyDir)) return 0;

  try {
    const dirs = readdirSync(historyDir);
    let retries = 0;
    const storyContainers = new Map();

    for (const dir of dirs) {
      const statePath = join(historyDir, dir, 'state.json');
      if (!existsSync(statePath)) continue;

      const state = JSON.parse(readFileSync(statePath, 'utf-8'));
      const key = `${state.persona}-${state.story_id}`;
      storyContainers.set(key, (storyContainers.get(key) || 0) + 1);
    }

    for (const count of storyContainers.values()) {
      if (count > 1) retries += count - 1;
    }

    return retries;
  } catch {
    return 0;
  }
}

function formatDuration(ms) {
  if (ms === 0) return 'N/A';
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  if (ms < 3600000) return `${Math.round(ms / 60000)}m`;
  return `${(ms / 3600000).toFixed(1)}h`;
}
