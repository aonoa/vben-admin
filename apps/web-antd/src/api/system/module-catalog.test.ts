import { describe, expect, it, vi } from 'vitest';

import { getModuleCatalog } from './module-catalog';

const fetchCatalog = vi.hoisted(() => vi.fn());

vi.mock('#/api/generated', () => ({
  AdminServiceService: { adminServiceGetModuleCatalog: fetchCatalog },
}));

describe('module catalog', () => {
  it('normalizes the admin snapshot without losing conflicts or optional dependencies', async () => {
    fetchCatalog.mockResolvedValueOnce({
      discovery_state: 'connected',
      environment: 'local',
      modules: [
        {
          artifact_digest: 'module',
          code: 'crm',
          conflict: true,
          frontend_version: '1.6.0',
          operations: [
            {
              dependencies: [
                {
                  kind: 'optional',
                  operation: 'notify.SendNotice',
                  required: false,
                  state: 'missing_manifest',
                },
              ],
              feature_name: '合同管理',
              permission_code: 'crm.contract.approve',
            },
          ],
        },
      ],
      observed_at: '2026-12-28T00:00:00Z',
      services: [
        {
          artifact_digest: 'expected',
          consumers: ['crm@2.3.0 / crm.contract'],
          healthy: 0,
          instances: [
            { artifact_digest: 'actual', healthy: true, id: 'instance-1' },
          ],
          state: 'digest_mismatch',
        },
      ],
    });
    const result = await getModuleCatalog();
    expect(result.discoveryState).toBe('connected');
    expect(result.modules[0]).toMatchObject({
      artifactDigest: 'module',
      conflict: true,
      frontendVersion: '1.6.0',
      operations: [
        {
          dependencies: [{ required: false, state: 'missing_manifest' }],
          featureName: '合同管理',
          permissionCode: 'crm.contract.approve',
        },
      ],
    });
    expect(result.services[0]).toMatchObject({
      artifactDigest: 'expected',
      healthy: 0,
      instances: [{ artifactDigest: 'actual', healthy: true }],
      state: 'digest_mismatch',
    });
  });

  it('keeps discovery failures distinct from an empty healthy catalog', async () => {
    fetchCatalog.mockResolvedValueOnce({ discoveryState: 'unavailable' });
    expect(await getModuleCatalog()).toMatchObject({
      discoveryState: 'unavailable',
      modules: [],
      services: [],
    });
  });
});
