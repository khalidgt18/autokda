import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

// BMAD-to-Lobster Translator: Converts story Markdown to Lobster pipeline YAML
// Deterministic — no LLM involved

export function translateStoryToPipeline(projectRoot, storyFile) {
  const storyPath = join(projectRoot, 'docs', 'stories', storyFile);
  if (!existsSync(storyPath)) return null;

  const content = readFileSync(storyPath, 'utf-8');
  const frontmatter = parseFrontmatter(content);

  if (!frontmatter.id) return null;

  const storyId = frontmatter.id;
  const branch = frontmatter.branch || `story/${storyId.replace('.', '-')}`;
  const dependencies = frontmatter.dependencies || [];
  const persona = frontmatter.persona || 'dev';

  const pipeline = {
    name: `pipeline-${storyId}`,
    story_id: storyId,
    branch,
    steps: [
      {
        name: 'assign-dev',
        action: 'agent-send',
        agent: persona,
        params: { story_file: storyFile, branch },
        timeout: 3600,
      },
      {
        name: 'await-proof',
        action: 'wait-for-event',
        event: `proof.submitted.${storyId}`,
        timeout: 7200,
      },
      {
        name: 'request-citations',
        action: 'llm-task',
        prompt: `Request spec citations for story ${storyId}`,
        timeout: 60,
      },
      {
        name: 'qa-verify',
        action: 'agent-send',
        agent: 'qa-verifier',
        params: { story_id: storyId, branch },
        timeout: 300,
      },
      {
        name: 'await-verification',
        action: 'wait-for-event',
        event: `verification.complete.${storyId}`,
        timeout: 600,
      },
      {
        name: 'evaluate-result',
        action: 'conditional',
        condition: `verification.${storyId}.passed`,
        on_true: 'create-pr',
        on_false: 'retry-dev',
      },
      {
        name: 'create-pr',
        action: 'tool-call',
        tool: 'bash',
        command: `gh pr create --base main --head ${branch} --title "Story ${storyId}" --body "Automated PR from AutoKDA"`,
      },
      {
        name: 'retry-dev',
        action: 'goto',
        target: 'assign-dev',
        max_retries: 3,
      },
      {
        name: 'update-status',
        action: 'tool-call',
        tool: 'write',
        params: { status: 'completed', story_id: storyId },
      },
    ],
    dependencies,
    created_at: new Date().toISOString(),
  };

  return pipeline;
}

export function writePipeline(projectRoot, pipeline) {
  const pipelinePath = join(projectRoot, '.openclaw', 'pipelines', `${pipeline.name}.lobster`);
  const dir = dirname(pipelinePath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  // Write as JSON (Lobster can parse JSON pipelines)
  writeFileSync(pipelinePath, JSON.stringify(pipeline, null, 2), 'utf-8');
  return pipelinePath;
}

export function translateAllStories(projectRoot) {
  const storiesDir = join(projectRoot, 'docs', 'stories');
  if (!existsSync(storiesDir)) return [];

  const storyFiles = readdirSync(storiesDir).filter(f => f.endsWith('.story.md'));
  const pipelines = [];

  for (const file of storyFiles) {
    const pipeline = translateStoryToPipeline(projectRoot, file);
    if (pipeline) {
      writePipeline(projectRoot, pipeline);
      pipelines.push(pipeline);
    }
  }

  return pipelines;
}

export function regeneratePipeline(projectRoot, storyId) {
  const storiesDir = join(projectRoot, 'docs', 'stories');
  const storyFile = readdirSync(storiesDir).find(f => f.includes(storyId));
  if (!storyFile) return null;

  const pipeline = translateStoryToPipeline(projectRoot, storyFile);
  if (pipeline) writePipeline(projectRoot, pipeline);
  return pipeline;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};

  const fm = {};
  const lines = match[1].split('\n');
  for (const line of lines) {
    const kv = line.match(/^(\w+):\s*(.+)/);
    if (kv) {
      let value = kv[2].trim().replace(/^["']|["']$/g, '');
      if (value.startsWith('[')) {
        try { value = JSON.parse(value); } catch { /* keep as string */ }
      }
      fm[kv[1]] = value;
    }
  }
  return fm;
}
