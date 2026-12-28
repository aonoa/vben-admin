/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_ModuleAuthorizationQuery } from './api_admin_service_v1_ModuleAuthorizationQuery';
import type { api_admin_service_v1_ModuleMemberGrant } from './api_admin_service_v1_ModuleMemberGrant';
import type { api_admin_service_v1_ModuleRoleGrant } from './api_admin_service_v1_ModuleRoleGrant';
export type api_admin_service_v1_ModuleAuthorizationChange = {
  target?: api_admin_service_v1_ModuleAuthorizationQuery;
  revision?: string;
  action?: string;
  preview?: boolean;
  permissions?: Array<string>;
  role?: api_admin_service_v1_ModuleRoleGrant;
  member?: api_admin_service_v1_ModuleMemberGrant;
};
