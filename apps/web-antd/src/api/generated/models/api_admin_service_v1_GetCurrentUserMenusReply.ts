/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_CurrentUserMenuItem } from './api_admin_service_v1_CurrentUserMenuItem';
import type { api_admin_service_v1_ModuleFrontend } from './api_admin_service_v1_ModuleFrontend';
export type api_admin_service_v1_GetCurrentUserMenusReply = {
  items?: Array<api_admin_service_v1_CurrentUserMenuItem>;
  organizationId?: string;
  userId?: string;
  moduleFrontends?: Array<api_admin_service_v1_ModuleFrontend>;
};
