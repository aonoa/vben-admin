import type {
  api_admin_service_v1_ModuleAuthorizationChange,
  api_admin_service_v1_ModuleAuthorizationQuery,
  api_admin_service_v1_ModuleAuthorizationReply,
  api_admin_service_v1_ModuleMemberGrant,
  api_admin_service_v1_ModuleOption,
  api_admin_service_v1_ModuleRoleGrant,
  api_admin_service_v1_ModuleScopePreview,
} from '#/api/generated';

import { AdminServiceService } from '#/api/generated';

export type ModuleTarget =
  Required<api_admin_service_v1_ModuleAuthorizationQuery>;
export type ModuleMember = api_admin_service_v1_ModuleMemberGrant;
export type ModuleRole = api_admin_service_v1_ModuleRoleGrant;
export type ModuleChange = api_admin_service_v1_ModuleAuthorizationChange;
export type ScopePreview = api_admin_service_v1_ModuleScopePreview;
type Reply = api_admin_service_v1_ModuleAuthorizationReply;
type Option = api_admin_service_v1_ModuleOption;

function normalize<T>(input: T): T {
  if (Array.isArray(input)) return input.map((item) => normalize(item)) as T;
  if (input && typeof input === 'object') {
    return Object.fromEntries(
      Object.entries(input).map(([key, value]) => [
        key.replaceAll(/_([a-z])/g, (_, letter: string) =>
          letter.toUpperCase(),
        ),
        normalize(value),
      ]),
    ) as T;
  }
  return input;
}

export function options(items: Option[] = []) {
  return items.flatMap((item) =>
    item.id ? [{ label: item.name || item.id, value: item.id }] : [],
  );
}

export async function listManagedModules() {
  const data = normalize(
    await AdminServiceService.adminServiceListManagedModules(),
  );
  return {
    organizationId: data.organizationId,
    platform: data.platform === true,
    items: (data.items ?? []).flatMap((item) =>
      item.code && item.version
        ? [
            {
              value: `${item.code}@${item.version}`,
              label: `${item.name} · ${item.code}@${item.version}`,
              code: item.code,
              version: item.version,
            },
          ]
        : [],
    ),
  };
}

function authorization(raw: Reply, target: ModuleTarget) {
  const result = normalize(raw);
  if (
    !result.revision ||
    result.target?.moduleCode !== target.moduleCode ||
    result.target.organizationId !== target.organizationId ||
    result.target.version !== target.version
  ) {
    throw new Error('模块或组织已变化，请刷新');
  }
  return {
    target,
    revision: result.revision,
    state: result.state ?? 'closed',
    platform: result.platform === true,
    administrator: result.administrator === true,
    published: result.published === true,
    permissions: result.permissions ?? [],
    operations: options(result.operations),
    users: options(result.users),
    departments: options(result.departments),
    organizationRoles: options(result.organizationRoles),
    roles: result.roles ?? [],
    members: result.members ?? [],
  };
}

export async function getModuleAuthorization(target: ModuleTarget) {
  return authorization(
    await AdminServiceService.adminServiceGetModuleAuthorization(target),
    target,
  );
}

export type ModuleAuthorization = Awaited<
  ReturnType<typeof getModuleAuthorization>
>;

export function grantCommand(
  current: ModuleAuthorization,
  change: ModuleChange,
) {
  const command: ModuleChange = {
    target: { ...current.target },
    revision: current.revision,
    action: change.action,
  };
  if (change.action === 'configure')
    command.permissions = [...(change.permissions ?? [])];
  if (change.role) {
    const role = change.role;
    command.role = {
      id: role.id,
      organizationRole: role.organizationRole,
      name: role.name?.trim(),
      enabled: role.enabled,
      scope: role.scope,
      departments:
        role.scope === 'custom_depts' ? [...(role.departments ?? [])] : [],
      permissions: [...(role.permissions ?? [])],
    };
  }
  if (change.member) {
    const member = change.member;
    command.member = { userId: member.userId };
    if (['assign', 'join', 'restore'].includes(change.action ?? '')) {
      command.member.roles = [...(member.roles ?? [])];
      command.member.expires = member.expires
        ? new Date(member.expires).toISOString()
        : '';
    }
    if (change.action === 'delegate' && member.delegation) {
      command.member.delegation = {
        departments: [...(member.delegation.departments ?? [])],
        permissions: [...(member.delegation.permissions ?? [])],
        users: [...(member.delegation.users ?? [])],
      };
    }
  }
  return command;
}

export async function changeModuleAuthorization(
  command: ModuleChange,
  preview: boolean,
) {
  const result =
    await AdminServiceService.adminServiceChangeModuleAuthorization({
      requestBody: { ...command, preview },
    });
  return authorization(result, command.target as ModuleTarget);
}
