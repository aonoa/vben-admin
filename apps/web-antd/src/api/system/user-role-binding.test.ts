import { describe, expect, it, vi } from 'vitest';

import { getBindingRoleIds, getUserRoleBinding } from './user-role-binding';

const get = vi.hoisted(() => vi.fn());

vi.mock('#/api/request', () => ({
  requestClient: { get },
}));

describe('user role bindings', () => {
  it('keeps an empty role list even when the scalar field defaults to zero', async () => {
    get.mockResolvedValueOnce({ role_id: '0', role_ids: [] });
    const binding = await getUserRoleBinding('member', 'second-org');

    expect(getBindingRoleIds(binding)).toEqual([]);
    expect(getBindingRoleIds({ roleId: '0', roleIds: [] })).toEqual([]);
  });

  it('keeps explicit zero without turning blank values into zero', () => {
    expect(getBindingRoleIds({ role_ids: [0, '0', 2] })).toEqual([0, 2]);
    expect(getBindingRoleIds({ roleIds: ['', ' ', '2'] })).toEqual([2]);
    expect(getBindingRoleIds({ roleId: '5' })).toEqual([5]);
    expect(getBindingRoleIds()).toEqual([]);
  });
});
