import { useState } from 'react';

interface UseCase {
  name: string;
  status: 'pass' | 'fail' | 'skip';
  duration: string;
  screenshot?: string;
}

interface VerificationRun {
  id: string;
  storyId: string;
  storyTitle: string;
  timestamp: string;
  duration: string;
  passCount: number;
  failCount: number;
  skipCount: number;
  useCases: UseCase[];
}

const MOCK_RUNS: VerificationRun[] = [
  {
    id: 'VR-88', storyId: 'AK-42', storyTitle: 'User settings preferences API',
    timestamp: '12:43:55', duration: '4m 12s', passCount: 14, failCount: 2, skipCount: 0,
    useCases: [
      { name: 'GET /api/settings returns user preferences', status: 'pass', duration: '1.2s' },
      { name: 'PUT /api/settings updates preferences', status: 'pass', duration: '0.8s' },
      { name: 'Settings persist across sessions', status: 'pass', duration: '2.1s' },
      { name: 'Invalid settings payload returns 400', status: 'pass', duration: '0.5s' },
      { name: 'Unauthorized access returns 401', status: 'pass', duration: '0.3s' },
      { name: 'Settings schema validation', status: 'pass', duration: '0.9s' },
      { name: 'Default settings for new users', status: 'pass', duration: '1.5s' },
      { name: 'Concurrent settings updates', status: 'fail', duration: '3.4s', screenshot: 'screenshot_vr88_8.png' },
      { name: 'Settings export as JSON', status: 'pass', duration: '0.7s' },
      { name: 'Settings import from JSON', status: 'pass', duration: '1.1s' },
      { name: 'Rate limiting on settings endpoint', status: 'pass', duration: '2.0s' },
      { name: 'Settings audit log', status: 'pass', duration: '0.6s' },
      { name: 'Partial settings update', status: 'pass', duration: '0.8s' },
      { name: 'Settings max payload size', status: 'fail', duration: '1.8s', screenshot: 'screenshot_vr88_14.png' },
      { name: 'Settings caching behavior', status: 'pass', duration: '1.3s' },
      { name: 'Settings deletion', status: 'pass', duration: '0.4s' },
    ],
  },
  {
    id: 'VR-87', storyId: 'AK-40', storyTitle: 'Database connection pool optimization',
    timestamp: '12:32:45', duration: '6m 30s', passCount: 10, failCount: 0, skipCount: 2,
    useCases: [
      { name: 'Pool initializes with configured size', status: 'pass', duration: '0.5s' },
      { name: 'Connections recycle after timeout', status: 'pass', duration: '3.2s' },
      { name: 'Pool handles 50 concurrent queries', status: 'pass', duration: '5.1s' },
      { name: 'Pool handles 100 concurrent queries', status: 'pass', duration: '8.3s' },
      { name: 'Graceful degradation under exhaustion', status: 'pass', duration: '4.7s' },
      { name: 'Connection health checks', status: 'pass', duration: '1.2s' },
      { name: 'Pool metrics exposed', status: 'pass', duration: '0.8s' },
      { name: 'Dead connection eviction', status: 'pass', duration: '2.4s' },
      { name: 'Pool warm-up on startup', status: 'pass', duration: '1.5s' },
      { name: 'Distributed pool synchronization', status: 'skip', duration: '0s' },
      { name: 'Pool resize without downtime', status: 'skip', duration: '0s' },
      { name: 'Connection leak detection', status: 'pass', duration: '3.0s' },
    ],
  },
  {
    id: 'VR-86', storyId: 'AK-38', storyTitle: 'Standardize pagination cursors',
    timestamp: '12:22:30', duration: '3m 45s', passCount: 12, failCount: 0, skipCount: 0,
    useCases: [
      { name: 'Cursor-based pagination returns correct page', status: 'pass', duration: '1.0s' },
      { name: 'Cursor format is base64-encoded', status: 'pass', duration: '0.3s' },
      { name: 'Invalid cursor returns 400', status: 'pass', duration: '0.2s' },
      { name: 'Empty result set returns no cursor', status: 'pass', duration: '0.4s' },
      { name: 'First page has no previous cursor', status: 'pass', duration: '0.3s' },
      { name: 'Last page has no next cursor', status: 'pass', duration: '0.5s' },
      { name: 'Page size parameter respected', status: 'pass', duration: '0.6s' },
      { name: 'Cursor works with filters', status: 'pass', duration: '0.8s' },
      { name: 'Cursor works with sort order', status: 'pass', duration: '0.7s' },
      { name: 'Consistent across all list endpoints', status: 'pass', duration: '2.1s' },
      { name: 'Cursor stability after data changes', status: 'pass', duration: '1.5s' },
      { name: 'Performance with large datasets', status: 'pass', duration: '3.2s' },
    ],
  },
];

