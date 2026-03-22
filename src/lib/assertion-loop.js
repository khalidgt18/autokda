import { readConfidenceMap, updateConfidence, createConcern } from './blackboard.js';
import { searchCitations } from '../agents/source-of-truth/citation-search.js';

// Continuous Assertion Loop — QA Guardian runs this to compare running software against spec intent

export function runAssertionCycle(projectRoot, { environment, testExecutor }) {
  const map = readConfidenceMap(projectRoot);
  const results = [];

  for (const section of map.sections) {
    if (section.status === 'untested') continue;

    // Get spec citations for this section
    const citations = searchCitations(projectRoot, section.section);

    if (!testExecutor) {
      results.push({
        section: section.section,
        spec_file: section.spec_file,
        environment,
        tested: false,
        reason: 'No test executor available',
      });
      continue;
    }

    // Execute real test against the environment
    const testResult = testExecutor({
      section,
      citations: citations.citations,
      environment,
    });

    results.push({
      section: section.section,
      spec_file: section.spec_file,
      environment,
      tested: true,
      passed: testResult.passed,
      confidence: testResult.confidence,
      evidence: testResult.evidence || [],
      reason: testResult.reason,
    });

    // Update confidence map
    updateConfidence(projectRoot, section.spec_file, section.section, {
      confidence: testResult.confidence,
      evidenceRef: testResult.evidenceRef,
    });

    // If drift detected, raise concern
    if (!testResult.passed) {
      createConcern(projectRoot, {
        priority: testResult.confidence < 30 ? 'HIGH' : 'MED',
        title: `Drift detected in ${environment}: ${section.section}`,
        agent: 'qa-guardian',
        position: `${environment} environment behavior doesn't match spec. ${testResult.reason}`,
        evidence: testResult.evidence || [],
      });
    }
  }

  return {
    environment,
    total: results.length,
    tested: results.filter(r => r.tested).length,
    passed: results.filter(r => r.passed).length,
    failed: results.filter(r => r.tested && !r.passed).length,
    results,
    timestamp: new Date().toISOString(),
  };
}

export function detectDrift(projectRoot) {
  const map = readConfidenceMap(projectRoot);

  return map.sections
    .filter(s => s.status === 'tested' && s.confidence < 60)
    .map(s => ({
      spec_file: s.spec_file,
      section: s.section,
      confidence: s.confidence,
      last_tested: s.last_tested,
      evidence_refs: s.evidence_refs,
    }));
}

export function getAssertionSummary(projectRoot) {
  const map = readConfidenceMap(projectRoot);

  return {
    overall_confidence: map.overall_confidence,
    total_sections: map.sections.length,
    tested: map.sections.filter(s => s.status === 'tested').length,
    untested: map.untested_count,
    high_confidence: map.sections.filter(s => s.confidence >= 80).length,
    medium_confidence: map.sections.filter(s => s.confidence >= 50 && s.confidence < 80).length,
    low_confidence: map.sections.filter(s => s.confidence > 0 && s.confidence < 50).length,
    drifting: map.sections.filter(s => s.confidence < 60 && s.status === 'tested').length,
  };
}
