import type { MountPage, PlatformSDK } from './contract';

import { describe, expect, it, vi } from 'vitest';

import crm from './examples/crm.json';
import { createModuleHost } from './host';

const route = 'crm.contract.list';
const entry = 'crm_ui_1_6_0/Contracts';
const view = 'crm.contract.view';
const approve = 'crm.contract.approve';
const context = {
  locale: 'zh-CN',
  organizationId: 'org-A',
  theme: 'light',
  userId: 'user-1',
};
const access = {
  activeMember: true,
  buttonCodes: [approve],
  moduleCode: 'crm',
  moduleVersion: '2.3.0',
  organizationId: context.organizationId,
  permissions: [view],
  routes: [route],
  userId: context.userId,
};

function setup() {
  const container = document.createElement('div');
  const unmount = vi.fn();
  const mount = vi.fn<MountPage>(() => ({ unmount }));
  const load = vi.fn<() => Promise<{ mount: MountPage }>>(async () => ({
    mount,
  }));
  const request = vi.fn().mockResolvedValue('ok');
  const navigate = vi.fn();
  const host = createModuleHost(container, {
    loaders: new Map([[entry, load]]),
    navigate,
    request,
  });
  function sdk(): PlatformSDK {
    const call = mount.mock.calls.at(-1);
    if (!call) {
      throw new Error('expected page to mount');
    }
    return call[1];
  }
  return { container, host, load, mount, navigate, request, sdk, unmount };
}

