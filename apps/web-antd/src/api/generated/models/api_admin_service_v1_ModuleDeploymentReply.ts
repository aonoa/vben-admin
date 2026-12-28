/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_DeploymentPlan } from './api_admin_service_v1_DeploymentPlan';
import type { api_admin_service_v1_DeploymentTask } from './api_admin_service_v1_DeploymentTask';
export type api_admin_service_v1_ModuleDeploymentReply = {
  plan?: api_admin_service_v1_DeploymentPlan;
  tasks?: Array<api_admin_service_v1_DeploymentTask>;
  node?: string;
  online?: boolean;
  paused?: boolean;
  heartbeat?: string;
  environment?: string;
  database?: string;
  provision?: boolean;
  running?: Array<string>;
};
