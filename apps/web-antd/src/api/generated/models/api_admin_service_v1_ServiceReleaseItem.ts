/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_ServiceInstanceItem } from './api_admin_service_v1_ServiceInstanceItem';
export type api_admin_service_v1_ServiceReleaseItem = {
  code?: string;
  version?: string;
  manifestDigest?: string;
  artifactDigest?: string;
  state?: string;
  healthy?: number;
  instances?: Array<api_admin_service_v1_ServiceInstanceItem>;
  consumers?: Array<string>;
};
