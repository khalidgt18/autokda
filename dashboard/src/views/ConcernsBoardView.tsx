import { useState } from 'react';

type ConcernStatus = 'open' | 'investigating' | 'deadlock' | 'resolved';

interface AgentPosition {
  agent: string;
  position: string;
  timestamp: string;
}

interface Concern {
  id: string;
  title: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: ConcernStatus;
  raisedBy: string;
  raisedAt: string;
  agentPositions: AgentPosition[];
  history: string[];
}

const MOCK_CONCERNS: Concern[] = [
  {
    id: 'C-15', title: 'Auth token rotation not covered by specs', priority: 'critical', status: 'deadlock',
    raisedBy: 'Guardian', raisedAt: '12:44:41',
    agentPositions: [
      { agent: 'Guardian', position: 'Needs explicit spec section for token rotation lifecycle', timestamp: '12:44:41' },
      { agent: 'SOT', position: 'Covered implicitly in auth-flow.md section 2', timestamp: '12:45:10' },
      { agent: 'Dev', position: 'Cannot implement without clear rotation interval spec', timestamp: '12:46:02' },
    ],
    history: ['Guardian raised concern', 'SOT cited existing spec section', 'Dev disagreed with interpretation', 'Deadlock declared after 3 rounds'],
  },
  {
    id: 'C-14', title: 'Webhook retry logic untested', priority: 'high', status: 'investigating',
    raisedBy: 'QA', raisedAt: '11:30:22',
    agentPositions: [
      { agent: 'QA', position: 'Retry logic in webhook handler has no test coverage', timestamp: '11:30:22' },
      { agent: 'Dev', position: 'Will add retry tests in next iteration', timestamp: '11:35:40' },
    ],
    history: ['QA raised concern during VR-80', 'Dev acknowledged and scheduled fix'],
  },
  {
    id: 'C-13', title: 'Database connection pool exhaustion under load', priority: 'high', status: 'open',
    raisedBy: 'Dev', raisedAt: '10:15:03',
    agentPositions: [
      { agent: 'Dev', position: 'Observed pool exhaustion at 50 concurrent connections', timestamp: '10:15:03' },
    ],
    history: ['Dev raised concern from container logs'],
  },
  {
    id: 'C-12', title: 'Rate limiting edge case in auth endpoints', priority: 'medium', status: 'open',
    raisedBy: 'QA', raisedAt: '09:45:11',
    agentPositions: [
      { agent: 'QA', position: 'Rate limiter allows burst over threshold briefly', timestamp: '09:45:11' },
    ],
    history: ['QA raised during verification run VR-85'],
  },
  {
    id: 'C-11', title: 'Missing error codes in API response spec', priority: 'medium', status: 'investigating',
    raisedBy: 'Guardian', raisedAt: '09:20:00',
    agentPositions: [
      { agent: 'Guardian', position: 'Spec only defines 200/400/500 but implementation has 401/403/404/409', timestamp: '09:20:00' },
      { agent: 'SOT', position: 'Updating spec to include all error codes', timestamp: '09:22:15' },
    ],
    history: ['Guardian flagged spec gap', 'SOT began spec update'],
  },
  {
    id: 'C-10', title: 'Pagination cursor format inconsistency', priority: 'low', status: 'resolved',
    raisedBy: 'QA', raisedAt: '08:30:00',
    agentPositions: [
      { agent: 'QA', position: 'Cursor format differs between list endpoints', timestamp: '08:30:00' },
      { agent: 'Dev', position: 'Standardized to base64-encoded cursor', timestamp: '09:00:00' },
    ],
    history: ['QA raised inconsistency', 'Dev fixed in AK-38', 'QA verified fix in VR-86', 'Resolved'],
  },
  {
    id: 'C-09', title: 'Healthcheck endpoint missing from spec', priority: 'low', status: 'resolved',
    raisedBy: 'Guardian', raisedAt: '08:00:00',
    agentPositions: [
      { agent: 'Guardian', position: 'No healthcheck endpoint defined', timestamp: '08:00:00' },
      { agent: 'SOT', position: 'Added to api-contracts.md', timestamp: '08:10:00' },
    ],
    history: ['Guardian raised', 'SOT added spec', 'Resolved'],
  },
];

