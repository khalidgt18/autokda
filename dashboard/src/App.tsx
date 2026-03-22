import { useState } from 'react';
import { ConfigView } from './views/ConfigView';
import { DashboardView } from './views/DashboardView';
import { ConfidenceMapView } from './views/ConfidenceMapView';
import { ConcernsBoardView } from './views/ConcernsBoardView';
import { StoryBoardView } from './views/StoryBoardView';
import { TimelineView } from './views/TimelineView';
import { CostView } from './views/CostView';
import { YoloQueueView } from './views/YoloQueueView';
import { EvidenceView } from './views/EvidenceView';
import { SolicitationBar } from './components/SolicitationBar';

const TABS = [
  'Dashboard', 'Confidence', 'Concerns', 'Stories',
  'Timeline', 'Cost', 'YOLO Queue', 'Evidence', 'Config',
] as const;

type Tab = typeof TABS[number];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Dashboard');

  return (
    <div className="flex flex-col h-screen bg-bg-primary">
      {/* Top Bar */}
      <div className="h-12 bg-bg-secondary border-b border-border flex items-center px-4 gap-4 shrink-0">
        <span className="font-semibold text-text-primary">AutoKDA</span>
        <div className="flex-1" />
        <span className="text-xs text-text-muted px-2 py-1 bg-amber-900/30 text-amber-300 rounded">
          YOLO
        </span>
        <button className="text-xs text-text-secondary hover:text-text-primary px-2 py-1 border border-border rounded">
          Pause
        </button>
        <button className="text-xs text-text-secondary hover:text-text-primary px-2 py-1 border border-border rounded">
          Stop
        </button>
      </div>

      {/* Tab Bar */}
      <div className="h-10 bg-bg-secondary border-b border-border flex items-center px-4 gap-1 overflow-x-auto shrink-0">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 text-sm rounded transition-colors ${
              activeTab === tab
                ? 'bg-bg-card text-text-primary'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* View Area */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'Dashboard' && <DashboardView />}
        {activeTab === 'Confidence' && <ConfidenceMapView />}
        {activeTab === 'Concerns' && <ConcernsBoardView />}
        {activeTab === 'Stories' && <StoryBoardView />}
        {activeTab === 'Timeline' && <TimelineView />}
        {activeTab === 'Cost' && <CostView />}
        {activeTab === 'YOLO Queue' && <YoloQueueView />}
        {activeTab === 'Evidence' && <EvidenceView />}
        {activeTab === 'Config' && <ConfigView />}
      </div>

      {/* Solicitation Bar */}
      <SolicitationBar />
    </div>
  );
}

export default App;
