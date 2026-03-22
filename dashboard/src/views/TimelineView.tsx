import { useState } from 'react';

type AgentName = 'SOT' | 'Master' | 'Guardian' | 'Dev' | 'QA';
type EventType = 'spec_update' | 'dispatch' | 'concern' | 'container' | 'verification' | 'decision' | 'heartbeat';

interface TimelineEvent {
  id: string;
  timestamp: string;
  agent: AgentName;
  eventType: EventType;
  description: string;
  storyId?: string;
  hasReasoning: boolean;
}

const AGENT_COLORS: Record<AgentName, string> = {
  SOT: 'bg-agent-sot',
  Master: 'bg-agent-master',
  Guardian: 'bg-agent-guardian',
  Dev: 'bg-agent-dev',
  QA: 'bg-agent-qa',
};

const AGENT_TEXT_COLORS: Record<AgentName, string> = {
  SOT: 'text-agent-sot',
  Master: 'text-agent-master',
  Guardian: 'text-agent-guardian',
  Dev: 'text-agent-dev',
  QA: 'text-agent-qa',
};

const EVENT_TYPE_LABELS: Record<EventType, { label: string; className: string }> = {
  spec_update: { label: 'Spec Update', className: 'bg-purple-900/50 text-purple-300' },
  dispatch: { label: 'Dispatch', className: 'bg-blue-900/50 text-blue-300' },
  concern: { label: 'Concern', className: 'bg-yellow-900/50 text-yellow-300' },
  container: { label: 'Container', className: 'bg-orange-900/50 text-orange-300' },
  verification: { label: 'Verification', className: 'bg-pink-900/50 text-pink-300' },
  decision: { label: 'Decision', className: 'bg-green-900/50 text-green-300' },
  heartbeat: { label: 'Heartbeat', className: 'bg-gray-700/50 text-gray-400' },
};

const MOCK_EVENTS: TimelineEvent[] = [
  { id: 'E-20', timestamp: '12:45:03', agent: 'SOT', eventType: 'spec_update', description: 'Updated confidence for api-contracts.md section 3 to 87%', hasReasoning: false },
  { id: 'E-19', timestamp: '12:44:58', agent: 'Master', eventType: 'dispatch', description: 'Dispatched story AK-42 to Dev Agent container dev-7', storyId: 'AK-42', hasReasoning: true },
  { id: 'E-18', timestamp: '12:44:41', agent: 'Guardian', eventType: 'concern', description: 'Raised concern C-15: auth token rotation not covered by specs', hasReasoning: true },
  { id: 'E-17', timestamp: '12:44:30', agent: 'Dev', eventType: 'container', description: 'Container dev-7 started for story AK-42 branch feature/user-settings', storyId: 'AK-42', hasReasoning: true },
  { id: 'E-16', timestamp: '12:43:55', agent: 'QA', eventType: 'verification', description: 'Verification run VR-88 completed: 14/16 use cases passed', hasReasoning: true },
  { id: 'E-15', timestamp: '12:42:00', agent: 'Master', eventType: 'heartbeat', description: 'System heartbeat: 5 agents active, 3 containers running', hasReasoning: false },
  { id: 'E-14', timestamp: '12:40:15', agent: 'Dev', eventType: 'container', description: 'Container dev-3 started for story AK-41 branch fix/error-codes', storyId: 'AK-41', hasReasoning: true },
  { id: 'E-13', timestamp: '12:38:22', agent: 'Master', eventType: 'dispatch', description: 'Dispatched story AK-41 to Dev Agent (injected story)', storyId: 'AK-41', hasReasoning: true },
  { id: 'E-12', timestamp: '12:35:00', agent: 'Guardian', eventType: 'concern', description: 'Investigating concern C-11: missing error codes in API spec', hasReasoning: true },
  { id: 'E-11', timestamp: '12:32:45', agent: 'QA', eventType: 'verification', description: 'Verification run VR-87 started for story AK-40', storyId: 'AK-40', hasReasoning: true },
  { id: 'E-10', timestamp: '12:30:00', agent: 'SOT', eventType: 'spec_update', description: 'Indexed 3 new spec sections from data-model.md', hasReasoning: false },
  { id: 'E-09', timestamp: '12:28:15', agent: 'Master', eventType: 'decision', description: 'YOLO decision: auto-approved AK-41 priority escalation', hasReasoning: true },
  { id: 'E-08', timestamp: '12:25:00', agent: 'Dev', eventType: 'container', description: 'Container dev-5 stopped (story AK-40 completed)', storyId: 'AK-40', hasReasoning: false },
  { id: 'E-07', timestamp: '12:22:30', agent: 'QA', eventType: 'verification', description: 'Verification run VR-86 completed: 12/12 use cases passed', hasReasoning: true },
];