const COLUMNS: { status: ConcernStatus; label: string; colorClass: string; borderClass: string }[] = [
  { status: 'open', label: 'Open', colorClass: 'text-concern-open', borderClass: 'border-concern-open' },
  { status: 'investigating', label: 'Investigating', colorClass: 'text-concern-investigating', borderClass: 'border-concern-investigating' },
  { status: 'deadlock', label: 'Deadlock', colorClass: 'text-concern-deadlock', borderClass: 'border-concern-deadlock' },
  { status: 'resolved', label: 'Resolved', colorClass: 'text-concern-resolved', borderClass: 'border-concern-resolved' },
];

const PRIORITY_BADGE: Record<Concern['priority'], string> = {
  critical: 'bg-red-900/50 text-red-300',
  high: 'bg-orange-900/50 text-orange-300',
  medium: 'bg-yellow-900/50 text-yellow-300',
  low: 'bg-gray-700/50 text-gray-300',
};

export function ConcernsBoardView() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="p-4 h-full overflow-x-auto">
      <h2 className="text-2xl font-semibold text-text-primary mb-4">Concerns Board</h2>

      <div className="flex gap-4 min-w-[1000px] h-[calc(100%-3rem)]">
        {COLUMNS.map(col => {
          const concerns = MOCK_CONCERNS.filter(c => c.status === col.status);
          return (
            <div key={col.status} className="flex-1 flex flex-col min-w-[240px]">
              <div className={`flex items-center gap-2 pb-2 mb-2 border-b-2 ${col.borderClass}`}>
                <span className={`text-sm font-semibold ${col.colorClass}`}>{col.label}</span>
                <span className="text-xs text-text-muted bg-bg-card px-1.5 py-0.5 rounded">{concerns.length}</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2">
                {concerns.map(concern => {
                  const isExpanded = expandedId === concern.id;
                  return (
                    <div
                      key={concern.id}
                      className="bg-bg-card border border-border rounded-lg cursor-pointer hover:bg-bg-secondary transition-colors"
                      onClick={() => setExpandedId(isExpanded ? null : concern.id)}
                    >
                      {concern.status === 'deadlock' && (
                        <div className="bg-red-900/40 text-red-300 text-xs font-semibold px-3 py-1 rounded-t-lg text-center">
                          Needs Your Input
                        </div>
                      )}
                      <div className="p-3">
                        <div className="flex items-start gap-2 mb-1">
                          <span className={`text-xs px-1.5 py-0.5 rounded font-medium shrink-0 ${PRIORITY_BADGE[concern.priority]}`}>
                            {concern.priority}
                          </span>
                          <span className="text-xs text-text-muted font-mono">{concern.id}</span>
                        </div>
                        <div className="text-sm text-text-primary mt-1">{concern.title}</div>
                        <div className="flex items-center justify-between mt-2 text-xs text-text-muted">
                          <span>{concern.agentPositions.length} agent positions</span>
                          <span>{concern.raisedAt}</span>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="border-t border-border p-3 space-y-3">
                          <div>
                            <div className="text-xs text-text-muted font-semibold mb-1">Agent Positions</div>
                            <div className="space-y-2">
                              {concern.agentPositions.map((ap, i) => (
                                <div key={i} className="bg-bg-primary rounded p-2">
                                  <div className="flex items-center gap-2 text-xs mb-1">
                                    <span className="font-semibold text-text-primary">{ap.agent}</span>
                                    <span className="text-text-muted">{ap.timestamp}</span>
                                  </div>
                                  <div className="text-xs text-text-secondary">{ap.position}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <div className="text-xs text-text-muted font-semibold mb-1">History</div>
                            <ul className="text-xs text-text-secondary space-y-0.5">
                              {concern.history.map((h, i) => (
                                <li key={i} className="flex items-start gap-1">
                                  <span className="text-text-muted mt-0.5">{i + 1}.</span>
                                  <span>{h}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
                {concerns.length === 0 && (
                  <div className="text-center text-text-muted text-xs py-8">No concerns</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
