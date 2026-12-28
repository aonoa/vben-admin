/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_ModuleAuthorizationQuery } from './api_admin_service_v1_ModuleAuthorizationQuery';
import type { api_admin_service_v1_ModuleMemberGrant } from './api_admin_service_v1_ModuleMemberGrant';
import type { api_admin_service_v1_ModuleOption } from './api_admin_service_v1_ModuleOption';
import type { api_admin_service_v1_ModuleRoleGrant } from './api_admin_service_v1_ModuleRoleGrant';
export type api_admin_service_v1_ModuleAuthorizationReply = {
  target?: api_admin_service_v1_ModuleAuthorizationQuery;
  revision?: string;
  state?: string;
  platform?: boolean;
  administrator?: boolean;
  operations?: Array<api_admin_service_v1_ModuleOption>;
  permissions?: Array<string>;
  users?: Array<api_admin_service_v1_ModuleOption>;
  departments?: Array<api_admin_service_v1_ModuleOption>;
  organizationRoles?: Array<api_admin_service_v1_ModuleOption>;
  roles?: Array<api_admin_service_v1_ModuleRoleGrant>;
  members?: Array<api_admin_service_v1_ModuleMemberGrant>;
  published?: boolean;
};
