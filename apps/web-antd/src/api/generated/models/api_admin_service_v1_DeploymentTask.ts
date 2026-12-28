/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_DeploymentPlan } from './api_admin_service_v1_DeploymentPlan';
export type api_admin_service_v1_DeploymentTask = {
  id?: string;
  plan?: api_admin_service_v1_DeploymentPlan;
  state?: string;
  step?: number;
  attempt?: number;
  reason?: string;
  actor?: string;
  updated?: string;
};