describe('crm page contract', () => {
  it.each([
    { framework: 'Vue', loader: () => import('./examples/crm-vue') },
    { framework: 'React', loader: () => import('./examples/crm-react') },
  ])('mounts and unloads a $framework page', async ({ loader }) => {
    const { container, host, load, request } = setup();
    request.mockResolvedValue({
      items: [{ id: 'sample', title: '示例合同', approved: false }],
    });
    load.mockImplementation(loader);
    await host.open(crm, route, context, access);
    await vi.waitFor(() => expect(container.textContent).toContain('org-A'));
    await vi.waitFor(() => expect(container.textContent).toContain('示例合同'));
    expect(container.textContent).not.toContain('审批合同');

    const other = { ...context, organizationId: 'org-B' };
    await host.open(crm, route, other, {
      ...access,
      organizationId: other.organizationId,
      permissions: [view, approve],
    });
    await vi.waitFor(() => expect(container.textContent).toContain('org-B'));
    expect(container.textContent).not.toContain('org-A');
    expect(container.textContent).toContain('审批合同');
    host.unmount();
    host.unmount();
    expect(container.childNodes).toHaveLength(0);
  });

  it.each([
    { protocol_version: 2 },
    { schema_version: 2 },
    { sdk_version: '>=2.0.0 <3.0.0' },
    { sdk_version: '>=0.9.0 <1.0.0' },
    { sdk_version: '*' },
  ])('refuses an incompatible preview %o before loading', async (override) => {
    const { host, load } = setup();
    await expect(
      host.open({ ...crm, ...override }, route, context, access),
    ).rejects.toThrow('incompatible_version');
    expect(load).not.toHaveBeenCalled();
  });

  it.each([
    { activeMember: false },
    { moduleCode: 'erp' },
    { moduleVersion: '2.2.0' },
    { organizationId: 'org-B' },
    { permissions: [approve] },
    { routes: [] },
    { userId: 'user-2' },
  ])('refuses unauthorized access %o before loading', async (override) => {
    const { host, load } = setup();
    await expect(
      host.open(crm, route, context, { ...access, ...override }),
    ).rejects.toThrow('access_denied');
    expect(load).not.toHaveBeenCalled();
  });

  it('only exposes granted operations, buttons and routes', async () => {
    const { host, navigate, request, sdk } = setup();
    const extra = 'erp.order.view';
    const session = { ...context, token: 'private' };
    await host.open(crm, route, session, {
      ...access,
      buttonCodes: [extra],
      permissions: [view, approve, extra],
    });
    const page = sdk();
    expect(page.context).toEqual(context);
    expect(Object.isFrozen(page.context)).toBe(true);
    expect(page.can(approve)).toBe(false);
    expect(page.can(extra)).toBe(false);
    expect(page.can('crm.unknown')).toBe(false);
    expect(() => page.navigate('erp.order.list')).toThrow('access_denied');
    page.navigate(route);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(route);
    await expect(page.request('workflow.StartApproval')).rejects.toThrow(
      'access_denied',
    );
    await expect(page.request('erp.ListOrders')).rejects.toThrow(
      'access_denied',
    );
    await expect(page.request('contract.ListContracts')).resolves.toBe('ok');
    expect(request).toHaveBeenCalledExactlyOnceWith(
      'contract.ListContracts',
      undefined,
      context,
      page.signal,
    );
    host.unmount();
  });

  it('rejects the old SDK and late requests after membership is revoked', async () => {
    const { host, request, sdk, unmount } = setup();
    await host.open(crm, route, context, access);
    const page = sdk();
    await expect(page.request('contract.ApproveContract')).rejects.toThrow(
      'access_denied',
    );
    const pending = Promise.withResolvers<string>();
    request.mockReturnValueOnce(pending.promise);
    const result = page.request('contract.ListContracts');
    await expect(
      host.open(crm, route, context, { ...access, activeMember: false }),
    ).rejects.toThrow('access_denied');
    expect(page.signal.aborted).toBe(true);
    pending.resolve('stale data');
    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    await expect(page.request('contract.ListContracts')).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(request).toHaveBeenCalledTimes(1);
    host.unmount();
    expect(unmount).toHaveBeenCalledTimes(1);
  });

  it('discards a late load after A → B → A, even for the same route', async () => {
    const { host, load, mount, sdk } = setup();
    const pending = Promise.withResolvers<{ mount: MountPage }>();
    load.mockReturnValueOnce(pending.promise);
    const first = host.open(crm, route, context, access);
    await host.open(
      crm,
      route,
      { ...context, organizationId: 'org-B' },
      {
        ...access,
        organizationId: 'org-B',
        permissions: [view, approve],
      },
    );
    const previous = sdk();
    expect(previous.can(approve)).toBe(true);
    await host.open(crm, route, context, access);
    expect(previous.can(approve)).toBe(false);
    const stale = vi.fn();
    pending.resolve({ mount: stale });
    await first;
    expect(stale).not.toHaveBeenCalled();
    expect(mount).toHaveBeenCalledTimes(2);
    expect(sdk().context.organizationId).toBe('org-A');
    host.unmount();
  });

  it('rejects unknown exports and allows an explicit retry after load failure', async () => {
    const { host, load, mount } = setup();
    await expect(
      host.open({ ...crm, remote_name: 'unknown' }, route, context, access),
    ).rejects.toThrow('unknown_export');
    expect(load).not.toHaveBeenCalled();
    load.mockRejectedValueOnce(new Error('load failed'));
    await expect(host.open(crm, route, context, access)).rejects.toThrow(
      'load failed',
    );
    expect(mount).not.toHaveBeenCalled();
    await host.open(crm, route, context, access);
    expect(mount).toHaveBeenCalledTimes(1);
    host.unmount();
  });

  it('cleans up a partial mount before retrying', async () => {
    const { container, host, mount, sdk } = setup();
    mount.mockImplementationOnce((element) => {
      element.textContent = 'partial content';
      throw new Error('mount failed');
    });
    await expect(host.open(crm, route, context, access)).rejects.toThrow(
      'mount failed',
    );
    expect(container.childNodes).toHaveLength(0);
    expect(sdk().signal.aborted).toBe(true);
    await host.open(crm, route, context, access);
    expect(sdk().signal.aborted).toBe(false);
    host.unmount();
  });
});
