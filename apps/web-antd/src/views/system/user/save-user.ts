import type { UserListItem } from '#/api';

import { addOrganizationMember, AddUser, getRoleList, UpdateUser } from '#/api';
import { upsertUserDeptBinding } from '#/api/system/user-dept-binding';
import { upsertUserRoleBinding } from '#/api/system/user-role-binding';

import { mergeRoleIds } from './helpers';

interface SaveUserParams {
  data: Omit<UserListItem, 'id'>;
  isDefaultOrganization: boolean;
  organizationId: string;
  roleIds: Array<number | string>;
  userId?: string;
}

export async function saveUserWithBindings({
  data,
  isDefaultOrganization,
  organizationId,
  roleIds,
  userId,
}: SaveUserParams) {
  let selectedRoles = roleIds;
  if (isDefaultOrganization) {
    const roles = await getRoleList({ organizationId, pageSize: 1000 });
    const defaultRole = roles.items.find((item) => item.value === 'default');
    selectedRoles = mergeRoleIds(roleIds, [defaultRole?.id]);
  }

  if (userId) {
    await UpdateUser(userId, data);
    await upsertUserRoleBinding(userId, organizationId, selectedRoles);
    await upsertUserDeptBinding(userId, organizationId, data.dept);
    return;
  }

  const user = await AddUser(data);
  await addOrganizationMember(organizationId, user.id, data.dept);
  await upsertUserRoleBinding(user.id, organizationId, selectedRoles);
}
