/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_ModuleDelegation } from './api_admin_service_v1_ModuleDelegation';
import type { api_admin_service_v1_ModuleScopePreview } from './api_admin_service_v1_ModuleScopePreview';
export type api_admin_service_v1_ModuleMemberGrant = {
  userId?: string;
  roles?: Array<string>;
  expires?: string;
  state?: string;
  delegation?: api_admin_service_v1_ModuleDelegation;
  preview?: Array<api_admin_service_v1_ModuleScopePreview>;
};
