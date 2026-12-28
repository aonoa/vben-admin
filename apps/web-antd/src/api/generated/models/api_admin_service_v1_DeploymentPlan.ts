/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_DeploymentStep } from './api_admin_service_v1_DeploymentStep';
export type api_admin_service_v1_DeploymentPlan = {
  environment?: string;
  node?: string;
  code?: string;
  version?: string;
  action?: string;
  previous?: string;
  digest?: string;
  artifact?: string;
  image?: string;
  database?: string;
  mode?: string;
  steps?: Array<api_admin_service_v1_DeploymentStep>;
  blockers?: Array<string>;
  permissions?: Array<string>;
  revision?: string;
  owner?: string;
  port?: number;
};
