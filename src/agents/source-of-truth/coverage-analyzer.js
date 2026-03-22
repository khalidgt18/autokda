import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { readIndex } from '../../lib/spec-indexer.js';

export function analyzeCoverage(projectRoot) {
  const index = readIndex(projectRoot);
  if (!index || index.total_files === 0) {
    return { uncovered_sections: [], total_sections: 0, covered_sections: 0, coverage_percentage: 100 };
  }

  // Build all spec sections from index
  const allSections = [];
  for (const file of index.files) {
    for (const heading of file.headings) {
      // Skip level-1 headings (title-level) as they're not implementable sections
      if (heading.level === 1) continue;
      allSections.push({
        file: file.path,
        section: `§${heading.heading_path.join(' > ')}`,
        heading_path: heading.heading_path,
        start_line: heading.start_line,
        end_line: heading.end_line,
      });
    }
  }

  // Parse story spec_sections references
  const coveredSections = new Set();
  const storyRefs = loadStorySpecSections(projectRoot);
  for (const ref of storyRefs) {
    coveredSections.add(ref);
  }

  // Find uncovered sections
  const uncovered = [];
  for (const section of allSections) {
    const sectionKey = `${section.file} ${section.section}`;
    const isCovered = [...coveredSections].some(ref =>
      ref.includes(section.file) && (
        ref.includes(section.section) ||
        section.heading_path.some(h => ref.includes(h))
      )
    );

    if (!isCovered) {
      // Get content preview
      const content = readFileSync(join(projectRoot, section.file), 'utf-8');
      const lines = content.split('\n');
      const preview = lines
        .slice(section.start_line, Math.min(section.start_line + 3, section.end_line))
        .join(' ')
        .trim()
        .slice(0, 150);

      uncovered.push({
        file: section.file,
        section: section.section,
        heading_path: section.heading_path,
        content_preview: preview,
      });
    }
  }

  const total = allSections.length;
  const covered = total - uncovered.length;
  const percentage = total === 0 ? 100 : Math.round((covered / total) * 1000) / 10;

  return {
    uncovered_sections: uncovered,
    total_sections: total,
    covered_sections: covered,
    coverage_percentage: percentage,
  };
}

function loadStorySpecSections(projectRoot) {
  const storiesDir = join(projectRoot, 'docs', 'stories');
  if (!existsSync(storiesDir)) return [];

  const refs = [];
  try {
    const files = readdirSync(storiesDir).filter(f => f.endsWith('.md'));
    for (const file of files) {
      const content = readFileSync(join(storiesDir, file), 'utf-8');
      // Parse frontmatter for spec_sections
      const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
      if (fmMatch) {
        const fm = fmMatch[1];
        const specMatch = fm.match(/spec_sections:\s*\[(.*?)\]/s);
        if (specMatch) {
          const sections = specMatch[1]
            .split(',')
            .map(s => s.trim().replace(/['"]/g, ''))
            .filter(Boolean);
          refs.push(...sections);
        }
      }
    }
  } catch {
    // stories dir might not exist yet
  }

  return refs;
}
