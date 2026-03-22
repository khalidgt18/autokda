import { useState } from 'react';

interface YoloDecision {
  id: string;
  query: string;
  decision: string;
  confidence: number;
  requestingAgent: string;
  agentColor: string;
  timestamp: string;
  status: 'pending' | 'accepted' | 'overridden';
}

const MOCK_DECISIONS: YoloDecision[] = [
  {
    id: 'Y-12', query: 'Should we escalate AK-41 priority to high due to spec gap dependency?',
    decision: 'Yes, escalate. The missing error codes block two downstream stories and the Guardian flagged it as a concern.',
    confidence: 82, requestingAgent: 'Master', agentColor: 'text-agent-master', timestamp: '12:28:15', status: 'pending',
  },
  {
    id: 'Y-11', query: 'Can we proceed with base64-encoded cursors as the standard pagination format?',
    decision: 'Proceed. Base64 is widely supported and consistent with the existing token format.',
    confidence: 91, requestingAgent: 'Dev', agentColor: 'text-agent-dev', timestamp: '12:15:00', status: 'accepted',
  },
  {
    id: 'Y-10', query: 'Should the healthcheck endpoint include database connectivity status?',
    decision: 'Yes, include DB check. The spec implies infrastructure health should be comprehensive.',
    confidence: 76, requestingAgent: 'Dev', agentColor: 'text-agent-dev', timestamp: '12:05:30', status: 'pending',
  },
  {
    id: 'Y-09', query: 'Is it acceptable to use exponential backoff with jitter for webhook retries?',
    decision: 'Yes, exponential backoff with jitter is industry standard and matches the spec intent.',
    confidence: 95, requestingAgent: 'Dev', agentColor: 'text-agent-dev', timestamp: '11:50:00', status: 'accepted',
  },
  {
    id: 'Y-08', query: 'Should we add rate limiting to the healthcheck endpoint?',
    decision: 'No, healthcheck should be unthrottled for monitoring tools.',
    confidence: 88, requestingAgent: 'Guardian', agentColor: 'text-agent-guardian', timestamp: '11:40:00', status: 'accepted',
  },
  {
    id: 'Y-07', query: 'Can the QA agent skip verification of deprecated XML response format?',
    decision: 'Yes, skip. The XML format story was marked obsolete by the Master agent.',
    confidence: 94, requestingAgent: 'QA', agentColor: 'text-agent-qa', timestamp: '11:30:00', status: 'accepted',
  },
  {
    id: 'Y-06', query: 'Should we auto-merge AK-38 since all verification checks passed?',
    decision: 'No, hold for human review. PR contains schema migration which requires manual approval.',
    confidence: 67, requestingAgent: 'Master', agentColor: 'text-agent-master', timestamp: '11:15:00', status: 'pending',
  },
];

function confidenceBadge(c: number): string {
  if (c >= 80) return 'bg-green-900/50 text-green-300';
  if (c >= 50) return 'bg-yellow-900/50 text-yellow-300';
  return 'bg-red-900/50 text-red-300';
}

export function YoloQueueView() {
  const [decisions, setDecisions] = useState(MOCK_DECISIONS);
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'overridden'>('all');

  const filtered = decisions.filter(d => filter === 'all' || d.status === filter);
  const pendingCount = decisions.filter(d => d.status === 'pending').length;

  function handleAccept(id: string) {
    setDecisions(prev => prev.map(d => d.id === id ? { ...d, status: 'accepted' as const } : d));
  }

  function handleOverride(id: string) {
    setDecisions(prev => prev.map(d => d.id === id ? { ...d, status: 'overridden' as const } : d));
  }

  return (
    <div className="max-w-3xl mx-auto p-6 overflow-y-auto h-full">
      <div className="flex items-center gap-4 mb-6">
        <h2 className="text-2xl font-semibold text-text-primary">YOLO Queue</h2>
        {pendingCount > 0 && (
          <span className="text-xs bg-amber-900/30 text-amber-300 px-2 py-1 rounded font-medium">
            {pendingCount} pending
          </span>
        )}
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-4">
        {(['all', 'pending', 'accepted', 'overridden'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded transition-colors ${
              filter === f ? 'bg-bg-card text-text-primary' : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'pending' && pendingCount > 0 && (
              <span className="ml-1 bg-amber-900/50 text-amber-300 px-1 rounded text-[10px]">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* Decisions List */}
      <div className="space-y-3">
        {filtered.map(d => (
          <div key={d.id} className="bg-bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs text-text-muted font-mono">{d.id}</span>
              <span className={`text-xs font-semibold ${d.agentColor}`}>{d.requestingAgent}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${confidenceBadge(d.confidence)}`}>
                {d.confidence}%
              </span>
              <span className="text-xs text-text-muted ml-auto">{d.timestamp}</span>
            </div>

            <div className="mb-2">
              <div className="text-xs text-text-muted mb-0.5">Query</div>
              <div className="text-sm text-text-primary">{d.query}</div>
            </div>

            <div className="mb-3">
              <div className="text-xs text-text-muted mb-0.5">Decision</div>
              <div className="text-sm text-text-secondary bg-bg-primary rounded p-2">{d.decision}</div>
            </div>

            {d.status === 'pending' ? (
              <div className="flex gap-2">
                <button
                  onClick={() => handleAccept(d.id)}
                  className="text-xs px-3 py-1.5 bg-green-900/50 text-green-300 hover:bg-green-900/70 rounded transition-colors"
                >
                  Accept
                </button>
                <button
                  onClick={() => handleOverride(d.id)}
                  className="text-xs px-3 py-1.5 bg-red-900/50 text-red-300 hover:bg-red-900/70 rounded transition-colors"
                >
                  Override
                </button>
              </div>
            ) : (
              <span className={`text-xs px-2 py-1 rounded ${
                d.status === 'accepted' ? 'bg-green-900/30 text-green-400' : 'bg-red-900/30 text-red-400'
              }`}>
                {d.status === 'accepted' ? 'Accepted' : 'Overridden'}
              </span>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center text-text-muted text-sm py-12">
            No decisions match the current filter
          </div>
        )}
      </div>
    </div>
  );
}
