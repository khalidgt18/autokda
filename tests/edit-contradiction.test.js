import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { indexSpecs } from '../src/lib/spec-indexer.js';
import { checkDirectEditContradictions, raiseContradictionConcern, logContradictionResolution } from '../src/agents/source-of-truth/edit-contradiction-detector.js';

describe('edit-contradiction-detector', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-editcontra-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system', 'blackboard'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('detects contradiction from direct edit against other spec files', () => {
    writeFileSync(join(tempDir, 'specs', 'pricing.md'), [
      '# Pricing',
      '',
      '## Plans',
      '',
      'We offer a free tier with 10 items per page for all users.',
      '',
    ].join('\n'));

    writeFileSync(join(tempDir, 'specs', 'ui.md'), [
      '# UI Spec',
      '',
      '## Display',
      '',
      'Show 50 items per page for premium users only, no free tier available.',
      '',
    ].join('\n'));
    indexSpecs(tempDir);

    const changes = [{ file: 'specs/ui.md', type: 'modified', sections_changed: ['§Display'] }];
    const contradictions = checkDirectEditContradictions(tempDir, changes);

    assert.ok(contradictions.length > 0);
  });

  it('raises HIGH priority concern on blackboard', () => {
    const contradiction = {
      edited_file: 'specs/new.md',
      edited_content: 'We do not support free tier anymore.',
      conflicts: [{
        existing_file: 'specs/pricing.md',
        existing_section: '§Plans',
        existing_text: 'We offer a free tier.',
        existing_start_line: 5,
        existing_end_line: 5,
        conflict_type: 'opposite_terms',
      }],
    };

    const concern = raiseContradictionConcern(tempDir, contradiction);

    assert.equal(concern.priority, 'HIGH');
    assert.equal(concern.status, 'open');
    assert.ok(concern.id.startsWith('C-'));

    const data = JSON.parse(readFileSync(join(tempDir, '.system', 'blackboard', 'concerns.json'), 'utf-8'));
    assert.equal(data.concerns.length, 1);
  });

  it('logs contradiction resolution to Resolved Archive', () => {
    logContradictionResolution(tempDir, {
      oldContent: 'Free tier with 10 items.',
      newContent: 'No free tier.',
      winner: 'new',
      reasoning: 'Business model changed. Free tier discontinued.',
    });

    const archivePath = join(tempDir, '.system', 'blackboard', 'resolved-archive.json');
    assert.ok(existsSync(archivePath));

    const archive = JSON.parse(readFileSync(archivePath, 'utf-8'));
    assert.equal(archive.resolved.length, 1);
    assert.equal(archive.resolved[0].winner, 'new');
    assert.ok(archive.resolved[0].reasoning.includes('Business model'));
  });
});
