import type {
  api_admin_service_v1_ModuleCatalogReply,
  api_admin_service_v1_ModuleDependencyItem,
  api_admin_service_v1_ModuleOperationItem,
  api_admin_service_v1_ModulePublicationRequest,
  api_admin_service_v1_ModuleReleaseItem,
  api_admin_service_v1_ServiceInstanceItem,
  api_admin_service_v1_ServiceReleaseItem,
} from '#/api/generated';

import { AdminServiceService } from '#/api/generated';

type Catalog = api_admin_service_v1_ModuleCatalogReply;
type ModuleRelease = api_admin_service_v1_ModuleReleaseItem;
type Operation = api_admin_service_v1_ModuleOperationItem;
type Dependency = api_admin_service_v1_ModuleDependencyItem;
type ServiceRelease = api_admin_service_v1_ServiceReleaseItem;
type Instance = api_admin_service_v1_ServiceInstanceItem;

function field(value: object, name: string) {
  const record = value as Record<string, unknown>;
  const key = name.replaceAll(/[A-Z]/g, (char) => `_${char.toLowerCase()}`);
  const result = record[name] ?? record[key];
  return typeof result === 'string' ? result : '';
}

function normalizeDependency(dependency: Dependency) {
  return {
    code: dependency.code ?? '',
    healthy: dependency.healthy ?? 0,
    kind: dependency.kind ?? '',
    operation: dependency.operation ?? '',
    required: dependency.required === true,
    state: dependency.state ?? 'unknown',
    version: dependency.version ?? '',
  };
}

function normalizeOperation(operation: Operation) {
  return {
    dependencies: (operation.dependencies ?? []).map((dependency) =>
      normalizeDependency(dependency),
    ),
    featureCode: field(operation, 'featureCode'),
    featureName: field(operation, 'featureName'),
    name: operation.name ?? '',
    pageKey: field(operation, 'pageKey'),
    permissionCode: field(operation, 'permissionCode'),
  };
}

function releaseFields(item: ModuleRelease | ServiceRelease) {
  return {
    artifactDigest: field(item, 'artifactDigest'),
    code: item.code ?? '',
    manifestDigest: field(item, 'manifestDigest'),
    version: item.version ?? '',
  };
}

function normalizeModule(item: ModuleRelease) {
  return {
    ...releaseFields(item),
    active: item.active === true,
    historical: item.historical === true,
    revision: item.revision ?? '',
    conflict: item.conflict === true,
    frontendVersion: field(item, 'frontendVersion'),
    name: item.name ?? '',
    operations: (item.operations ?? []).map((operation) =>
      normalizeOperation(operation),
    ),
  };
}

function normalizeInstance(instance: Instance) {
  return {
    artifactDigest: field(instance, 'artifactDigest'),
    healthy: instance.healthy === true,
    id: instance.id ?? '',
  };
}

function normalizeService(item: ServiceRelease) {
  return {
    ...releaseFields(item),
    consumers: item.consumers ?? [],
    healthy: item.healthy ?? 0,
    instances: (item.instances ?? []).map((instance) =>
      normalizeInstance(instance),
    ),
    state: item.state ?? 'unknown',
  };
}

export async function getModuleCatalog() {
  const result: Catalog =
    await AdminServiceService.adminServiceGetModuleCatalog();
  return {
    discoveryState: field(result, 'discoveryState'),
    environment: result.environment ?? '',
    modules: (result.modules ?? []).map((item) => normalizeModule(item)),
    observedAt: field(result, 'observedAt'),
    services: (result.services ?? []).map((item) => normalizeService(item)),
  };
}

export type ModuleCatalog = Awaited<ReturnType<typeof getModuleCatalog>>;

export async function publishModule(
  requestBody: api_admin_service_v1_ModulePublicationRequest,
) {
  const reply = await AdminServiceService.adminServicePublishModule({
    requestBody,
  });
  return {
    digest: reply.digest ?? '',
    entryDigest: field(reply, 'entryDigest'),
    revision: reply.revision ?? '',
    routes: reply.routes ?? [],
    permissions: reply.permissions ?? [],
    organizations: reply.organizations ?? 0,
  };
}
