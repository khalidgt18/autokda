import { readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { readIndex, indexSpecs } from '../../lib/spec-indexer.js';
import { searchCitations } from './citation-search.js';
import { createSolicitation } from '../../lib/solicitations.js';

export function checkContradiction(projectRoot, { proposedContent, targetFile, targetSection }) {
  // Search existing specs for content related to the proposed change
  const relatedCitations = searchCitations(projectRoot, proposedContent);

  if (!relatedCitations.found || relatedCitations.citations.length === 0) {
    return { hasContradiction: false, citations: [] };
  }

  // Check each citation for potential conflict
  const conflicts = [];
  const proposedLower = proposedContent.toLowerCase();

  for (const citation of relatedCitations.citations) {
    // Skip citations from the target file/section itself
    if (citation.file === targetFile && citation.section.includes(targetSection || '')) {
      continue;
    }

    const citationLower = citation.text.toLowerCase();

    // Simple contradiction detection heuristics:
    // 1. Conflicting numbers (e.g., "20 items" vs "25 items")
    const proposedNumbers = proposedLower.match(/\d+/g) || [];
    const citationNumbers = citationLower.match(/\d+/g) || [];
    const hasNumberConflict = proposedNumbers.some(n =>
      citationNumbers.some(cn => cn !== n && sharedTerms(proposedLower, citationLower) > 2)
    );

    // 2. Negation conflicts (one says "must", other says "must not")
    const hasNegationConflict = (
      (proposedLower.includes('not') && !citationLower.includes('not')) ||
      (!proposedLower.includes('not') && citationLower.includes('not'))
    ) && sharedTerms(proposedLower, citationLower) > 3;

    // 3. Opposing terms
    const opposites = [['free', 'paid'], ['public', 'private'], ['required', 'optional'], ['enabled', 'disabled']];
    const hasOppositeConflict = opposites.some(([a, b]) =>
      (proposedLower.includes(a) && citationLower.includes(b)) ||
      (proposedLower.includes(b) && citationLower.includes(a))
    );

    if (hasNumberConflict || hasNegationConflict || hasOppositeConflict) {
      conflicts.push({
        existing_file: citation.file,
        existing_section: citation.section,
        existing_text: citation.text,
        existing_start_line: citation.start_line,
        existing_end_line: citation.end_line,
        conflict_type: hasNumberConflict ? 'number_conflict' :
                       hasNegationConflict ? 'negation_conflict' : 'opposite_terms',
      });
    }
  }

  return { hasContradiction: conflicts.length > 0, citations: conflicts };
}

function sharedTerms(a, b) {
  const aTerms = new Set(a.split(/\s+/).filter(t => t.length > 3));
  const bTerms = new Set(b.split(/\s+/).filter(t => t.length > 3));
  let count = 0;
  for (const t of aTerms) if (bTerms.has(t)) count++;
  return count;
}

export function applyUserResponse(projectRoot, { proposedContent, targetFile, targetSection, responseId }) {
  const { hasContradiction, citations } = checkContradiction(projectRoot, {
    proposedContent, targetFile, targetSection,
  });

  if (hasContradiction) {
    // Create contradiction solicitation — do NOT update /specs/
    const contradiction = citations[0];
    const solicitation = createSolicitation(projectRoot, {
      agent: 'source-of-truth',
      question: `Contradiction detected! Your response says: "${proposedContent.slice(0, 200)}" but ${contradiction.existing_file} ${contradiction.existing_section} says: "${contradiction.existing_text.slice(0, 200)}". Which takes priority?`,
      priority: 'HIGH',
      context: JSON.stringify({
        type: 'contradiction_resolution',
        proposed: proposedContent,
        existing_file: contradiction.existing_file,
        existing_section: contradiction.existing_section,
        existing_text: contradiction.existing_text,
        original_response_id: responseId,
      }),
    });

    return {
      applied: false,
      reason: 'contradiction_detected',
      solicitation_id: solicitation.id,
      conflicts: citations,
    };
  }

  // No contradiction — apply the update
  const filePath = join(projectRoot, targetFile);
  if (existsSync(filePath)) {
    const content = readFileSync(filePath, 'utf-8');
    const updatedContent = appendToSection(content, targetSection, proposedContent);
    const tempPath = filePath + '.' + randomUUID().slice(0, 8) + '.tmp';
    writeFileSync(tempPath, updatedContent, 'utf-8');
    renameSync(tempPath, filePath);
  } else {
    // New file
    const newContent = `# ${targetSection || 'New Specification'}\n\n${proposedContent}\n`;
    writeFileSync(filePath, newContent, 'utf-8');
  }

  // Re-index after update
  indexSpecs(projectRoot);

  return { applied: true, reason: 'no_contradiction', file: targetFile };
}

function appendToSection(content, section, newText) {
  if (!section) {
    return content + '\n\n' + newText + '\n';
  }

  const lines = content.split('\n');
  const sectionPattern = new RegExp(`^#+\\s+${section.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
  let insertAt = -1;

  for (let i = 0; i < lines.length; i++) {
    if (sectionPattern.test(lines[i])) {
      // Find end of section
      for (let j = i + 1; j < lines.length; j++) {
        if (/^#+\s/.test(lines[j])) {
          insertAt = j;
          break;
        }
      }
      if (insertAt === -1) insertAt = lines.length;
      break;
    }
  }

  if (insertAt === -1) {
    return content + '\n\n' + newText + '\n';
  }

  lines.splice(insertAt, 0, '', newText, '');
  return lines.join('\n');
}
