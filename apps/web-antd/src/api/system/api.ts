import type {
  api_admin_service_v1_ApiListItem,
  api_admin_service_v1_GetWalkRouteReply,
  api_admin_service_v1_ListUnregisteredWalkRoutesReply,
  api_admin_service_v1_UnregisteredWalkRouteItem,
} from '#/api/generated';

import { AdminServiceService } from '#/api/generated';

export type ApiListItem = api_admin_service_v1_ApiListItem;
export type GetWalkRouteReply = api_admin_service_v1_GetWalkRouteReply;
export type UnregisteredWalkRouteItem =
  api_admin_service_v1_UnregisteredWalkRouteItem;

export interface UnregisteredWalkRoute {
  path: string;
  method: string;
  description: string;
  module: string;
  moduleDescription: string;
  resourcesGroup: string;
}

export interface GetApiParams {
  currentPage: number | string;
  pageSize: number | string;
  path?: string;
  description?: string;
  method?: string;
  resourcesGroup?: string;
}

export interface GetApiListReply {
  items: ApiListItem[];
  total: number;
}

type RawRecord = Record<string, unknown>;

function asRecord(value: unknown): RawRecord {
  return (value ?? {}) as RawRecord;
}

function readString(record: RawRecord, ...keys: string[]) {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string') {
      return value;
    }
  }
  return '';
}

function normalizeApiItem(item: api_admin_service_v1_ApiListItem): ApiListItem {
  const record = asRecord(item);
  return {
    id: readString(record, 'id'),
    path: readString(record, 'path'),
    method: readString(record, 'method'),
    description: readString(record, 'description'),
    module: readString(record, 'module'),
    moduleDescription: readString(
      record,
      'moduleDescription',
      'module_description',
    ),
    resourcesGroup: readString(record, 'resourcesGroup', 'resources_group'),
  };
}

function toApiRequestBody(data: ApiListItem): api_admin_service_v1_ApiListItem {
  return {
    description: data.description,
    id: data.id,
    method: data.method,
    module: data.module,
    module_description: data.moduleDescription,
    path: data.path,
    resources_group: data.resourcesGroup,
  } as api_admin_service_v1_ApiListItem;
}

export async function GetWalkRoute() {
  return AdminServiceService.adminServiceGetWalkRoute();
}

let walkRoutePromise: null | Promise<api_admin_service_v1_GetWalkRouteReply> =
  null;

export async function GetWalkRouteCached() {
  if (!walkRoutePromise) {
    walkRoutePromise = AdminServiceService.adminServiceGetWalkRoute().catch(
      (error) => {
        walkRoutePromise = null;
        throw error;
      },
    );
  }
  return walkRoutePromise;
}

export function InvalidateWalkRouteCache() {
  walkRoutePromise = null;
}

export async function ListUnregisteredWalkRoutes(): Promise<{
  items: UnregisteredWalkRoute[];
  total: number;
}> {
  const reply: api_admin_service_v1_ListUnregisteredWalkRoutesReply =
    await AdminServiceService.adminServiceListUnregisteredWalkRoutes();
  return {
    items: (reply.items ?? []).map((item) => {
      const record = asRecord(item);
      return {
        path: readString(record, 'path'),
        method: readString(record, 'method'),
        description: readString(record, 'description'),
        module: readString(record, 'module'),
        moduleDescription: readString(
          record,
          'moduleDescription',
          'module_description',
        ),
        resourcesGroup: readString(record, 'resourcesGroup', 'resources_group'),
      };
    }),
    total: Number(reply.total ?? 0),
  };
}

export async function GetApiList(params: GetApiParams) {
  const reply = await AdminServiceService.adminServiceGetApiList({
    ...params,
    currentPage: String(params.currentPage),
    pageSize: String(params.pageSize),
  });
  return {
    items: (reply.items ?? []).map((item) => normalizeApiItem(item)),
    total: Number(reply.total ?? 0),
  };
}

export async function AddApi(data: ApiListItem) {
  const reply = await AdminServiceService.adminServiceAddApi({
    requestBody: toApiRequestBody(data),
  });
  return normalizeApiItem(reply);
}

export async function UpdateApi(id: string, data: ApiListItem) {
  const reply = await AdminServiceService.adminServiceUpdateApi({
    id,
    requestBody: toApiRequestBody(data),
  });
  return normalizeApiItem(reply);
}

export async function DelApi(id: string) {
  return AdminServiceService.adminServiceDelApi({ id });
}
