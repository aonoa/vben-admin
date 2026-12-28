import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveUserWithBindings } from './save-user';

const api = vi.hoisted(() => ({
  addOrganizationMember: vi.fn(),
  AddUser: vi.fn(),
  getRoleList: vi.fn(),
  UpdateUser: vi.fn(),
  upsertUserDeptBinding: vi.fn(),
  upsertUserRoleBinding: vi.fn(),
}));

vi.mock('#/api', () => api);
vi.mock('#/api/system/user-dept-binding', () => api);
vi.mock('#/api/system/user-role-binding', () => api);

const data = {
  create_time: '',
  dept: '12',
  email: 'member@example.test',
  nickname: 'Member',
  remark: '',
  status: 1,
  username: 'member',
};

describe('save user in current organization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.AddUser.mockResolvedValue({ id: 'new-user' });
    api.getRoleList.mockResolvedValue({
      items: [{ id: '0', value: 'default' }],
    });
  });

  it('creates membership with the department before assigning roles', async () => {
    await saveUserWithBindings({
      data,
      isDefaultOrganization: true,
      organizationId: 'default-org',
      roleIds: [2],
    });

    expect(api.addOrganizationMember).toHaveBeenCalledWith(
      'default-org',
      'new-user',
      '12',
    );
    expect(api.addOrganizationMember).toHaveBeenCalledBefore(
      api.upsertUserRoleBinding,
    );
    expect(api.upsertUserRoleBinding).toHaveBeenCalledWith(
      'new-user',
      'default-org',
      [2, 0],
    );
    expect(api.upsertUserDeptBinding).not.toHaveBeenCalled();
  });

  it('does not read or write roles in another organization', async () => {
    await saveUserWithBindings({
      data,
      isDefaultOrganization: false,
      organizationId: 'second-org',
      roleIds: [7],
    });

    expect(api.getRoleList).not.toHaveBeenCalled();
    expect(api.addOrganizationMember).toHaveBeenCalledExactlyOnceWith(
      'second-org',
      'new-user',
      '12',
    );
    expect(api.upsertUserRoleBinding).toHaveBeenCalledExactlyOnceWith(
      'new-user',
      'second-org',
      [7],
    );
  });

  it('does not assign roles if membership creation fails', async () => {
    api.addOrganizationMember.mockRejectedValueOnce(new Error('not saved'));
    await expect(
      saveUserWithBindings({
        data,
        isDefaultOrganization: false,
        organizationId: 'second-org',
        roleIds: [7],
      }),
    ).rejects.toThrow('not saved');
    expect(api.upsertUserRoleBinding).not.toHaveBeenCalled();
  });

  it('updates an existing member without adding the user again', async () => {
    await saveUserWithBindings({
      data,
      isDefaultOrganization: false,
      organizationId: 'second-org',
      roleIds: [7],
      userId: 'member',
    });
    expect(api.UpdateUser).toHaveBeenCalledWith('member', data);
    expect(api.addOrganizationMember).not.toHaveBeenCalled();
    expect(api.upsertUserDeptBinding).toHaveBeenCalledWith(
      'member',
      'second-org',
      '12',
    );
  });
});
