import { existsSync, readFileSync, readdirSync, appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

// Historical Reasoning — persist and retrieve reasoning from any container (active or terminated)

export function appendAuditEntry(projectRoot, entry) {
  const auditDir = join(projectRoot, '.system', 'state');
  if (!existsSync(auditDir)) mkdirSync(auditDir, { recursive: true });

  const auditPath = join(auditDir, 'audit-trail.jsonl');
  const line = JSON.stringify({
    ...entry,
    timestamp: entry.timestamp || new Date().toISOString(),
  }) + '\n';

  appendFileSync(auditPath, line, 'utf-8');
}

export function readAuditTrail(projectRoot, { agent, story, startTime, endTime, search, limit = 100, offset = 0 } = {}) {
  const auditPath = join(projectRoot, '.system', 'state', 'audit-trail.jsonl');
  if (!existsSync(auditPath)) return [];

  const content = readFileSync(auditPath, 'utf-8');
  let entries = content.trim().split('\n').filter(Boolean).map(line => {
    try { return JSON.parse(line); } catch { return null; }
  }).filter(Boolean);

  // Apply filters
  if (agent) entries = entries.filter(e => e.agent === agent);
  if (story) entries = entries.filter(e => e.story_id === story);
  if (startTime) entries = entries.filter(e => new Date(e.timestamp) >= new Date(startTime));
  if (endTime) entries = entries.filter(e => new Date(e.timestamp) <= new Date(endTime));
  if (search) {
    const searchLower = search.toLowerCase();
    entries = entries.filter(e =>
      JSON.stringify(e).toLowerCase().includes(searchLower)
    );
  }

  // Paginate
  return entries.slice(offset, offset + limit);
}

export function getContainerReasoning(projectRoot, containerId) {
  // Check active containers first, then history
  for (const subdir of ['active', 'history']) {
    const reasoningPath = join(projectRoot, '.system', 'containers', subdir, containerId, 'reasoning.jsonl');
    if (existsSync(reasoningPath)) {
      const content = readFileSync(reasoningPath, 'utf-8');
      return {
        containerId,
        location: subdir,
        entries: content.trim().split('\n').filter(Boolean).map(line => {
          try { return JSON.parse(line); } catch { return { raw: line }; }
        }),
      };
    }
  }
  return { containerId, location: null, entries: [] };
}

export function searchReasoning(projectRoot, query, { limit = 50 } = {}) {
  const results = [];
  const queryLower = query.toLowerCase();

  for (const subdir of ['active', 'history']) {
    const containersDir = join(projectRoot, '.system', 'containers', subdir);
    if (!existsSync(containersDir)) continue;

    const dirs = readdirSync(containersDir, { withFileTypes: true })
      .filter(d => d.isDirectory())
      .map(d => d.name);

    for (const dir of dirs) {
      const reasoningPath = join(containersDir, dir, 'reasoning.jsonl');
      if (!existsSync(reasoningPath)) continue;

      const content = readFileSync(reasoningPath, 'utf-8');
      const lines = content.trim().split('\n').filter(Boolean);

      for (const line of lines) {
        if (line.toLowerCase().includes(queryLower)) {
          try {
            const entry = JSON.parse(line);
            results.push({ containerId: dir, location: subdir, entry });
          } catch { /* skip malformed */ }
        }
      }

      if (results.length >= limit) break;
    }

    if (results.length >= limit) break;
  }

  return results.slice(0, limit);
}

// Reports
export function generateCoverageReport(projectRoot) {
  const { readConfidenceMap } = require('./blackboard.js');
  const map = readConfidenceMap(projectRoot);

  return {
    type: 'coverage',
    generated_at: new Date().toISOString(),
    overall_confidence: map.overall_confidence,
    total_sections: map.sections.length,
    tested: map.sections.filter(s => s.status === 'tested').length,
    untested: map.untested_count,
    sections: map.sections.map(s => ({
      spec_file: s.spec_file,
      section: s.section,
      confidence: s.confidence,
      status: s.status,
      evidence_count: s.evidence_refs.length,
      linked_stories: s.linked_stories,
    })),
  };
}
