import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { translateStoryToPipeline, writePipeline, translateAllStories } from '../src/lib/bmad-to-lobster.js';

describe('bmad-to-lobster', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-lobster-'));
    mkdirSync(join(tempDir, 'docs', 'stories'), { recursive: true });
    mkdirSync(join(tempDir, '.openclaw', 'pipelines'), { recursive: true });
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('translates a story to a Lobster pipeline', () => {
    writeFileSync(join(tempDir, 'docs', 'stories', '1.1.story.md'), [
      '---',
      'id: "1.1"',
      'branch: "story/1-1"',
      'persona: "dev"',
      'dependencies: []',
      '---',
      '# Story 1.1: Gateway Setup',
    ].join('\n'));

    const pipeline = translateStoryToPipeline(tempDir, '1.1.story.md');
    assert.ok(pipeline);
    assert.equal(pipeline.story_id, '1.1');
    assert.equal(pipeline.branch, 'story/1-1');
    assert.ok(pipeline.steps.length >= 5);
    assert.equal(pipeline.steps[0].name, 'assign-dev');
    assert.ok(pipeline.steps.some(s => s.name === 'qa-verify'));
    assert.ok(pipeline.steps.some(s => s.name === 'create-pr'));
  });

  it('includes correct pipeline sequence', () => {
    writeFileSync(join(tempDir, 'docs', 'stories', '2.1.story.md'), [
      '---',
      'id: "2.1"',
      'persona: "dev"',
      '---',
      '# Story 2.1',
    ].join('\n'));

    const pipeline = translateStoryToPipeline(tempDir, '2.1.story.md');
    const stepNames = pipeline.steps.map(s => s.name);

    assert.ok(stepNames.indexOf('assign-dev') < stepNames.indexOf('await-proof'));
    assert.ok(stepNames.indexOf('await-proof') < stepNames.indexOf('qa-verify'));
    assert.ok(stepNames.indexOf('qa-verify') < stepNames.indexOf('evaluate-result'));
  });

  it('writes pipeline to .openclaw/pipelines/', () => {
    writeFileSync(join(tempDir, 'docs', 'stories', '1.1.story.md'), [
      '---',
      'id: "1.1"',
      '---',
      '# Story 1.1',
    ].join('\n'));

    const pipeline = translateStoryToPipeline(tempDir, '1.1.story.md');
    const path = writePipeline(tempDir, pipeline);

    assert.ok(existsSync(path));
    const content = JSON.parse(readFileSync(path, 'utf-8'));
    assert.equal(content.story_id, '1.1');
  });

  it('translates all stories at once', () => {
    for (let i = 1; i <= 3; i++) {
      writeFileSync(join(tempDir, 'docs', 'stories', `1.${i}.story.md`), [
        '---',
        `id: "1.${i}"`,
        '---',
        `# Story 1.${i}`,
      ].join('\n'));
    }

    const pipelines = translateAllStories(tempDir);
    assert.equal(pipelines.length, 3);
  });

  it('parses dependencies from frontmatter', () => {
    writeFileSync(join(tempDir, 'docs', 'stories', '2.2.story.md'), [
      '---',
      'id: "2.2"',
      'dependencies: ["2.1"]',
      '---',
      '# Story 2.2',
    ].join('\n'));

    const pipeline = translateStoryToPipeline(tempDir, '2.2.story.md');
    assert.deepEqual(pipeline.dependencies, ['2.1']);
  });

  it('returns null for non-existent story', () => {
    const pipeline = translateStoryToPipeline(tempDir, 'nonexistent.story.md');
    assert.equal(pipeline, null);
  });
});
