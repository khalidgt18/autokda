import { readConfidenceMap, updateConfidence, markUntested, getLowestConfidence, getUntestedSections, createConcern } from '../../lib/blackboard.js';
import { readIndex } from '../../lib/spec-indexer.js';
import { searchCitations } from '../source-of-truth/citation-search.js';

// QA Guardian — Persistent agent that holistically validates the running system

export function runValidationCycle(projectRoot, { testRunner }) {
  const priorities = getTestPriorities(projectRoot);
  const results = [];

  for (const section of priorities) {
    const result = validateSection(projectRoot, section, testRunner);
    results.push(result);

    // Update confidence map
    updateConfidence(projectRoot, section.spec_file, section.section, {
      confidence: result.confidence,
      evidenceRef: result.evidenceRef,
      linkedStories: result.linkedStories || [],
    });

    // If confidence dropped, raise concern
    if (result.confidence < 50 && result.previousConfidence >= 50) {
      createConcern(projectRoot, {
        priority: 'HIGH',
        title: `Confidence dropped for ${section.spec_file} ${section.section}`,
        agent: 'qa-guardian',
        position: `Confidence dropped from ${result.previousConfidence}% to ${result.confidence}%. ${result.reason}`,
        evidence: result.evidence || [],
      });
    }
  }

  return results;
}

export function getTestPriorities(projectRoot) {
  const priorities = [];

  // 1. Lowest confidence first
  const lowest = getLowestConfidence(projectRoot, 10);
  for (const section of lowest) {
    if (section.status === 'tested' && section.confidence < 80) {
      priorities.push({ ...section, priority_reason: 'low_confidence' });
    }
  }

  // 2. Untested sections second
  const untested = getUntestedSections(projectRoot);
  for (const section of untested) {
    priorities.push({ ...section, priority_reason: 'untested' });
  }

  // 3. Sections due for decay-based retest
  const map = readConfidenceMap(projectRoot);
  const now = new Date();
  for (const section of map.sections) {
    if (section.decay_next_retest && new Date(section.decay_next_retest) <= now) {
      if (!priorities.find(p => p.spec_file === section.spec_file && p.section === section.section)) {
        priorities.push({ ...section, priority_reason: 'decay_retest' });
      }
    }
  }

  return priorities;
}

function validateSection(projectRoot, section, testRunner) {
  // Get spec citations for what this section should do
  const citations = searchCitations(projectRoot, section.section);

  if (!testRunner) {
    // No test runner available — return current confidence
    return {
      spec_file: section.spec_file,
      section: section.section,
      confidence: section.confidence || 0,
      previousConfidence: section.confidence || 0,
      tested: false,
      reason: 'No test runner available',
    };
  }

  // Execute test runner for this section
  const testResult = testRunner(section, citations);

  return {
    spec_file: section.spec_file,
    section: section.section,
    confidence: testResult.confidence,
    previousConfidence: section.confidence || 0,
    tested: true,
    reason: testResult.reason,
    evidence: testResult.evidence || [],
    evidenceRef: testResult.evidenceRef,
    linkedStories: testResult.linkedStories || [],
  };
}

// Detect regressions — things that worked before but don't now
export function detectRegressions(projectRoot) {
  const map = readConfidenceMap(projectRoot);
  return map.sections.filter(s =>
    s.status === 'tested' && s.confidence < 50 && s.evidence_refs.length > 1
  );
}

// Get coverage gaps — spec sections with no validation
export function getCoverageGaps(projectRoot) {
  const index = readIndex(projectRoot);
  if (!index) return [];

  const map = readConfidenceMap(projectRoot);
  const testedSections = new Set(map.sections.map(s => `${s.spec_file}::${s.section}`));

  const gaps = [];
  for (const file of index.files) {
    for (const heading of file.headings) {
      if (heading.level === 1) continue;
      const key = `${file.path}::§${heading.heading_path.join(' > ')}`;
      if (!testedSections.has(key)) {
        gaps.push({
          spec_file: file.path,
          section: `§${heading.heading_path.join(' > ')}`,
          heading_path: heading.heading_path,
        });
      }
    }
  }

  return gaps;
}

// Living test knowledge — track what's flaky, solid, or needs deeper testing
export function getTestKnowledge(projectRoot) {
  const map = readConfidenceMap(projectRoot);

  const solid = map.sections.filter(s => s.confidence >= 90);
  const flaky = map.sections.filter(s => s.confidence >= 40 && s.confidence < 70 && s.evidence_refs.length >= 2);
  const failing = map.sections.filter(s => s.confidence < 40);
  const untested = map.sections.filter(s => s.status === 'untested');

  return {
    solid: solid.length,
    flaky: flaky.length,
    failing: failing.length,
    untested: untested.length,
    total: map.sections.length,
    sections: { solid, flaky, failing, untested },
  };
}
