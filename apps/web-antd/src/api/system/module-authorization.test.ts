import { describe, expect, it, vi } from 'vitest';

import {
  changeModuleAuthorization,
  getModuleAuthorization,
  grantCommand,
  listManagedModules,
} from './module-authorization';

const client = vi.hoisted(() => ({
  adminServiceGetModuleAuthorization: vi.fn(),
  adminServiceChangeModuleAuthorization: vi.fn(),
  adminServiceListManagedModules: vi.fn(),
}));
vi.mock('#/api/generated', () => ({ AdminServiceService: client }));

const target = { organizationId: 'org-1', moduleCode: 'crm', version: '2.3.0' };
const raw = {
  target: { organization_id: 'org-1', module_code: 'crm', version: '2.3.0' },
  state: 'enabled',
  revision: 'r1',
  organization_roles: [{ id: '0', name: '默认角色' }],
  roles: [
    {
      id: 'local',
      name: '主管',
      organization_role: '0',
      scope: 'all',
      permissions: ['read'],
    },
  ],
  members: [
    {
      user_id: 'user',
      preview: [{ permission: 'read', all: true }],
      roles: [],
    },
  ],
};
describe('module authorization', () => {
  it('normalizes server field names and preserves explicit role 0', async () => {
    client.adminServiceListManagedModules.mockResolvedValueOnce({
      items: [{ code: 'crm', name: '客户', version: '2.3.0' }],
      organization_id: 'org-1',
    });
    const managed = await listManagedModules();
    expect(managed.items[0]?.value).toBe('crm@2.3.0');
    expect(managed.organizationId).toBe('org-1');
    client.adminServiceGetModuleAuthorization.mockResolvedValueOnce(raw);
    const result = await getModuleAuthorization(target);
    expect(result.roles[0]?.organizationRole).toBe('0');
    expect(result.organizationRoles[0]?.value).toBe('0');
    expect(result.members[0]?.userId).toBe('user');
    expect(result.published).toBe(false);
    const change = grantCommand(result, {
      action: 'save_role',
      role: { ...result.roles[0], departments: ['12'] },
    });
    expect(change.role?.departments).toEqual([]);
    expect(change.role?.organizationRole).toBe('0');
  });
  it('previews and submits one immutable join, without echoing management or calculated fields', async () => {
    client.adminServiceGetModuleAuthorization.mockResolvedValueOnce(raw);
    const result = await getModuleAuthorization(target);
    const roles = ['local'];
    const command = grantCommand(result, {
      action: 'join',
      member: {
        ...result.members[0],
        roles,
        delegation: { users: ['injected'] },
        expires: '2027-05-01T08:00:00+08:00',
      },
    });
    roles.push('other');
    expect(command.member).toEqual({
      userId: 'user',
      roles: ['local'],
      expires: '2027-05-01T00:00:00.000Z',
    });
    client.adminServiceChangeModuleAuthorization.mockResolvedValue(raw);
    for (const preview of [true, false]) {
      await changeModuleAuthorization(command, preview);
      expect(
        client.adminServiceChangeModuleAuthorization,
      ).toHaveBeenLastCalledWith({
        requestBody: { ...command, preview, revision: 'r1', target },
      });
    }
    expect(
      grantCommand(result, { action: 'assign', member: result.members[0] })
        .member?.roles,
    ).toEqual([]);
    expect(
      grantCommand(result, { action: 'configure', permissions: [] })
        .permissions,
    ).toEqual([]);
  });
  it('rejects stale organization, module or version responses', async () => {
    for (const changed of [
      { organizationId: 'org-2' },
      { moduleCode: 'erp' },
      { version: '2.4.0' },
    ]) {
      client.adminServiceGetModuleAuthorization.mockResolvedValueOnce(raw);
      await expect(
        getModuleAuthorization({ ...target, ...changed }),
      ).rejects.toThrow('模块或组织已变化');
    }
  });
});
