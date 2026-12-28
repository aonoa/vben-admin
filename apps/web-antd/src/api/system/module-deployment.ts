import type {
  api_admin_service_v1_DeploymentTask,
  api_admin_service_v1_ModuleDeploymentReply,
  api_admin_service_v1_ModuleDeploymentRequest,
} from '#/api/generated';

import { AdminServiceService } from '#/api/generated';

export type DeploymentRequest = api_admin_service_v1_ModuleDeploymentRequest;
export type Deployment = api_admin_service_v1_ModuleDeploymentReply;
export type DeploymentTask = api_admin_service_v1_DeploymentTask;

export function deploymentReady(data: Deployment, request: DeploymentRequest) {
  const { plan } = data;
  return !!(
    data.online &&
    !data.paused &&
    data.node &&
    data.node === plan?.node &&
    plan.environment === data.environment &&
    plan.database === data.database &&
    plan.code === request.code &&
    plan.version === request.version &&
    plan.action === request.action &&
    plan.digest &&
    plan.steps?.length &&
    !plan.blockers?.length &&
    (plan.action === 'uninstall' ||
      (plan.action === 'install' &&
        plan.mode === request.mode &&
        plan.steps.some(
          (step) => step.code === 'notify' && step.action === 'start',
        ) === !!request.notify))
  );
}

export function getDeployments(): Promise<Deployment> {
  return AdminServiceService.adminServiceGetModuleDeployments();
}

export function manageDeployment(
  requestBody: DeploymentRequest,
): Promise<Deployment> {
  return AdminServiceService.adminServiceManageModuleDeployment({
    requestBody,
  });
}
