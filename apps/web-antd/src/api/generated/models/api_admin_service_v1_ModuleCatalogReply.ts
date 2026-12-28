/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_ModuleReleaseItem } from './api_admin_service_v1_ModuleReleaseItem';
import type { api_admin_service_v1_ServiceReleaseItem } from './api_admin_service_v1_ServiceReleaseItem';
export type api_admin_service_v1_ModuleCatalogReply = {
  environment?: string;
  discoveryState?: string;
  observedAt?: string;
  modules?: Array<api_admin_service_v1_ModuleReleaseItem>;
  services?: Array<api_admin_service_v1_ServiceReleaseItem>;
};
