interface AgentCost {
  agent: string;
  agentColor: string;
  modelTier: string;
  tokensUsed: number;
  cost: number;
}

interface ContainerUptime {
  id: string;
  storyId: string;
  startedAt: string;
  duration: string;
  status: 'running' | 'stopped';
}

const MOCK_COSTS: AgentCost[] = [
  { agent: 'SOT Agent', agentColor: 'text-agent-sot', modelTier: 'Sonnet', tokensUsed: 245_000, cost: 1.84 },
  { agent: 'Master Agent', agentColor: 'text-agent-master', modelTier: 'Opus', tokensUsed: 180_000, cost: 5.40 },
  { agent: 'Guardian Agent', agentColor: 'text-agent-guardian', modelTier: 'Sonnet', tokensUsed: 312_000, cost: 2.34 },
  { agent: 'Dev Agent', agentColor: 'text-agent-dev', modelTier: 'Sonnet', tokensUsed: 1_450_000, cost: 10.88 },
  { agent: 'QA Verifier', agentColor: 'text-agent-qa', modelTier: 'Sonnet', tokensUsed: 890_000, cost: 6.68 },
];

const MOCK_CONTAINERS: ContainerUptime[] = [
  { id: 'dev-7', storyId: 'AK-42', startedAt: '12:44:30', duration: '18m', status: 'running' },
  { id: 'dev-3', storyId: 'AK-41', startedAt: '12:40:15', duration: '22m', status: 'running' },
  { id: 'qa-2', storyId: 'AK-40', startedAt: '12:32:45', duration: '30m', status: 'running' },
  { id: 'qa-1', storyId: 'AK-39', startedAt: '12:30:00', duration: '33m', status: 'running' },
  { id: 'dev-5', storyId: 'AK-40', startedAt: '11:45:00', duration: '40m', status: 'stopped' },
  { id: 'dev-4', storyId: 'AK-38', startedAt: '11:00:00', duration: '55m', status: 'stopped' },
];

function formatTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

export function CostView() {
  const totalCost = MOCK_COSTS.reduce((sum, c) => sum + c.cost, 0);
  const totalTokens = MOCK_COSTS.reduce((sum, c) => sum + c.tokensUsed, 0);
  const budgetCap = 50.00;
  const budgetPercent = Math.min(100, (totalCost / budgetCap) * 100);
  const runningContainers = MOCK_CONTAINERS.filter(c => c.status === 'running').length;

  return (
    <div className="max-w-4xl mx-auto p-6 overflow-y-auto h-full">
      <h2 className="text-2xl font-semibold text-text-primary mb-6">Cost & Resources</h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-bg-card border border-border rounded-lg p-4">
          <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Total Cost</div>
          <div className="text-3xl font-bold text-text-primary font-mono">${totalCost.toFixed(2)}</div>
          <div className="text-xs text-text-muted mt-1">this session</div>
        </div>
        <div className="bg-bg-card border border-border rounded-lg p-4">
          <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Total Tokens</div>
          <div className="text-3xl font-bold text-text-primary font-mono">{formatTokens(totalTokens)}</div>
          <div className="text-xs text-text-muted mt-1">across all agents</div>
        </div>
        <div className="bg-bg-card border border-border rounded-lg p-4">
          <div className="text-xs text-text-muted uppercase tracking-wider mb-1">Active Containers</div>
          <div className="text-3xl font-bold text-text-primary font-mono">{runningContainers}</div>
          <div className="text-xs text-text-muted mt-1">of {MOCK_CONTAINERS.length} total</div>
        </div>
      </div>

      {/* Budget Progress */}
      <div className="bg-bg-card border border-border rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-text-secondary font-semibold">Budget Usage</span>
          <span className="text-sm text-text-primary font-mono">${totalCost.toFixed(2)} / ${budgetCap.toFixed(2)}</span>
        </div>
        <div className="h-3 bg-bg-primary rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              budgetPercent >= 90 ? 'bg-confidence-low' : budgetPercent >= 70 ? 'bg-confidence-medium' : 'bg-confidence-high'
            }`}
            style={{ width: `${budgetPercent}%` }}
          />
        </div>
        <div className="text-xs text-text-muted mt-1">{budgetPercent.toFixed(1)}% of monthly budget used</div>
      </div>

      {/* Token Consumption Table */}
      <div className="bg-bg-card border border-border rounded-lg mb-6 overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">Token Consumption by Agent</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border text-xs text-text-muted uppercase">
              <th className="text-left px-4 py-2">Agent</th>
              <th className="text-left px-4 py-2">Model Tier</th>
              <th className="text-right px-4 py-2">Tokens Used</th>
              <th className="text-right px-4 py-2">Cost</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_COSTS.map(row => (
              <tr key={row.agent} className="border-b border-border last:border-b-0 hover:bg-bg-secondary transition-colors">
                <td className={`px-4 py-2.5 text-sm font-medium ${row.agentColor}`}>{row.agent}</td>
                <td className="px-4 py-2.5 text-sm text-text-secondary">{row.modelTier}</td>
                <td className="px-4 py-2.5 text-sm text-text-primary font-mono text-right">{formatTokens(row.tokensUsed)}</td>
                <td className="px-4 py-2.5 text-sm text-text-primary font-mono text-right">${row.cost.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Container Uptime */}
      <div className="bg-bg-card border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold text-text-primary">Container Uptime</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-border text-xs text-text-muted uppercase">
              <th className="text-left px-4 py-2">Container</th>
              <th className="text-left px-4 py-2">Story</th>
              <th className="text-left px-4 py-2">Started</th>
              <th className="text-left px-4 py-2">Duration</th>
              <th className="text-left px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_CONTAINERS.map(c => (
              <tr key={`${c.id}-${c.startedAt}`} className="border-b border-border last:border-b-0 hover:bg-bg-secondary transition-colors">
                <td className="px-4 py-2.5 text-sm text-text-primary font-mono">{c.id}</td>
                <td className="px-4 py-2.5 text-sm text-text-secondary font-mono">{c.storyId}</td>
                <td className="px-4 py-2.5 text-sm text-text-muted font-mono">{c.startedAt}</td>
                <td className="px-4 py-2.5 text-sm text-text-primary">{c.duration}</td>
                <td className="px-4 py-2.5">
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    c.status === 'running' ? 'bg-green-900/50 text-green-300' : 'bg-gray-700/50 text-gray-400'
                  }`}>
                    {c.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
