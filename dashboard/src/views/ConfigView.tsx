import { useState, useEffect } from 'react';
import { SectionCard } from '../components/config/SectionCard';
import { FormField, SelectField } from '../components/config/FormField';
import { send, on } from '../lib/ws';

interface Config {
  github: { remote_url: string; auth_method: string; token: string };
  anthropic: { api_key: string; model_default: string };
  environments: {
    dev: { hosting: string; database: string; runtime: string; url: string };
    prod: { hosting: string; domain: string; deployment_method: string };
  };
  models: {
    architecture_tier: string; development_tier: string;
    validation_tier: string; budget_cap: number | null; budget_period: string;
  };
  system: {
    heartbeat_interval: number; max_concurrent_containers: number;
    verification_timeout: number; blackboard_poll_interval: number;
    yolo_auto_decide_timeout: number;
  };
}

const DEFAULT_CONFIG: Config = {
  github: { remote_url: '', auth_method: 'ssh', token: '' },
  anthropic: { api_key: '', model_default: 'claude-sonnet-4-20250514' },
  environments: {
    dev: { hosting: '', database: '', runtime: '', url: '' },
    prod: { hosting: '', domain: '', deployment_method: 'github-actions' },
  },
  models: {
    architecture_tier: 'claude-opus-4-20250514', development_tier: 'claude-sonnet-4-20250514',
    validation_tier: 'claude-sonnet-4-20250514', budget_cap: null, budget_period: 'monthly',
  },
  system: {
    heartbeat_interval: 60, max_concurrent_containers: 8,
    verification_timeout: 300, blackboard_poll_interval: 5,
    yolo_auto_decide_timeout: 300,
  },
};

const MODEL_OPTIONS = [
  { value: 'opus', label: 'Opus' },
  { value: 'sonnet', label: 'Sonnet' },
  { value: 'haiku', label: 'Haiku' },
];

