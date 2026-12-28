import { describe, expect, it, vi } from 'vitest';

import { deploymentReady, manageDeployment } from './module-deployment';

const manage = vi.hoisted(() => vi.fn());
vi.mock('#/api/generated', () => ({
  AdminServiceService: { adminServiceManageModuleDeployment: manage },
}));

describe('module deployment', () => {
  const request = {
    action: 'install',
    code: 'crm',
    version: '2.3.0',
    mode: 'existing',
    notify: false,
  };
  const data = {
    environment: 'local',
    online: true,
    node: 'test',
    database: 'crm_test',
    plan: {
      ...request,
      node: 'test',
      environment: 'local',
      database: 'crm_test',
      digest: 'signed',
      steps: [
        { action: 'skip', code: 'notify' },
        { action: 'start', code: 'contract' },
      ],
    },
  };
  it('requires the current selection, binding, heartbeat and unblocked preview', () => {
    expect(deploymentReady(data, request)).toBe(true);
    for (const patch of [
      { online: false },
      { paused: true },
      { node: 'different' },
      { database: 'other' },
      { plan: { ...data.plan, blockers: ['引用冲突'] } },
    ]) {
      expect(deploymentReady({ ...data, ...patch }, request)).toBe(false);
    }
    for (const change of [
      { notify: true },
      { version: '2.4.0' },
      { mode: 'create' },
      { action: 'uninstall' },
    ])
      expect(deploymentReady(data, { ...request, ...change })).toBe(false);
  });
  it('uses the generated API and preserves the approved digest and attempt', async () => {
    const retry = {
      action: 'retry',
      task: 'job',
      digest: 'approved',
      attempt: 2,
    };
    await manageDeployment(retry);
    expect(manage).toHaveBeenCalledWith({ requestBody: retry });
  });
});
