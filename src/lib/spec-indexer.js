import { readdirSync, readFileSync, writeFileSync, existsSync, renameSync, mkdirSync } from 'node:fs';
import { join, dirname, relative, extname } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

export function indexSpecs(projectRoot) {
  const specsDir = join(projectRoot, 'specs');
  const files = collectMarkdownFiles(specsDir);

  const indexed = files.map(filePath => indexFile(filePath, projectRoot));

  const index = {
    files: indexed,
    total_files: indexed.length,
    indexed_at: new Date().toISOString(),
  };

  writeIndexAtomically(projectRoot, index);
  return index;
}

function collectMarkdownFiles(dir) {
  const results = [];
  if (!existsSync(dir)) return results;

  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectMarkdownFiles(fullPath));
    } else if (extname(entry.name) === '.md') {
      results.push(fullPath);
    }
  }
  return results;
}

function indexFile(filePath, projectRoot) {
  const content = readFileSync(filePath, 'utf-8');
  const sha256 = createHash('sha256').update(content).digest('hex');
  const relPath = relative(projectRoot, filePath);
  const lines = content.split('\n');
  const headings = parseHeadings(lines);

  return {
    path: relPath,
    sha256,
    size_bytes: Buffer.byteLength(content, 'utf-8'),
    headings,
    indexed_at: new Date().toISOString(),
  };
}

function parseHeadings(lines) {
  const headings = [];
  const stack = []; // track current heading path

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(#{1,6})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();

      // Pop stack to find parent level
      while (stack.length > 0 && stack[stack.length - 1].level >= level) {
        stack.pop();
      }

      const headingPath = [...stack.map(s => s.text), text];
      const startLine = i + 1; // 1-indexed

      // Close previous heading at same or higher level
      if (headings.length > 0) {
        const prev = headings[headings.length - 1];
        if (prev.end_line === -1) {
          prev.end_line = i; // line before this heading (1-indexed)
        }
      }

      headings.push({
        level,
        text,
        heading_path: headingPath,
        start_line: startLine,
        end_line: -1, // will be set by next heading or end of file
      });

      stack.push({ level, text });
    }
  }

  // Close last heading
  if (headings.length > 0) {
    const last = headings[headings.length - 1];
    if (last.end_line === -1) {
      last.end_line = lines.length;
    }
  }

  return headings;
}

function writeIndexAtomically(projectRoot, index) {
  const indexPath = join(projectRoot, '.system', 'spec-index.json');
  const dir = dirname(indexPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  const tempPath = indexPath + '.' + randomUUID().slice(0, 8) + '.tmp';
  writeFileSync(tempPath, JSON.stringify(index, null, 2), 'utf-8');
  renameSync(tempPath, indexPath);
}

export function readIndex(projectRoot) {
  const indexPath = join(projectRoot, '.system', 'spec-index.json');
  if (!existsSync(indexPath)) return null;
  return JSON.parse(readFileSync(indexPath, 'utf-8'));
}