const ALL_AGENTS: AgentName[] = ['SOT', 'Master', 'Guardian', 'Dev', 'QA'];
const ALL_EVENT_TYPES: EventType[] = ['spec_update', 'dispatch', 'concern', 'container', 'verification', 'decision', 'heartbeat'];

export function TimelineView() {
  const [agentFilter, setAgentFilter] = useState<AgentName | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<EventType | 'all'>('all');
  const [storyFilter, setStoryFilter] = useState<string>('');

  const filteredEvents = MOCK_EVENTS.filter(e => {
    if (agentFilter !== 'all' && e.agent !== agentFilter) return false;
    if (typeFilter !== 'all' && e.eventType !== typeFilter) return false;
    if (storyFilter && (!e.storyId || !e.storyId.toLowerCase().includes(storyFilter.toLowerCase()))) return false;
    return true;
  });

  return (
    <div className="p-6 h-full overflow-y-auto">
      <h2 className="text-2xl font-semibold text-text-primary mb-4">Timeline</h2>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 mb-6 bg-bg-card border border-border rounded-lg p-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted">Agent:</span>
          <select
            value={agentFilter}
            onChange={e => setAgentFilter(e.target.value as AgentName | 'all')}
            className="bg-bg-primary border border-border rounded px-2 py-1 text-sm text-text-primary focus:outline-none focus:border-agent-master"
          >
            <option value="all">All Agents</option>
            {ALL_AGENTS.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted">Type:</span>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value as EventType | 'all')}
            className="bg-bg-primary border border-border rounded px-2 py-1 text-sm text-text-primary focus:outline-none focus:border-agent-master"
          >
            <option value="all">All Types</option>
            {ALL_EVENT_TYPES.map(t => <option key={t} value={t}>{EVENT_TYPE_LABELS[t].label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted">Story:</span>
          <input
            type="text"
            value={storyFilter}
            onChange={e => setStoryFilter(e.target.value)}
            placeholder="e.g. AK-42"
            className="bg-bg-primary border border-border rounded px-2 py-1 text-sm text-text-primary font-mono w-24 focus:outline-none focus:border-agent-master"
          />
        </div>
        <span className="text-xs text-text-muted ml-auto">{filteredEvents.length} events</span>
      </div>

      {/* Timeline */}
      <div className="relative ml-6">
        {/* Vertical line */}
        <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />

        <div className="space-y-4">
          {filteredEvents.map(event => {
            const typeLabel = EVENT_TYPE_LABELS[event.eventType];
            return (
              <div key={event.id} className="relative flex items-start gap-4 pl-10">
                {/* Dot on timeline */}
                <div className={`absolute left-1 top-2 w-5 h-5 rounded-full ${AGENT_COLORS[event.agent]} flex items-center justify-center`}>
                  <span className="text-[8px] text-white font-bold">
                    {event.agent[0]}
                  </span>
                </div>

                {/* Event card */}
                <div className="flex-1 bg-bg-card border border-border rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs text-text-muted font-mono">{event.timestamp}</span>
                    <span className={`text-xs font-semibold ${AGENT_TEXT_COLORS[event.agent]}`}>{event.agent}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded ${typeLabel.className}`}>{typeLabel.label}</span>
                    {event.storyId && (
                      <span className="text-xs bg-bg-primary px-1.5 py-0.5 rounded font-mono text-text-secondary">{event.storyId}</span>
                    )}
                  </div>
                  <div className="text-sm text-text-primary">{event.description}</div>
                  {event.hasReasoning && (
                    <button className="mt-2 text-xs text-agent-master hover:text-agent-master/80 transition-colors">
                      Load Reasoning
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center text-text-muted text-sm py-12 pl-10">
            No events match the current filters
          </div>
        )}
      </div>
    </div>
  );
}
