import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readIndex } from '../../lib/spec-indexer.js';
import { randomUUID } from 'node:crypto';

const VAGUE_TERMS = [
  'should', 'may', 'might', 'as appropriate', 'as needed',
  'etc.', 'and so on', 'various', 'some', 'possibly',
  'if possible', 'when feasible', 'approximately', 'adequate',
  'reasonable', 'sufficient', 'appropriate', 'suitable',
];

const REPORTED_FINDINGS_PATH = '.system/proactive-findings-cache.json';

export function analyzeSpecs(projectRoot) {
  const index = readIndex(projectRoot);
  if (!index || index.total_files === 0) return [];

  const findings = [];
  const reported = loadReportedFindings(projectRoot);
  const specContents = new Map();

  // Load all spec content
  for (const file of index.files) {
    const content = readFileSync(join(projectRoot, file.path), 'utf-8');
    specContents.set(file.path, { content, lines: content.split('\n'), headings: file.headings });
  }

  // 1. Ambiguity detection
  for (const [path, { lines, headings }] of specContents) {
    for (const heading of headings) {
      const sectionLines = lines.slice(heading.start_line - 1, heading.end_line);
      const sectionText = sectionLines.join(' ').toLowerCase();

      for (const term of VAGUE_TERMS) {
        if (sectionText.includes(term)) {
          const lineNum = sectionLines.findIndex(l => l.toLowerCase().includes(term)) + heading.start_line;
          const finding = createFinding('ambiguity', 'LOW', `Vague term "${term}" in ${path}`, [
            { file: path, section: `§${heading.heading_path.join(' > ')}`, text: `Uses vague term "${term}" at line ${lineNum}` },
          ], `Consider replacing "${term}" with specific, measurable language.`);

          if (!isAlreadyReported(reported, finding)) {
            findings.push(finding);
          }
        }
      }
    }
  }

  // 2. Cross-file inconsistency detection
  const conceptMap = buildConceptMap(specContents);
  for (const [concept, mentions] of conceptMap) {
    if (mentions.length > 1) {
      // Check if different files say different things about the same concept
      const texts = mentions.map(m => m.text.toLowerCase());
      const unique = new Set(texts);
      if (unique.size > 1 && texts.some(t => t.length > 20)) {
        const finding = createFinding('inconsistency', 'HIGH',
          `Concept "${concept}" described differently across files`,
          mentions.map(m => ({ file: m.file, section: m.section, text: m.text.slice(0, 200) })),
          'Resolve which description is authoritative.'
        );
        if (!isAlreadyReported(reported, finding)) {
          findings.push(finding);
        }
      }
    }
  }

  // 3. Gap detection — references to undefined sections
  for (const [path, { lines }] of specContents) {
    for (const line of lines) {
      const refMatch = line.match(/see\s+(?:section\s+)?["']?([^"'\n,]+)["']?/i);
      if (refMatch) {
        const referenced = refMatch[1].trim();
        let found = false;
        for (const [, { headings }] of specContents) {
          if (headings.some(h => h.text.toLowerCase().includes(referenced.toLowerCase()))) {
            found = true;
            break;
          }
        }
        if (!found) {
          const finding = createFinding('gap', 'MED',
            `Reference to undefined section "${referenced}" in ${path}`,
            [{ file: path, section: 'inline reference', text: line.trim() }],
            `Section "${referenced}" is referenced but not found in any spec file.`
          );
          if (!isAlreadyReported(reported, finding)) {
            findings.push(finding);
          }
        }
      }
    }
  }

  // Cache reported findings to avoid duplicates on next run
  saveReportedFindings(projectRoot, [...reported, ...findings.map(f => f.fingerprint)]);

  return findings;
}

function buildConceptMap(specContents) {
  const concepts = new Map();

  for (const [path, { headings, lines }] of specContents) {
    for (const heading of headings) {
      const key = heading.text.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
      if (key.length < 3) continue;

      const sectionLines = lines.slice(heading.start_line - 1, Math.min(heading.start_line + 5, heading.end_line));
      const text = sectionLines.join(' ').trim();

      if (!concepts.has(key)) concepts.set(key, []);
      concepts.get(key).push({
        file: path,
        section: `§${heading.heading_path.join(' > ')}`,
        text,
      });
    }
  }

  return concepts;
}

function createFinding(type, severity, title, citations, recommendation) {
  const fingerprint = `${type}:${title}`;
  return {
    id: `finding-${randomUUID().slice(0, 8)}`,
    type,
    severity,
    title,
    citations,
    recommendation,
    fingerprint,
    timestamp: new Date().toISOString(),
  };
}

function isAlreadyReported(reported, finding) {
  return reported.includes(finding.fingerprint);
}

function loadReportedFindings(projectRoot) {
  const path = join(projectRoot, REPORTED_FINDINGS_PATH);
  if (!existsSync(path)) return [];
  try { return JSON.parse(readFileSync(path, 'utf-8')); } catch { return []; }
}

function saveReportedFindings(projectRoot, fingerprints) {
  const path = join(projectRoot, REPORTED_FINDINGS_PATH);
  writeFileSync(path, JSON.stringify(fingerprints, null, 2), 'utf-8');
}