const STATUS_STYLE: Record<UseCase['status'], { label: string; className: string }> = {
  pass: { label: 'PASS', className: 'bg-green-900/50 text-green-300' },
  fail: { label: 'FAIL', className: 'bg-red-900/50 text-red-300' },
  skip: { label: 'SKIP', className: 'bg-gray-700/50 text-gray-400' },
};

export function EvidenceView() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="max-w-4xl mx-auto p-6 overflow-y-auto h-full">
      <h2 className="text-2xl font-semibold text-text-primary mb-6">Verification Evidence</h2>

      <div className="space-y-4">
        {MOCK_RUNS.map(run => {
          const isExpanded = expandedId === run.id;
          const total = run.passCount + run.failCount + run.skipCount;
          const passPercent = total > 0 ? Math.round((run.passCount / total) * 100) : 0;
          const allPassed = run.failCount === 0 && run.skipCount === 0;

          return (
            <div key={run.id} className="bg-bg-card border border-border rounded-lg overflow-hidden">
              <button
                onClick={() => setExpandedId(isExpanded ? null : run.id)}
                className="w-full text-left p-4 hover:bg-bg-secondary transition-colors"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-mono text-text-primary font-semibold">{run.id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    allPassed ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
                  }`}>
                    {allPassed ? 'ALL PASSED' : `${run.failCount} FAILED`}
                  </span>
                  <span className="text-xs text-text-muted ml-auto">{run.timestamp}</span>
                </div>
                <div className="text-sm text-text-secondary mb-2">
                  <span className="font-mono text-text-muted">{run.storyId}</span> {run.storyTitle}
                </div>
                <div className="flex items-center gap-4 text-xs text-text-muted">
                  <span className="text-green-400">{run.passCount} passed</span>
                  {run.failCount > 0 && <span className="text-red-400">{run.failCount} failed</span>}
                  {run.skipCount > 0 && <span className="text-gray-400">{run.skipCount} skipped</span>}
                  <span>Duration: {run.duration}</span>
                  <div className="flex-1" />
                  <div className="w-24 h-1.5 bg-bg-primary rounded-full overflow-hidden">
                    <div className="h-full bg-confidence-high rounded-full" style={{ width: `${passPercent}%` }} />
                  </div>
                  <span>{passPercent}%</span>
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-border">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border text-xs text-text-muted uppercase">
                        <th className="text-left px-4 py-2">Use Case</th>
                        <th className="text-left px-4 py-2 w-20">Status</th>
                        <th className="text-right px-4 py-2 w-20">Duration</th>
                        <th className="text-center px-4 py-2 w-24">Screenshot</th>
                      </tr>
                    </thead>
                    <tbody>
                      {run.useCases.map((uc, i) => {
                        const style = STATUS_STYLE[uc.status];
                        return (
                          <tr key={i} className="border-b border-border last:border-b-0 hover:bg-bg-secondary transition-colors">
                            <td className="px-4 py-2 text-sm text-text-primary">{uc.name}</td>
                            <td className="px-4 py-2">
                              <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${style.className}`}>{style.label}</span>
                            </td>
                            <td className="px-4 py-2 text-xs text-text-muted font-mono text-right">{uc.duration}</td>
                            <td className="px-4 py-2 text-center">
                              {uc.screenshot ? (
                                <div className="inline-block w-16 h-10 bg-bg-primary border border-border rounded overflow-hidden">
                                  <div className="w-full h-full flex items-center justify-center text-[8px] text-text-muted">
                                    {uc.screenshot.replace('screenshot_', '').replace('.png', '')}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-xs text-text-muted">--</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
