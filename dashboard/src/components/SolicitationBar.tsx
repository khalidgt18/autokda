import { useState } from 'react';

interface Solicitation {
  id: string;
  agent: string;
  agentColor: string;
  question: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  timestamp: string;
}

const MOCK_SOLICITATIONS: Solicitation[] = [
  {
    id: 'S-4', agent: 'Guardian', agentColor: 'text-agent-guardian',
    question: 'Concern C-15 is deadlocked. Should token rotation follow a fixed interval (e.g. 24h) or be event-driven?',
    priority: 'critical', timestamp: '12:46:30',
  },
  {
    id: 'S-3', agent: 'Master', agentColor: 'text-agent-master',
    question: 'Story AK-38 has all checks passing. Approve merge to main?',
    priority: 'high', timestamp: '12:40:00',
  },
  {
    id: 'S-2', agent: 'Dev', agentColor: 'text-agent-dev',
    question: 'The spec does not define max settings payload size. What limit should be used? (suggested: 64KB)',
    priority: 'medium', timestamp: '12:35:00',
  },
];

const PRIORITY_BADGE: Record<Solicitation['priority'], string> = {
  critical: 'bg-red-900/50 text-red-300',
  high: 'bg-orange-900/50 text-orange-300',
  medium: 'bg-yellow-900/50 text-yellow-300',
  low: 'bg-gray-700/50 text-gray-300',
};

export function SolicitationBar() {
  const [expanded, setExpanded] = useState(false);
  const [solicitations, setSolicitations] = useState(MOCK_SOLICITATIONS);
  const count = solicitations.length;

  function handleDismiss(id: string) {
    setSolicitations(prev => prev.filter(s => s.id !== id));
  }

  return (
    <div className="shrink-0">
      {/* Expanded panel */}
      {expanded && count > 0 && (
        <div className="bg-bg-secondary border-t border-border max-h-72 overflow-y-auto">
          <div className="p-3 space-y-2">
            {solicitations.map(s => (
              <div key={s.id} className="bg-bg-card border border-border rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-xs font-semibold ${s.agentColor}`}>{s.agent}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY_BADGE[s.priority]}`}>{s.priority}</span>
                  <span className="text-xs text-text-muted font-mono ml-auto">{s.timestamp}</span>
                </div>
                <div className="text-sm text-text-primary mb-3">{s.question}</div>
                <div className="flex gap-2">
                  <button className="text-xs px-3 py-1.5 bg-agent-master hover:bg-agent-master/80 text-white rounded transition-colors">
                    Answer
                  </button>
                  <button
                    onClick={() => handleDismiss(s.id)}
                    className="text-xs px-3 py-1.5 border border-border text-text-secondary hover:text-text-primary rounded transition-colors"
                  >
                    Dismiss
                  </button>
                  <button className="text-xs px-3 py-1.5 border border-border text-text-muted hover:text-text-secondary rounded transition-colors">
                    Defer
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom bar */}
      <div
        className="h-12 bg-bg-secondary border-t border-border flex items-center px-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {count > 0 ? (
          <div className="flex items-center gap-3 w-full">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500" />
            </span>
            <span className="text-sm text-text-primary font-medium">
              {count} pending solicitation{count !== 1 ? 's' : ''}
            </span>
            <span className="text-xs text-text-muted">
              {expanded ? 'Click to collapse' : 'Click to expand'}
            </span>
            <span className="ml-auto text-xs text-text-muted">{expanded ? '\u25BC' : '\u25B2'}</span>
          </div>
        ) : (
          <span className="text-sm text-text-muted">No pending solicitations</span>
        )}
      </div>
    </div>
  );
}
