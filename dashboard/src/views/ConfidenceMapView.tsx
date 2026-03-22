import { useState } from 'react';

interface SpecSection {
  id: string;
  specFile: string;
  sectionName: string;
  confidence: number;
  lastTested: string | null;
  evidence: string[];
  citations: string[];
}

const MOCK_SECTIONS: SpecSection[] = [
  { id: '1', specFile: 'system-architecture.md', sectionName: 'Service Topology', confidence: 92, lastTested: '12 min ago', evidence: ['All 8 service endpoints responding', 'Load balancer health checks green'], citations: ['VR-88 run 3', 'Container dev-5 logs'] },
  { id: '2', specFile: 'system-architecture.md', sectionName: 'Event Bus', confidence: 85, lastTested: '15 min ago', evidence: ['Message ordering verified', 'Dead letter queue functional'], citations: ['VR-86 run 2'] },
  { id: '3', specFile: 'api-contracts.md', sectionName: 'Auth Endpoints', confidence: 73, lastTested: '22 min ago', evidence: ['Login flow passes', 'Token refresh has edge case failure'], citations: ['VR-85 run 1', 'Concern C-12'] },
  { id: '4', specFile: 'api-contracts.md', sectionName: 'User CRUD', confidence: 95, lastTested: '8 min ago', evidence: ['All CRUD operations verified', 'Pagination working correctly'], citations: ['VR-88 run 1'] },
  { id: '5', specFile: 'api-contracts.md', sectionName: 'Webhooks', confidence: 45, lastTested: '1 hr ago', evidence: ['Delivery succeeds but retry logic untested', 'Signature verification incomplete'], citations: ['VR-80 run 2', 'Concern C-14'] },
  { id: '6', specFile: 'data-model.md', sectionName: 'Schema Migrations', confidence: 88, lastTested: '30 min ago', evidence: ['Forward migrations pass', 'Rollback tested for last 3 versions'], citations: ['VR-84 run 1'] },
  { id: '7', specFile: 'data-model.md', sectionName: 'Indexes', confidence: 62, lastTested: '45 min ago', evidence: ['Primary indexes verified', 'Composite indexes not yet benchmarked'], citations: ['VR-82 run 1'] },
  { id: '8', specFile: 'auth-flow.md', sectionName: 'OAuth2 Flow', confidence: 38, lastTested: '2 hr ago', evidence: ['Basic flow works', 'PKCE not implemented', 'Token rotation missing'], citations: ['VR-75 run 1', 'Concern C-15'] },
  { id: '9', specFile: 'auth-flow.md', sectionName: 'Session Management', confidence: 71, lastTested: '1 hr ago', evidence: ['Session creation works', 'Expiry handling has gaps'], citations: ['VR-78 run 2'] },
  { id: '10', specFile: 'deployment.md', sectionName: 'CI Pipeline', confidence: 0, lastTested: null, evidence: [], citations: [] },
  { id: '11', specFile: 'deployment.md', sectionName: 'Rollback Strategy', confidence: 0, lastTested: null, evidence: [], citations: [] },
  { id: '12', specFile: 'system-architecture.md', sectionName: 'Rate Limiting', confidence: 55, lastTested: '50 min ago', evidence: ['Basic rate limits work', 'Distributed rate limiting not verified'], citations: ['VR-81 run 1'] },
];

function confidenceColor(c: number, tested: boolean): string {
  if (!tested) return 'border-confidence-untested bg-confidence-untested/10';
  if (c >= 80) return 'border-confidence-high bg-confidence-high/10';
  if (c >= 50) return 'border-confidence-medium bg-confidence-medium/10';
  return 'border-confidence-low bg-confidence-low/10';
}

function confidenceTextColor(c: number, tested: boolean): string {
  if (!tested) return 'text-confidence-untested';
  if (c >= 80) return 'text-confidence-high';
  if (c >= 50) return 'text-confidence-medium';
  return 'text-confidence-low';
}

export function ConfidenceMapView() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const totalTested = MOCK_SECTIONS.filter(s => s.lastTested !== null);
  const overallConfidence = totalTested.length > 0
    ? Math.round(totalTested.reduce((sum, s) => sum + s.confidence, 0) / totalTested.length)
    : 0;

  const overallColor = overallConfidence >= 80 ? 'text-confidence-high' : overallConfidence >= 50 ? 'text-confidence-medium' : 'text-confidence-low';

  return (
    <div className="p-6 overflow-y-auto h-full">
      {/* Overall Score */}
      <div className="flex items-center gap-6 mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-text-primary">Confidence Map</h2>
          <p className="text-sm text-text-muted mt-1">
            {totalTested.length} of {MOCK_SECTIONS.length} sections tested
          </p>
        </div>
        <div className="ml-auto text-right">
          <div className="text-xs text-text-muted uppercase tracking-wider">Overall Confidence</div>
          <div className={`text-4xl font-bold font-mono ${overallColor}`}>
            {overallConfidence}%
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 mb-4 text-xs text-text-muted">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-confidence-high/40 border border-confidence-high" /> High (&gt;80%)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-confidence-medium/40 border border-confidence-medium" /> Medium (50-80%)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-confidence-low/40 border border-confidence-low" /> Low (&lt;50%)</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-confidence-untested/40 border border-confidence-untested" /> Untested</span>
      </div>

      {/* Heatmap Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {MOCK_SECTIONS.map(section => {
          const tested = section.lastTested !== null;
          const isExpanded = expandedId === section.id;

          return (
            <div
              key={section.id}
              onClick={() => setExpandedId(isExpanded ? null : section.id)}
              className={`border-l-4 rounded-lg bg-bg-card border border-border cursor-pointer transition-all hover:bg-bg-secondary ${confidenceColor(section.confidence, tested)} ${isExpanded ? 'col-span-1 sm:col-span-2' : ''}`}
            >
              <div className="p-3">
                <div className="text-xs text-text-muted font-mono truncate">{section.specFile}</div>
                <div className="text-sm text-text-primary font-medium mt-1">{section.sectionName}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-lg font-bold font-mono ${confidenceTextColor(section.confidence, tested)}`}>
                    {tested ? `${section.confidence}%` : '--'}
                  </span>
                  <span className="text-xs text-text-muted">
                    {section.lastTested ?? 'Not tested'}
                  </span>
                </div>
              </div>

              {isExpanded && tested && (
                <div className="border-t border-border p-3 space-y-2">
                  <div>
                    <div className="text-xs text-text-muted font-semibold mb-1">Evidence</div>
                    <ul className="text-xs text-text-secondary space-y-0.5">
                      {section.evidence.map((e, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <span className="text-text-muted mt-0.5">-</span>
                          <span>{e}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="text-xs text-text-muted font-semibold mb-1">Citations</div>
                    <div className="flex flex-wrap gap-1">
                      {section.citations.map((c, i) => (
                        <span key={i} className="text-xs bg-bg-primary px-2 py-0.5 rounded text-text-secondary font-mono">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