const BUDGET_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function ConfigView() {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  useEffect(() => {
    const off = on('config.loaded', (data) => {
      setConfig(data as Config);
    });
    send('config.load', {});
    return off;
  }, []);

  function update<K extends keyof Config>(section: K, field: string, value: string | number) {
    setConfig(prev => ({
      ...prev,
      [section]: { ...(prev[section] as Record<string, unknown>), [field]: value },
    }));
  }

  function updateNested(section: 'environments', sub: 'dev' | 'prod', field: string, value: string) {
    setConfig(prev => ({
      ...prev,
      environments: {
        ...prev.environments,
        [sub]: { ...prev.environments[sub], [field]: value },
      },
    }));
  }

  function save() {
    setSaving(true);
    send('user.config_update', config);
    // Optimistic — show success after short delay
    setTimeout(() => {
      setSaving(false);
      setToast({ type: 'success', msg: 'Configuration saved' });
      setTimeout(() => setToast(null), 3000);
    }, 300);
  }

  return (
    <div className="max-w-2xl mx-auto p-6 overflow-y-auto h-full">
      <h2 className="text-2xl font-semibold text-text-primary mb-6">System Configuration</h2>

      {toast && (
        <div className={`mb-4 px-4 py-2 rounded text-sm ${
          toast.type === 'success' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
        }`}>
          {toast.msg}
        </div>
      )}

      <SectionCard title="GitHub Integration">
        <FormField
          label="Remote URL" value={config.github.remote_url}
          onChange={v => update('github', 'remote_url', v)}
          type="url" required placeholder="git@github.com:user/repo.git"
        />
        <SelectField
          label="Auth Method" value={config.github.auth_method}
          onChange={v => update('github', 'auth_method', v)}
          options={[{ value: 'ssh', label: 'SSH' }, { value: 'token', label: 'Token' }]}
        />
        {config.github.auth_method === 'token' && (
          <FormField
            label="Token" value={config.github.token}
            onChange={v => update('github', 'token', v)}
            type="password" placeholder="ghp_..."
          />
        )}
      </SectionCard>

      <SectionCard title="Anthropic API">
        <FormField
          label="API Key" value={config.anthropic.api_key}
          onChange={v => update('anthropic', 'api_key', v)}
          type="password" required placeholder="sk-ant-api03-..."
        />
        <SelectField
          label="Default Model" value={config.anthropic.model_default}
          onChange={v => update('anthropic', 'model_default', v)}
          options={[
            { value: 'claude-opus-4-20250514', label: 'Claude Opus 4' },
            { value: 'claude-sonnet-4-20250514', label: 'Claude Sonnet 4' },
            { value: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5' },
          ]}
        />
      </SectionCard>

      <SectionCard title="Dev Environment">
        <FormField label="Hosting" value={config.environments.dev.hosting}
          onChange={v => updateNested('environments', 'dev', 'hosting', v)} required placeholder="local / aws / gcp" />
        <FormField label="Database" value={config.environments.dev.database}
          onChange={v => updateNested('environments', 'dev', 'database', v)} required placeholder="postgres / mysql / sqlite" />
        <FormField label="Runtime" value={config.environments.dev.runtime}
          onChange={v => updateNested('environments', 'dev', 'runtime', v)} required placeholder="node / python / go" />
        <FormField label="URL" value={config.environments.dev.url}
          onChange={v => updateNested('environments', 'dev', 'url', v)} type="url" placeholder="http://localhost:3000" />
      </SectionCard>

      <SectionCard title="Prod Environment">
        <FormField label="Hosting" value={config.environments.prod.hosting}
          onChange={v => updateNested('environments', 'prod', 'hosting', v)} required placeholder="aws / vercel / railway" />
        <FormField label="Domain" value={config.environments.prod.domain}
          onChange={v => updateNested('environments', 'prod', 'domain', v)} required placeholder="app.example.com" />
        <SelectField label="Deployment Method" value={config.environments.prod.deployment_method}
          onChange={v => updateNested('environments', 'prod', 'deployment_method', v)}
          options={[{ value: 'github-actions', label: 'GitHub Actions' }, { value: 'manual', label: 'Manual' }]} required />
      </SectionCard>

      <SectionCard title="Model Preferences">
        <SelectField label="Architecture Tier" value={config.models.architecture_tier}
          onChange={v => update('models', 'architecture_tier', v)} options={MODEL_OPTIONS} />
        <SelectField label="Development Tier" value={config.models.development_tier}
          onChange={v => update('models', 'development_tier', v)} options={MODEL_OPTIONS} />
        <SelectField label="Validation Tier" value={config.models.validation_tier}
          onChange={v => update('models', 'validation_tier', v)} options={MODEL_OPTIONS} />
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Budget Cap ($)" value={config.models.budget_cap ?? ''}
            onChange={v => update('models', 'budget_cap', v ? Number(v) : '')} type="number" min={0} placeholder="No limit" />
          <SelectField label="Budget Period" value={config.models.budget_period}
            onChange={v => update('models', 'budget_period', v)} options={BUDGET_OPTIONS} />
        </div>
      </SectionCard>

      <SectionCard title="System Parameters">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="Heartbeat Interval (s)" value={config.system.heartbeat_interval}
            onChange={v => update('system', 'heartbeat_interval', Number(v))} type="number" min={5} />
          <FormField label="Max Concurrent Containers" value={config.system.max_concurrent_containers}
            onChange={v => update('system', 'max_concurrent_containers', Number(v))} type="number" min={1} max={32} />
          <FormField label="Verification Timeout (s)" value={config.system.verification_timeout}
            onChange={v => update('system', 'verification_timeout', Number(v))} type="number" min={30} />
          <FormField label="Blackboard Poll Interval (s)" value={config.system.blackboard_poll_interval}
            onChange={v => update('system', 'blackboard_poll_interval', Number(v))} type="number" min={1} />
          <FormField label="YOLO Auto-Decide Timeout (s)" value={config.system.yolo_auto_decide_timeout}
            onChange={v => update('system', 'yolo_auto_decide_timeout', Number(v))} type="number" min={30} />
        </div>
      </SectionCard>

      <button
        onClick={save}
        disabled={saving}
        className="w-full py-3 bg-agent-master hover:bg-agent-master/80 disabled:opacity-50 text-white font-semibold rounded-lg transition-colors"
      >
        {saving ? 'Saving...' : 'Save Configuration'}
      </button>
    </div>
  );
}
