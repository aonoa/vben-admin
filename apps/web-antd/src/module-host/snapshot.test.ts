import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchEntry } from './remote';
import { normalizeMenus } from './snapshot';

const digest =
  'sha256:ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
const name = 'crm.contract.list';
const path = '/modules/crm/contracts';
const view = 'crm.contract.view';
const reply = {
  items: [
    { component: '/system/demo', name: 'System', path: '/system' },
    { component: '/_core/module/page', name, path },
  ],
  organization_id: 'org-A',
  user_id: 'staff',
  module_frontends: [
    {
      code: 'crm',
      version: '2.3.0',
      entry_digest: digest,
      publication: 'publication',
      revision: 'grants',
      remote_name: 'crm_ui',
      frontend_version: '1.6.0',
      sdk_version: '>=1.0.0 <2.0.0',
      pages: [
        {
          name,
          path,
          expose: './Contracts',
          permission: view,
          grants: [{ code: view, operations: ['contract.ListContracts'] }],
        },
      ],
    },
  ],
};

describe('published pages', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('projects the current user’s grants, not every declared operation', () => {
    const snapshot = normalizeMenus(reply, 'org-A', 'staff');
    expect(snapshot.items).toHaveLength(2);
    expect(snapshot.modules.get(name)).toMatchObject({
      publication: 'publication',
      revision: 'grants',
      digest,
      access: { buttonCodes: [view], permissions: [view] },
    });
  });
  it('rejects stale identity, fake menu routes and incomplete grants without hiding local pages', () => {
    const missing = structuredClone(reply);
    missing.module_frontends[0]?.pages[0]?.grants.splice(0);
    const fake = structuredClone(reply);
    if (fake.items[1]) fake.items[1].path = '/modules/crm/forged';
    for (const result of [
      normalizeMenus(reply, 'org-B', 'staff'),
      normalizeMenus(reply, 'org-A', 'other'),
      normalizeMenus(fake, 'org-A', 'staff'),
      normalizeMenus(missing, 'org-A', 'staff'),
    ]) {
      expect(result.items).toEqual(reply.items.slice(0, 1));
      expect(result.modules.size).toBe(0);
    }
  });
  it('only fetches pinned same-origin bytes without credentials and rejects replacements', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response('abc'))
      .mockResolvedValueOnce(new Response('changed'));
    vi.stubGlobal('fetch', fetcher);
    const { signal } = new AbortController();
    await expect(fetchEntry('../crm', '2.3.0', digest, signal)).rejects.toThrow(
      'invalid_entry',
    );
    expect(fetcher).not.toHaveBeenCalled();
    await expect(
      fetchEntry('crm', '2.3.0', digest, signal),
    ).resolves.toHaveProperty('byteLength', 3);
    expect(fetcher).toHaveBeenCalledWith(
      '/module-assets/crm/2.3.0/remoteEntry.js',
      expect.objectContaining({ credentials: 'omit', redirect: 'error' }),
    );
    await expect(fetchEntry('crm', '2.3.0', digest, signal)).rejects.toThrow(
      'invalid_digest',
    );
  });
});
