import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readIndex } from '../../lib/spec-indexer.js';

export function searchCitations(projectRoot, query) {
  const index = readIndex(projectRoot);
  if (!index || index.total_files === 0) {
    return { citations: [], found: false };
  }

  const queryTerms = tokenize(query);
  const results = [];

  for (const file of index.files) {
    const content = readFileSync(join(projectRoot, file.path), 'utf-8');
    const lines = content.split('\n');

    for (const heading of file.headings) {
      const sectionLines = lines.slice(heading.start_line - 1, heading.end_line);
      const sectionText = sectionLines.join('\n');
      const score = computeRelevance(queryTerms, heading.text, sectionText);

      if (score > 0) {
        // Extract relevant paragraphs within the section
        const paragraphs = extractParagraphs(sectionLines, heading.start_line);
        const matchingParagraphs = paragraphs
          .map(p => ({ ...p, score: computeRelevance(queryTerms, '', p.text) }))
          .filter(p => p.score > 0)
          .sort((a, b) => b.score - a.score);

        // Use matching paragraphs or fall back to full section if heading matches well
        const citedParagraphs = matchingParagraphs.length > 0
          ? matchingParagraphs.slice(0, 3)
          : [{ text: sectionText.trim(), start_line: heading.start_line, end_line: heading.end_line, score }];

        for (const para of citedParagraphs) {
          results.push({
            file: file.path,
            section: `§${heading.heading_path.join(' > ')}`,
            heading_path: heading.heading_path,
            text: para.text.slice(0, 500), // cap at 500 chars
            start_line: para.start_line,
            end_line: para.end_line,
            relevance: score + para.score,
          });
        }
      }
    }
  }

  // Sort by relevance descending, take top 5
  results.sort((a, b) => b.relevance - a.relevance);
  const topCitations = results.slice(0, 5).map(({ relevance, ...rest }) => rest);

  return { citations: topCitations, found: topCitations.length > 0 };
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(t => t.length > 2);
}

function computeRelevance(queryTerms, heading, content) {
  const headingLower = heading.toLowerCase();
  const contentLower = content.toLowerCase();
  let score = 0;

  for (const term of queryTerms) {
    if (headingLower.includes(term)) score += 3; // heading match worth more
    const contentMatches = (contentLower.match(new RegExp(term, 'g')) || []).length;
    score += Math.min(contentMatches, 5); // cap content match contribution
  }

  return score;
}

function extractParagraphs(lines, sectionStartLine) {
  const paragraphs = [];
  let current = [];
  let startLine = sectionStartLine;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '' && current.length > 0) {
      paragraphs.push({
        text: current.join('\n').trim(),
        start_line: startLine,
        end_line: sectionStartLine + i - 1,
      });
      current = [];
      startLine = sectionStartLine + i + 1;
    } else if (line.trim() !== '') {
      if (current.length === 0) startLine = sectionStartLine + i;
      current.push(line);
    }
  }

  if (current.length > 0) {
    paragraphs.push({
      text: current.join('\n').trim(),
      start_line: startLine,
      end_line: sectionStartLine + lines.length - 1,
    });
  }

  return paragraphs.filter(p => !p.text.startsWith('#')); // skip heading lines
}
