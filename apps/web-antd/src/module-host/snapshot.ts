import type { RouteRecordStringComponent } from '@vben/types';

import type { AccessSnapshot, ModulePreview } from './contract';

import type {
  api_admin_service_v1_GetCurrentUserMenusReply,
  api_admin_service_v1_ModuleFrontend,
} from '#/api/generated';

type Frontend = api_admin_service_v1_ModuleFrontend;
export type MenuResponse =
  | (Omit<api_admin_service_v1_GetCurrentUserMenusReply, 'items'> & {
      items?: RouteRecordStringComponent[];
      module_frontends?: Frontend[];
      organization_id?: string;
      user_id?: string;
    })
  | RouteRecordStringComponent[];
export interface ModuleRoute {
  access: AccessSnapshot;
  digest: string;
  preview: ModulePreview;
  publication: string;
  revision: string;
}

function field(value: object, name: string) {
  const record = value as Record<string, unknown>;
  const key = name.replaceAll(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
  const result = record[name] ?? record[key];
  return typeof result === 'string' ? result : '';
}

function parseFrontend(
  front: Frontend,
  organizationId: string,
  userId: string,
): ModuleRoute {
  const code = front.code ?? '';
  const version = front.version ?? '';
  const digest = field(front, 'entryDigest');
  const remote = field(front, 'remoteName');
  if (
    !/^[a-z][a-z0-9_]*$/.test(code) ||
    !/^\d+\.\d+\.\d+$/.test(version) ||
    !/^sha256:[a-f0-9]{64}$/.test(digest) ||
    !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(remote) ||
    !front.publication ||
    !front.revision
  )
    throw new Error('invalid_frontend');
  const pages = (front.pages ?? []).map((page) => {
    if (
      !page.name?.startsWith(`${code}.`) ||
      !page.path?.startsWith(`/modules/${code}/`) ||
      !/^([/][a-z0-9_-]+)+$/.test(page.path) ||
      !page.permission ||
      !page.expose?.startsWith('./')
    )
      throw new Error('invalid_page');
    const permissions = (page.grants ?? []).map((grant) => {
      if (
        !grant.code?.startsWith(`${code}.`) ||
        !grant.operations?.length ||
        !grant.operations.every((operation) =>
          /^[a-z][a-z0-9_]*\.[a-zA-Z][a-zA-Z0-9_]*$/.test(operation),
        )
      )
        throw new Error('invalid_operation');
      return {
        permission_code: grant.code,
        public_operations: grant.operations,
      };
    });
    if (!permissions.some((grant) => grant.permission_code === page.permission))
      throw new Error('missing_grant');
    return {
      route_name: page.name,
      path: page.path,
      permission_code: page.permission,
      permissions,
      expose: page.expose,
    };
  });
  const permissions = pages.flatMap((page) =>
    page.permissions.map((grant) => grant.permission_code),
  );
  return {
    access: {
      organizationId,
      userId,
      moduleCode: code,
      moduleVersion: version,
      routes: pages.map((page) => page.route_name),
      activeMember: true,
      permissions,
      buttonCodes: permissions,
    },
    preview: {
      schema_version: 1,
      protocol_version: 1,
      module_code: code,
      module_version: version,
      frontend_version: field(front, 'frontendVersion'),
      remote_name: remote,
      sdk_version: field(front, 'sdkVersion'),
      pages,
    },
    digest,
    publication: front.publication,
    revision: front.revision,
  };
}

export function normalizeMenus(
  reply: MenuResponse,
  organizationId: string,
  userId: string,
) {
  const source = Array.isArray(reply) ? { items: reply } : reply;
  const items = Array.isArray(source?.items) ? source.items : [];
  const modules = new Map<string, ModuleRoute>();
  if (
    organizationId &&
    userId &&
    (source.organizationId ?? source.organization_id) === organizationId &&
    (source.userId ?? source.user_id) === userId
  ) {
    const frontends = source.moduleFrontends ?? source.module_frontends;
    for (const front of Array.isArray(frontends) ? frontends : []) {
      try {
        const snapshot = parseFrontend(front, organizationId, userId);
        for (const page of snapshot.preview.pages) {
          const matches = items.filter(
            (item) => item.name === page.route_name || item.path === page.path,
          );
          if (
            matches.length === 1 &&
            matches[0]?.component === '/_core/module/page' &&
            matches[0].name === page.route_name &&
            matches[0].path === page.path
          ) {
            modules.set(page.route_name, snapshot);
          }
        }
      } catch {
        continue;
      }
    }
  }
  const routes = items.filter((item) =>
    item.component === '/_core/module/page'
      ? modules.has(String(item.name))
      : !item.path?.startsWith('/modules/'),
  );
  return { items: routes, modules };
}
