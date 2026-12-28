/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_ModuleOperationItem } from './api_admin_service_v1_ModuleOperationItem';
export type api_admin_service_v1_ModuleReleaseItem = {
  code?: string;
  name?: string;
  version?: string;
  manifestDigest?: string;
  artifactDigest?: string;
  conflict?: boolean;
  frontendVersion?: string;
  operations?: Array<api_admin_service_v1_ModuleOperationItem>;
  revision?: string;
  active?: boolean;
  historical?: boolean;
};
