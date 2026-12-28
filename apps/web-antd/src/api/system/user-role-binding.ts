import type { api_admin_service_v1_UserRoleBindingItem } from '#/api/generated';

import { requestClient } from '#/api/request';

export type UserRoleBindingItem = api_admin_service_v1_UserRoleBindingItem;

type RawUserRoleBindingItem = UserRoleBindingItem & {
  create_time?: string;
  organization_id?: string;
  role_id?: number | string;
  role_ids?: Array<number | string>;
  update_time?: string;
  user_id?: string;
};

function normalizeRoleIds(
  roleIds?: Array<number | string> | null | number | string,
) {
  const values = Array.isArray(roleIds) ? roleIds : [roleIds];
  const ids = values
    .filter((item) => String(item ?? '').trim() !== '')
    .map(Number)
    .filter((item) => Number.isFinite(item) && item >= 0);
  return [...new Set(ids)];
}

function normalizeBinding(
  binding: RawUserRoleBindingItem,
): UserRoleBindingItem {
  const roleId = binding.roleId ?? binding.role_id;
  return {
    ...binding,
    createTime: binding.createTime ?? binding.create_time,
    organizationId: binding.organizationId ?? binding.organization_id,
    roleId: roleId === undefined ? undefined : String(roleId),
    roleIds: getBindingRoleIds(binding).map(String),
    updateTime: binding.updateTime ?? binding.update_time,
    userId: binding.userId ?? binding.user_id,
  };
}

export function getBindingRoleIds(binding?: RawUserRoleBindingItem) {
  return normalizeRoleIds(
    binding?.roleIds ??
      binding?.role_ids ??
      binding?.roleId ??
      binding?.role_id,
  );
}

export async function listUserRoleBindings() {
  const reply = await requestClient.get<{ items?: RawUserRoleBindingItem[] }>(
    '/admin-api/v1/user-role-bindings',
  );
  return {
    ...reply,
    items: (reply.items ?? []).map((item) => normalizeBinding(item)),
  };
}

export async function getUserRoleBinding(
  userId: string,
  organizationId?: string,
) {
  if (!userId || !organizationId) {
    return undefined;
  }
  const reply = await requestClient.get<RawUserRoleBindingItem>(
    `/admin-api/v1/user-role-bindings/${userId}`,
    {
      params: {
        organizationId,
      },
    },
  );
  return normalizeBinding(reply);
}

export async function upsertUserRoleBinding(
  userId: string,
  organizationId: string,
  roleIds: Array<number | string> | number | string,
) {
  if (!organizationId) {
    return undefined;
  }
  const ids = normalizeRoleIds(roleIds);
  if (ids.length === 0) {
    return deleteUserRoleBinding(userId, organizationId);
  }
  const reply = await requestClient.put<RawUserRoleBindingItem>(
    `/admin-api/v1/user-role-bindings/${userId}`,
    {
      organizationId,
      userId,
      roleId: String(ids[0]),
      roleIds: ids.map(String),
    },
  );
  return normalizeBinding(reply);
}

export async function deleteUserRoleBinding(
  userId: string,
  organizationId?: string,
) {
  return requestClient.delete(`/admin-api/v1/user-role-bindings/${userId}`, {
    params: {
      organizationId,
    },
  });
}
