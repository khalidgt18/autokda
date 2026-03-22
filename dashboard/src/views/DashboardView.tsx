import { useState } from 'react';

interface DocItem {
  name: string;
  type: 'spec' | 'doc';
  sections: number;
}

interface BlackboardPost {
  id: string;
  agent: string;
  agentColor: string;
  message: string;
  timestamp: string;
}

const SPECS: DocItem[] = [
  { name: 'system-architecture.md', type: 'spec', sections: 12 },
  { name: 'api-contracts.md', type: 'spec', sections: 8 },
  { name: 'data-model.md', type: 'spec', sections: 6 },
  { name: 'auth-flow.md', type: 'spec', sections: 4 },
  { name: 'deployment.md', type: 'spec', sections: 3 },
];

const DOCS: DocItem[] = [
  { name: 'onboarding.md', type: 'doc', sections: 5 },
  { name: 'runbook.md', type: 'doc', sections: 7 },
  { name: 'adr-001-database.md', type: 'doc', sections: 3 },
  { name: 'adr-002-auth.md', type: 'doc', sections: 2 },
];

const BLACKBOARD_POSTS: BlackboardPost[] = [
  { id: '1', agent: 'SOT', agentColor: 'text-agent-sot', message: 'Updated confidence for api-contracts.md section 3 to 87%', timestamp: '12:45:03' },
  { id: '2', agent: 'Master', agentColor: 'text-agent-master', message: 'Dispatched story AK-42 to Dev Agent container dev-7', timestamp: '12:44:58' },
  { id: '3', agent: 'Guardian', agentColor: 'text-agent-guardian', message: 'Raised concern C-15: auth token rotation not covered by specs', timestamp: '12:44:41' },
  { id: '4', agent: 'Dev', agentColor: 'text-agent-dev', message: 'Container dev-7 started for story AK-42 branch feature/user-settings', timestamp: '12:44:30' },
  { id: '5', agent: 'QA', agentColor: 'text-agent-qa', message: 'Verification run VR-88 completed: 14/16 use cases passed', timestamp: '12:43:55' },
];

