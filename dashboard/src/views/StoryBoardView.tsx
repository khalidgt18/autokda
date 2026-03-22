import { useState } from 'react';

type StoryStatus = 'backlog' | 'in-dev' | 'verifying' | 'in-review' | 'validated' | 'done' | 'obsolete';

interface Story {
  id: string;
  title: string;
  branch: string;
  status: StoryStatus;
  verificationStatus: 'pending' | 'passing' | 'failing' | 'not-started';
  injected: boolean;
  assignedContainer?: string;
}

const MOCK_STORIES: Story[] = [
  { id: 'AK-45', title: 'Implement webhook retry with exponential backoff', branch: 'feature/webhook-retry', status: 'backlog', verificationStatus: 'not-started', injected: false },
  { id: 'AK-44', title: 'Add OAuth2 PKCE support', branch: 'feature/oauth-pkce', status: 'backlog', verificationStatus: 'not-started', injected: true },
  { id: 'AK-43', title: 'Fix rate limiting burst behavior', branch: 'fix/rate-limit-burst', status: 'backlog', verificationStatus: 'not-started', injected: false },
  { id: 'AK-42', title: 'User settings preferences API', branch: 'feature/user-settings', status: 'in-dev', verificationStatus: 'not-started', injected: false, assignedContainer: 'dev-7' },
  { id: 'AK-41', title: 'Add missing error codes to API responses', branch: 'fix/error-codes', status: 'in-dev', verificationStatus: 'not-started', injected: true, assignedContainer: 'dev-3' },
  { id: 'AK-40', title: 'Database connection pool optimization', branch: 'fix/db-pool', status: 'verifying', verificationStatus: 'passing', injected: false, assignedContainer: 'qa-2' },
  { id: 'AK-39', title: 'Add healthcheck endpoint', branch: 'feature/healthcheck', status: 'verifying', verificationStatus: 'failing', injected: false, assignedContainer: 'qa-1' },
  { id: 'AK-38', title: 'Standardize pagination cursors', branch: 'fix/pagination-cursor', status: 'in-review', verificationStatus: 'passing', injected: false },
  { id: 'AK-37', title: 'Session expiry handling', branch: 'fix/session-expiry', status: 'validated', verificationStatus: 'passing', injected: false },
  { id: 'AK-36', title: 'Schema migration rollback support', branch: 'feature/migration-rollback', status: 'validated', verificationStatus: 'passing', injected: false },
  { id: 'AK-35', title: 'User CRUD endpoints', branch: 'feature/user-crud', status: 'done', verificationStatus: 'passing', injected: false },
  { id: 'AK-34', title: 'Basic auth flow', branch: 'feature/auth-basic', status: 'done', verificationStatus: 'passing', injected: false },
  { id: 'AK-33', title: 'Legacy XML response format', branch: 'feature/xml-response', status: 'obsolete', verificationStatus: 'not-started', injected: false },
];

const COLUMNS: { status: StoryStatus; label: string }[] = [
  { status: 'backlog', label: 'Backlog' },
  { status: 'in-dev', label: 'In Dev' },
  { status: 'verifying', label: 'Verifying' },
  { status: 'in-review', label: 'In Review' },
  { status: 'validated', label: 'Validated' },
  { status: 'done', label: 'Done' },
  { status: 'obsolete', label: 'Obsolete' },
];

const VERIFICATION_BADGE: Record<Story['verificationStatus'], { label: string; className: string }> = {
  'not-started': { label: 'Not Started', className: 'bg-gray-700/50 text-gray-400' },
  'pending': { label: 'Pending', className: 'bg-yellow-900/50 text-yellow-300' },
  'passing': { label: 'Passing', className: 'bg-green-900/50 text-green-300' },
  'failing': { label: 'Failing', className: 'bg-red-900/50 text-red-300' },
};

export function StoryBoardView() {
  const [_filter] = useState<'all' | 'injected'>('all');

  return (
    <div className="p-4 h-full overflow-x-auto">
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-2xl font-semibold text-text-primary">Story Board</h2>
        <span className="text-xs text-text-muted">{MOCK_STORIES.length} stories</span>
        <div className="flex items-center gap-2 ml-auto text-xs text-text-muted">
          <span className="flex items-center gap-1">
            <span className="w-3 h-0.5 bg-agent-dev inline-block rounded" />
            Injected story
          </span>
        </div>
      </div>

      <div className="flex gap-3 min-w-[1400px] h-[calc(100%-3rem)]">
        {COLUMNS.map(col => {
          const stories = MOCK_STORIES.filter(s => s.status === col.status);
          return (
            <div key={col.status} className="flex-1 flex flex-col min-w-[180px]">
              <div className="flex items-center gap-2 pb-2 mb-2 border-b border-border">
                <span className="text-sm font-semibold text-text-primary">{col.label}</span>
                <span className="text-xs text-text-muted bg-bg-card px-1.5 py-0.5 rounded">{stories.length}</span>
              </div>
              <div className="flex-1 overflow-y-auto space-y-2">
                {stories.map(story => {
                  const badge = VERIFICATION_BADGE[story.verificationStatus];
                  return (
                    <div
                      key={story.id}
                      className={`bg-bg-card border rounded-lg p-3 ${
                        story.injected ? 'border-l-2 border-l-agent-dev border-t-border border-r-border border-b-border' : 'border-border'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs text-text-muted font-mono">{story.id}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded ${badge.className}`}>{badge.label}</span>
                      </div>
                      <div className="text-sm text-text-primary mb-2">{story.title}</div>
                      <div className="text-xs text-text-muted font-mono truncate">{story.branch}</div>
                      {story.assignedContainer && (
                        <div className="text-xs text-agent-dev mt-1 font-mono">{story.assignedContainer}</div>
                      )}
                    </div>
                  );
                })}
                {stories.length === 0 && (
                  <div className="text-center text-text-muted text-xs py-8">Empty</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
