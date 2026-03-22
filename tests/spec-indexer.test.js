import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { indexSpecs, readIndex } from '../src/lib/spec-indexer.js';

describe('spec-indexer', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), 'autokda-indexer-'));
    mkdirSync(join(tempDir, 'specs'), { recursive: true });
    mkdirSync(join(tempDir, '.system'), { recursive: true });
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('indexes a single file with correct hash and headings', () => {
    const content = '# Product Vision\n\nOur vision is bold.\n\n## Core Features\n\nFeature A.\nFeature B.\n';
    writeFileSync(join(tempDir, 'specs', 'vision.md'), content);

    const index = indexSpecs(tempDir);

    assert.equal(index.total_files, 1);
    assert.equal(index.files[0].path, 'specs/vision.md');

    const expectedHash = createHash('sha256').update(content).digest('hex');
    assert.equal(index.files[0].sha256, expectedHash);

    assert.equal(index.files[0].headings.length, 2);
    assert.equal(index.files[0].headings[0].text, 'Product Vision');
    assert.equal(index.files[0].headings[0].level, 1);
    assert.deepEqual(index.files[0].headings[0].heading_path, ['Product Vision']);

    assert.equal(index.files[0].headings[1].text, 'Core Features');
    assert.deepEqual(index.files[0].headings[1].heading_path, ['Product Vision', 'Core Features']);
  });

  it('indexes nested directories', () => {
    mkdirSync(join(tempDir, 'specs', 'legal'), { recursive: true });
    writeFileSync(join(tempDir, 'specs', 'vision.md'), '# Vision\n');
    writeFileSync(join(tempDir, 'specs', 'legal', 'gdpr.md'), '# GDPR\n\n## Data Residency\n');

    const index = indexSpecs(tempDir);

    assert.equal(index.total_files, 2);
    const paths = index.files.map(f => f.path).sort();
    assert.ok(paths.includes('specs/legal/gdpr.md'));
    assert.ok(paths.includes('specs/vision.md'));
  });

  it('builds correct heading hierarchy (H1 > H2 > H3)', () => {
    const content = [
      '# Top Level',
      '',
      '## Section A',
      '',
      '### Subsection A.1',
      '',
      'Content here.',
      '',
      '## Section B',
      '',
      'More content.',
    ].join('\n');

    writeFileSync(join(tempDir, 'specs', 'deep.md'), content);
    const index = indexSpecs(tempDir);
    const headings = index.files[0].headings;

    assert.equal(headings.length, 4);
    assert.deepEqual(headings[0].heading_path, ['Top Level']);
    assert.deepEqual(headings[1].heading_path, ['Top Level', 'Section A']);
    assert.deepEqual(headings[2].heading_path, ['Top Level', 'Section A', 'Subsection A.1']);
    assert.deepEqual(headings[3].heading_path, ['Top Level', 'Section B']);
  });

  it('writes spec-index.json and is re-readable', () => {
    writeFileSync(join(tempDir, 'specs', 'test.md'), '# Test\n');
    indexSpecs(tempDir);

    assert.ok(existsSync(join(tempDir, '.system', 'spec-index.json')));

    const read = readIndex(tempDir);
    assert.equal(read.total_files, 1);
    assert.equal(read.files[0].path, 'specs/test.md');
  });

  it('re-indexing produces identical results (crash recovery)', () => {
    writeFileSync(join(tempDir, 'specs', 'a.md'), '# File A\n');
    writeFileSync(join(tempDir, 'specs', 'b.md'), '# File B\n## Section\n');

    const first = indexSpecs(tempDir);
    const second = indexSpecs(tempDir);

    assert.equal(first.total_files, second.total_files);
    for (let i = 0; i < first.files.length; i++) {
      assert.equal(first.files[i].sha256, second.files[i].sha256);
      assert.equal(first.files[i].path, second.files[i].path);
      assert.equal(first.files[i].headings.length, second.files[i].headings.length);
    }
  });

  it('indexes 50 files in under 10 seconds', () => {
    // Create 50 files with ~5KB each
    for (let i = 0; i < 50; i++) {
      const content = `# File ${i}\n\n${'Lorem ipsum dolor sit amet. '.repeat(200)}\n\n## Section ${i}\n\n${'More content here. '.repeat(100)}\n`;
      writeFileSync(join(tempDir, 'specs', `file-${i.toString().padStart(3, '0')}.md`), content);
    }

    const start = performance.now();
    const index = indexSpecs(tempDir);
    const elapsed = performance.now() - start;

    assert.equal(index.total_files, 50);
    assert.ok(elapsed < 10000, `Indexing took ${elapsed.toFixed(0)}ms, should be under 10000ms`);
  });

  it('handles empty specs directory', () => {
    const index = indexSpecs(tempDir);
    assert.equal(index.total_files, 0);
    assert.deepEqual(index.files, []);
  });
});