export function DashboardView() {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<'specs' | 'docs' | null>('specs');

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Document Explorer */}
        <div className="w-[300px] shrink-0 bg-bg-secondary border-r border-border overflow-y-auto">
          <div className="p-3">
            <h3 className="text-sm font-semibold text-text-primary mb-3 uppercase tracking-wider">Documents</h3>

            {/* Specs Section */}
            <button
              onClick={() => setExpandedSection(expandedSection === 'specs' ? null : 'specs')}
              className="flex items-center gap-2 w-full text-left text-sm text-text-secondary hover:text-text-primary py-1.5"
            >
              <span className="text-xs">{expandedSection === 'specs' ? '\u25BC' : '\u25B6'}</span>
              <span className="font-medium">/specs/</span>
              <span className="text-text-muted text-xs ml-auto">{SPECS.length}</span>
            </button>
            {expandedSection === 'specs' && (
              <div className="ml-4 mb-2">
                {SPECS.map(doc => (
                  <button
                    key={doc.name}
                    onClick={() => setSelectedNode(doc.name)}
                    className={`block w-full text-left text-sm py-1 px-2 rounded truncate ${
                      selectedNode === doc.name
                        ? 'bg-bg-card text-text-primary'
                        : 'text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    {doc.name}
                    <span className="text-text-muted text-xs ml-1">({doc.sections})</span>
                  </button>
                ))}
              </div>
            )}

            {/* Docs Section */}
            <button
              onClick={() => setExpandedSection(expandedSection === 'docs' ? null : 'docs')}
              className="flex items-center gap-2 w-full text-left text-sm text-text-secondary hover:text-text-primary py-1.5"
            >
              <span className="text-xs">{expandedSection === 'docs' ? '\u25BC' : '\u25B6'}</span>
              <span className="font-medium">/docs/</span>
              <span className="text-text-muted text-xs ml-auto">{DOCS.length}</span>
            </button>
            {expandedSection === 'docs' && (
              <div className="ml-4 mb-2">
                {DOCS.map(doc => (
                  <button
                    key={doc.name}
                    onClick={() => setSelectedNode(doc.name)}
                    className={`block w-full text-left text-sm py-1 px-2 rounded truncate ${
                      selectedNode === doc.name
                        ? 'bg-bg-card text-text-primary'
                        : 'text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    {doc.name}
                    <span className="text-text-muted text-xs ml-1">({doc.sections})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center Panel - System Map */}
        <div className="flex-1 flex items-center justify-center bg-bg-primary border-r border-border relative">
          <div className="absolute top-3 left-3 text-xs text-text-muted uppercase tracking-wider font-semibold bg-bg-secondary/80 px-2 py-1 rounded">
            Live System Map
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full border-2 border-border flex items-center justify-center">
              <svg className="w-8 h-8 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p className="text-text-muted text-sm">React Flow graph will render here</p>
            <p className="text-text-muted text-xs mt-1">Agents, containers, and data flows</p>
          </div>
          {/* Placeholder agent nodes */}
          <div className="absolute top-16 left-8 flex flex-col gap-3">
            {[
              { label: 'SOT Agent', color: 'border-agent-sot', status: 'Idle' },
              { label: 'Master Agent', color: 'border-agent-master', status: 'Thinking' },
              { label: 'Guardian Agent', color: 'border-agent-guardian', status: 'Idle' },
              { label: 'Dev Agent', color: 'border-agent-dev', status: 'Executing' },
              { label: 'QA Agent', color: 'border-agent-qa', status: 'Verifying' },
            ].map(a => (
              <div key={a.label} className={`bg-bg-card border-l-2 ${a.color} rounded px-3 py-1.5 text-xs`}>
                <span className="text-text-primary">{a.label}</span>
                <span className="text-text-muted ml-2">{a.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Detail Drawer */}
        <div className="w-[420px] shrink-0 bg-bg-secondary overflow-y-auto">
          <div className="p-4">
            {selectedNode ? (
              <>
                <h3 className="text-sm font-semibold text-text-primary mb-3">{selectedNode}</h3>
                <div className="space-y-3">
                  <div className="bg-bg-card border border-border rounded p-3">
                    <div className="text-xs text-text-muted mb-1">Confidence</div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-bg-primary rounded-full overflow-hidden">
                        <div className="h-full bg-confidence-high rounded-full" style={{ width: '78%' }} />
                      </div>
                      <span className="text-sm text-text-primary font-mono">78%</span>
                    </div>
                  </div>
                  <div className="bg-bg-card border border-border rounded p-3">
                    <div className="text-xs text-text-muted mb-1">Last Verified</div>
                    <div className="text-sm text-text-secondary">2 minutes ago by QA Agent</div>
                  </div>
                  <div className="bg-bg-card border border-border rounded p-3">
                    <div className="text-xs text-text-muted mb-1">Active Concerns</div>
                    <div className="text-sm text-concern-open">1 open concern</div>
                  </div>
                  <div className="bg-bg-card border border-border rounded p-3">
                    <div className="text-xs text-text-muted mb-1">Linked Stories</div>
                    <div className="text-sm text-text-secondary">AK-42, AK-38</div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full min-h-[200px]">
                <p className="text-text-muted text-sm">Select a node or document to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Strip - Blackboard Feed */}
      <div className="h-36 shrink-0 bg-bg-secondary border-t border-border overflow-y-auto">
        <div className="px-4 py-2">
          <h4 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Blackboard Feed</h4>
          <div className="space-y-1">
            {BLACKBOARD_POSTS.map(post => (
              <div key={post.id} className="flex items-start gap-2 text-xs py-1">
                <span className="text-text-muted font-mono shrink-0">{post.timestamp}</span>
                <span className={`font-semibold shrink-0 ${post.agentColor}`}>[{post.agent}]</span>
                <span className="text-text-secondary">{post.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
