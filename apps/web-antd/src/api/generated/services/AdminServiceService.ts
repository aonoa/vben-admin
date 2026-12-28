/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
import type { api_admin_service_v1_AddOrganizationMemberRequest } from '../models/api_admin_service_v1_AddOrganizationMemberRequest';
import type { api_admin_service_v1_ApiListItem } from '../models/api_admin_service_v1_ApiListItem';
import type { api_admin_service_v1_CurrentOrganizationReply } from '../models/api_admin_service_v1_CurrentOrganizationReply';
import type { api_admin_service_v1_DeptListItem } from '../models/api_admin_service_v1_DeptListItem';
import type { api_admin_service_v1_GetApiListByPageReply } from '../models/api_admin_service_v1_GetApiListByPageReply';
import type { api_admin_service_v1_GetCurrentUserMenusReply } from '../models/api_admin_service_v1_GetCurrentUserMenusReply';
import type { api_admin_service_v1_GetDeptListReply } from '../models/api_admin_service_v1_GetDeptListReply';
import type { api_admin_service_v1_GetMyOrganizationsReply } from '../models/api_admin_service_v1_GetMyOrganizationsReply';
import type { api_admin_service_v1_GetOrganizationListReply } from '../models/api_admin_service_v1_GetOrganizationListReply';
import type { api_admin_service_v1_GetOrganizationMembersReply } from '../models/api_admin_service_v1_GetOrganizationMembersReply';
import type { api_admin_service_v1_GetProjectionSourceStatusListReply } from '../models/api_admin_service_v1_GetProjectionSourceStatusListReply';
import type { api_admin_service_v1_GetResourceListByPageReply } from '../models/api_admin_service_v1_GetResourceListByPageReply';
import type { api_admin_service_v1_GetRoleListByPageReply } from '../models/api_admin_service_v1_GetRoleListByPageReply';
import type { api_admin_service_v1_GetServiceRegistryListReply } from '../models/api_admin_service_v1_GetServiceRegistryListReply';
import type { api_admin_service_v1_GetSysLogInfoReply } from '../models/api_admin_service_v1_GetSysLogInfoReply';
import type { api_admin_service_v1_GetSysLogListReply } from '../models/api_admin_service_v1_GetSysLogListReply';
import type { api_admin_service_v1_GetSysMenuListReply } from '../models/api_admin_service_v1_GetSysMenuListReply';
import type { api_admin_service_v1_GetWalkRouteReply } from '../models/api_admin_service_v1_GetWalkRouteReply';
import type { api_admin_service_v1_IsMenuNameExistsReply } from '../models/api_admin_service_v1_IsMenuNameExistsReply';
import type { api_admin_service_v1_IsMenuPathExistsReply } from '../models/api_admin_service_v1_IsMenuPathExistsReply';
import type { api_admin_service_v1_ListUnregisteredWalkRoutesReply } from '../models/api_admin_service_v1_ListUnregisteredWalkRoutesReply';
import type { api_admin_service_v1_ListUserRoleBindingsReply } from '../models/api_admin_service_v1_ListUserRoleBindingsReply';
import type { api_admin_service_v1_ManagedModulesReply } from '../models/api_admin_service_v1_ManagedModulesReply';
import type { api_admin_service_v1_ModuleAuthorizationChange } from '../models/api_admin_service_v1_ModuleAuthorizationChange';
import type { api_admin_service_v1_ModuleAuthorizationReply } from '../models/api_admin_service_v1_ModuleAuthorizationReply';
import type { api_admin_service_v1_ModuleCatalogReply } from '../models/api_admin_service_v1_ModuleCatalogReply';
import type { api_admin_service_v1_ModuleDeploymentReply } from '../models/api_admin_service_v1_ModuleDeploymentReply';
import type { api_admin_service_v1_ModuleDeploymentRequest } from '../models/api_admin_service_v1_ModuleDeploymentRequest';
import type { api_admin_service_v1_ModuleInvocation } from '../models/api_admin_service_v1_ModuleInvocation';
import type { api_admin_service_v1_ModulePublicationReply } from '../models/api_admin_service_v1_ModulePublicationReply';
import type { api_admin_service_v1_ModulePublicationRequest } from '../models/api_admin_service_v1_ModulePublicationRequest';
import type { api_admin_service_v1_ModuleResult } from '../models/api_admin_service_v1_ModuleResult';
import type { api_admin_service_v1_OrganizationItem } from '../models/api_admin_service_v1_OrganizationItem';
import type { api_admin_service_v1_OrganizationMemberItem } from '../models/api_admin_service_v1_OrganizationMemberItem';
import type { api_admin_service_v1_OrganizationPermissionCatalogReply } from '../models/api_admin_service_v1_OrganizationPermissionCatalogReply';
import type { api_admin_service_v1_OrganizationPermissionScopeReply } from '../models/api_admin_service_v1_OrganizationPermissionScopeReply';
import type { api_admin_service_v1_ResourceListItem } from '../models/api_admin_service_v1_ResourceListItem';
import type { api_admin_service_v1_RoleListItem } from '../models/api_admin_service_v1_RoleListItem';
import type { api_admin_service_v1_SaveOrganizationMembersRequest } from '../models/api_admin_service_v1_SaveOrganizationMembersRequest';
import type { api_admin_service_v1_SaveOrganizationPermissionScopeRequest } from '../models/api_admin_service_v1_SaveOrganizationPermissionScopeRequest';
import type { api_admin_service_v1_SwitchCurrentOrganizationRequest } from '../models/api_admin_service_v1_SwitchCurrentOrganizationRequest';
import type { api_admin_service_v1_SysMenuListItem } from '../models/api_admin_service_v1_SysMenuListItem';
import type { api_admin_service_v1_UserDeptBindingItem } from '../models/api_admin_service_v1_UserDeptBindingItem';
import type { api_admin_service_v1_UserRoleBindingItem } from '../models/api_admin_service_v1_UserRoleBindingItem';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';
export class AdminServiceService {
  /**
   * @returns api_admin_service_v1_GetApiListByPageReply OK
   * @throws ApiError
   */
  public static adminServiceGetApiList({
    currentPage,
    pageSize,
    path,
    description,
    method,
    resourcesGroup,
  }: {
    currentPage?: string;
    pageSize?: string;
    path?: string;
    description?: string;
    method?: string;
    resourcesGroup?: string;
  }): CancelablePromise<api_admin_service_v1_GetApiListByPageReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/apis',
      query: {
        currentPage: currentPage,
        pageSize: pageSize,
        path: path,
        description: description,
        method: method,
        resourcesGroup: resourcesGroup,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_ApiListItem OK
   * @throws ApiError
   */
  public static adminServiceAddApi({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_ApiListItem;
  }): CancelablePromise<api_admin_service_v1_ApiListItem> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/apis',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_ApiListItem OK
   * @throws ApiError
   */
  public static adminServiceUpdateApi({
    id,
    requestBody,
  }: {
    id: string;
    requestBody: api_admin_service_v1_ApiListItem;
  }): CancelablePromise<api_admin_service_v1_ApiListItem> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/apis/{id}',
      path: {
        id: id,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDelApi({
    id,
  }: {
    id: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/apis/{id}',
      path: {
        id: id,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetDeptListReply OK
   * @throws ApiError
   */
  public static adminServiceGetDeptList({
    organizationId,
  }: {
    organizationId?: string;
  }): CancelablePromise<api_admin_service_v1_GetDeptListReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/depts',
      query: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_DeptListItem OK
   * @throws ApiError
   */
  public static adminServiceAddDept({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_DeptListItem;
  }): CancelablePromise<api_admin_service_v1_DeptListItem> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/depts',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_DeptListItem OK
   * @throws ApiError
   */
  public static adminServiceUpdateDept({
    id,
    requestBody,
  }: {
    id: string;
    requestBody: api_admin_service_v1_DeptListItem;
  }): CancelablePromise<api_admin_service_v1_DeptListItem> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/depts/{id}',
      path: {
        id: id,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDelDept({
    id,
  }: {
    id: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/depts/{id}',
      path: {
        id: id,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetSysLogListReply OK
   * @throws ApiError
   */
  public static adminServiceGetSysLogList({
    currentPage,
    pageSize,
    userId,
    userName,
    isLogin,
    sessionId,
    method,
    path,
    requestTimeStart,
    requestTimeEnd,
    ipAddress,
    latency,
    resCode,
    resStatus,
  }: {
    currentPage?: string;
    pageSize?: string;
    userId?: string;
    userName?: string;
    isLogin?: boolean;
    sessionId?: string;
    method?: string;
    path?: string;
    requestTimeStart?: string;
    requestTimeEnd?: string;
    ipAddress?: string;
    latency?: string;
    resCode?: number;
    resStatus?: boolean;
  }): CancelablePromise<api_admin_service_v1_GetSysLogListReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/logs',
      query: {
        currentPage: currentPage,
        pageSize: pageSize,
        userId: userId,
        userName: userName,
        isLogin: isLogin,
        sessionId: sessionId,
        method: method,
        path: path,
        requestTimeStart: requestTimeStart,
        requestTimeEnd: requestTimeEnd,
        ipAddress: ipAddress,
        latency: latency,
        resCode: resCode,
        resStatus: resStatus,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetSysLogInfoReply OK
   * @throws ApiError
   */
  public static adminServiceGetSysLogInfo({
    id,
  }: {
    id: string;
  }): CancelablePromise<api_admin_service_v1_GetSysLogInfoReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/logs/{id}',
      path: {
        id: id,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetSysMenuListReply OK
   * @throws ApiError
   */
  public static adminServiceGetSysMenuList({
    menuName,
    status,
  }: {
    menuName?: string;
    status?: string;
  }): CancelablePromise<api_admin_service_v1_GetSysMenuListReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/menus',
      query: {
        menuName: menuName,
        status: status,
      },
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceCreateMenu({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_SysMenuListItem;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/menus',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_GetCurrentUserMenusReply OK
   * @throws ApiError
   */
  public static adminServiceGetCurrentUserMenus(): CancelablePromise<api_admin_service_v1_GetCurrentUserMenusReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/menus/current',
    });
  }
  /**
   * @returns api_admin_service_v1_IsMenuNameExistsReply OK
   * @throws ApiError
   */
  public static adminServiceIsMenuNameExists({
    id,
    name,
  }: {
    id?: string;
    name?: string;
  }): CancelablePromise<api_admin_service_v1_IsMenuNameExistsReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/menus/name-exists',
      query: {
        id: id,
        name: name,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_IsMenuPathExistsReply OK
   * @throws ApiError
   */
  public static adminServiceIsMenuPathExists({
    id,
    path,
  }: {
    id?: string;
    path?: string;
  }): CancelablePromise<api_admin_service_v1_IsMenuPathExistsReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/menus/path-exists',
      query: {
        id: id,
        path: path,
      },
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceUpdateMenu({
    id,
    requestBody,
  }: {
    id: number;
    requestBody: api_admin_service_v1_SysMenuListItem;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/menus/{id}',
      path: {
        id: id,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDeleteMenu({
    id,
  }: {
    id: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/menus/{id}',
      path: {
        id: id,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_ModuleResult OK
   * @throws ApiError
   */
  public static adminServiceInvokeModule({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_ModuleInvocation;
  }): CancelablePromise<api_admin_service_v1_ModuleResult> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/module-actions',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_ModuleAuthorizationReply OK
   * @throws ApiError
   */
  public static adminServiceGetModuleAuthorization({
    organizationId,
    moduleCode,
    version,
  }: {
    organizationId?: string;
    moduleCode?: string;
    version?: string;
  }): CancelablePromise<api_admin_service_v1_ModuleAuthorizationReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/module-authorizations',
      query: {
        organizationId: organizationId,
        moduleCode: moduleCode,
        version: version,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_ModuleAuthorizationReply OK
   * @throws ApiError
   */
  public static adminServiceChangeModuleAuthorization({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_ModuleAuthorizationChange;
  }): CancelablePromise<api_admin_service_v1_ModuleAuthorizationReply> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/module-authorizations',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_CurrentOrganizationReply OK
   * @throws ApiError
   */
  public static adminServiceSwitchCurrentOrganization({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_SwitchCurrentOrganizationRequest;
  }): CancelablePromise<api_admin_service_v1_CurrentOrganizationReply> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/my/current-organization',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_ManagedModulesReply OK
   * @throws ApiError
   */
  public static adminServiceListManagedModules(): CancelablePromise<api_admin_service_v1_ManagedModulesReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/my/managed-modules',
    });
  }
  /**
   * @returns api_admin_service_v1_GetMyOrganizationsReply OK
   * @throws ApiError
   */
  public static adminServiceGetMyOrganizations(): CancelablePromise<api_admin_service_v1_GetMyOrganizationsReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/my/organizations',
    });
  }
  /**
   * @returns api_admin_service_v1_GetOrganizationListReply OK
   * @throws ApiError
   */
  public static adminServiceGetOrganizationList({
    currentPage,
    pageSize,
    name,
    code,
    status,
  }: {
    currentPage?: string;
    pageSize?: string;
    name?: string;
    code?: string;
    status?: number;
  }): CancelablePromise<api_admin_service_v1_GetOrganizationListReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/organizations',
      query: {
        currentPage: currentPage,
        pageSize: pageSize,
        name: name,
        code: code,
        status: status,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_OrganizationItem OK
   * @throws ApiError
   */
  public static adminServiceAddOrganization({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_OrganizationItem;
  }): CancelablePromise<api_admin_service_v1_OrganizationItem> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/organizations',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_OrganizationItem OK
   * @throws ApiError
   */
  public static adminServiceUpdateOrganization({
    id,
    requestBody,
  }: {
    id: string;
    requestBody: api_admin_service_v1_OrganizationItem;
  }): CancelablePromise<api_admin_service_v1_OrganizationItem> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/organizations/{id}',
      path: {
        id: id,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDelOrganization({
    id,
  }: {
    id: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/organizations/{id}',
      path: {
        id: id,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetOrganizationMembersReply OK
   * @throws ApiError
   */
  public static adminServiceGetOrganizationMembers({
    organizationId,
  }: {
    organizationId: string;
  }): CancelablePromise<api_admin_service_v1_GetOrganizationMembersReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/organizations/{organizationId}/members',
      path: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetOrganizationMembersReply OK
   * @throws ApiError
   */
  public static adminServiceSaveOrganizationMembers({
    organizationId,
    requestBody,
  }: {
    organizationId: string;
    requestBody: api_admin_service_v1_SaveOrganizationMembersRequest;
  }): CancelablePromise<api_admin_service_v1_GetOrganizationMembersReply> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/organizations/{organizationId}/members',
      path: {
        organizationId: organizationId,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_OrganizationMemberItem OK
   * @throws ApiError
   */
  public static adminServiceAddOrganizationMember({
    organizationId,
    userId,
    requestBody,
  }: {
    organizationId: string;
    userId: string;
    requestBody: api_admin_service_v1_AddOrganizationMemberRequest;
  }): CancelablePromise<api_admin_service_v1_OrganizationMemberItem> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/organizations/{organizationId}/members/{userId}',
      path: {
        organizationId: organizationId,
        userId: userId,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_OrganizationPermissionCatalogReply OK
   * @throws ApiError
   */
  public static adminServiceGetOrganizationPermissionCatalog({
    organizationId,
  }: {
    organizationId: string;
  }): CancelablePromise<api_admin_service_v1_OrganizationPermissionCatalogReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/organizations/{organizationId}/permission-catalog',
      path: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_OrganizationPermissionScopeReply OK
   * @throws ApiError
   */
  public static adminServiceGetOrganizationPermissionScope({
    organizationId,
  }: {
    organizationId: string;
  }): CancelablePromise<api_admin_service_v1_OrganizationPermissionScopeReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/organizations/{organizationId}/permission-scope',
      path: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_OrganizationPermissionScopeReply OK
   * @throws ApiError
   */
  public static adminServiceSaveOrganizationPermissionScope({
    organizationId,
    requestBody,
  }: {
    organizationId: string;
    requestBody: api_admin_service_v1_SaveOrganizationPermissionScopeRequest;
  }): CancelablePromise<api_admin_service_v1_OrganizationPermissionScopeReply> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/organizations/{organizationId}/permission-scope',
      path: {
        organizationId: organizationId,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_OrganizationPermissionCatalogReply OK
   * @throws ApiError
   */
  public static adminServiceGetCurrentPermissionCatalog(): CancelablePromise<api_admin_service_v1_OrganizationPermissionCatalogReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/permission-catalog/current',
    });
  }
  /**
   * @returns api_admin_service_v1_ModuleDeploymentReply OK
   * @throws ApiError
   */
  public static adminServiceGetModuleDeployments(): CancelablePromise<api_admin_service_v1_ModuleDeploymentReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/platform/module-deployments',
    });
  }
  /**
   * @returns api_admin_service_v1_ModuleDeploymentReply OK
   * @throws ApiError
   */
  public static adminServiceManageModuleDeployment({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_ModuleDeploymentRequest;
  }): CancelablePromise<api_admin_service_v1_ModuleDeploymentReply> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/platform/module-deployments',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_ModulePublicationReply OK
   * @throws ApiError
   */
  public static adminServicePublishModule({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_ModulePublicationRequest;
  }): CancelablePromise<api_admin_service_v1_ModulePublicationReply> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/platform/module-publications',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_ModuleCatalogReply OK
   * @throws ApiError
   */
  public static adminServiceGetModuleCatalog(): CancelablePromise<api_admin_service_v1_ModuleCatalogReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/platform/modules',
    });
  }
  /**
   * @returns api_admin_service_v1_GetProjectionSourceStatusListReply OK
   * @throws ApiError
   */
  public static adminServiceGetProjectionSourceStatusList(): CancelablePromise<api_admin_service_v1_GetProjectionSourceStatusListReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/platform/projection-sources',
    });
  }
  /**
   * @returns api_admin_service_v1_GetServiceRegistryListReply OK
   * @throws ApiError
   */
  public static adminServiceGetServiceRegistryList(): CancelablePromise<api_admin_service_v1_GetServiceRegistryListReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/platform/services',
    });
  }
  /**
   * @returns api_admin_service_v1_GetResourceListByPageReply OK
   * @throws ApiError
   */
  public static adminServiceGetResourceList({
    currentPage,
    pageSize,
    name,
    type,
    value,
    method,
    description,
  }: {
    currentPage?: string;
    pageSize?: string;
    name?: string;
    type?: string;
    value?: string;
    method?: string;
    description?: string;
  }): CancelablePromise<api_admin_service_v1_GetResourceListByPageReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/resources',
      query: {
        currentPage: currentPage,
        pageSize: pageSize,
        name: name,
        type: type,
        value: value,
        method: method,
        description: description,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_ResourceListItem OK
   * @throws ApiError
   */
  public static adminServiceAddResource({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_ResourceListItem;
  }): CancelablePromise<api_admin_service_v1_ResourceListItem> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/resources',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_ResourceListItem OK
   * @throws ApiError
   */
  public static adminServiceUpdateResource({
    id,
    requestBody,
  }: {
    id: string;
    requestBody: api_admin_service_v1_ResourceListItem;
  }): CancelablePromise<api_admin_service_v1_ResourceListItem> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/resources/{id}',
      path: {
        id: id,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDelResource({
    id,
  }: {
    id: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/resources/{id}',
      path: {
        id: id,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetRoleListByPageReply OK
   * @throws ApiError
   */
  public static adminServiceGetRoleList({
    currentPage,
    pageSize,
    name,
    status,
    deptId,
    organizationId,
  }: {
    currentPage?: string;
    pageSize?: string;
    name?: string;
    status?: string;
    deptId?: string;
    organizationId?: string;
  }): CancelablePromise<api_admin_service_v1_GetRoleListByPageReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/roles',
      query: {
        currentPage: currentPage,
        pageSize: pageSize,
        name: name,
        status: status,
        deptId: deptId,
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_RoleListItem OK
   * @throws ApiError
   */
  public static adminServiceAddRole({
    requestBody,
  }: {
    requestBody: api_admin_service_v1_RoleListItem;
  }): CancelablePromise<api_admin_service_v1_RoleListItem> {
    return __request(OpenAPI, {
      method: 'POST',
      url: '/admin-api/v1/roles',
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns api_admin_service_v1_RoleListItem OK
   * @throws ApiError
   */
  public static adminServiceUpdateRole({
    id,
    requestBody,
  }: {
    id: string;
    requestBody: api_admin_service_v1_RoleListItem;
  }): CancelablePromise<api_admin_service_v1_RoleListItem> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/roles/{id}',
      path: {
        id: id,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDelRole({
    id,
  }: {
    id: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/roles/{id}',
      path: {
        id: id,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_UserDeptBindingItem OK
   * @throws ApiError
   */
  public static adminServiceGetUserDeptBinding({
    userId,
    organizationId,
  }: {
    userId: string;
    organizationId?: string;
  }): CancelablePromise<api_admin_service_v1_UserDeptBindingItem> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/user-dept-bindings/{userId}',
      path: {
        userId: userId,
      },
      query: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_UserDeptBindingItem OK
   * @throws ApiError
   */
  public static adminServiceUpsertUserDeptBinding({
    userId,
    requestBody,
  }: {
    userId: string;
    requestBody: api_admin_service_v1_UserDeptBindingItem;
  }): CancelablePromise<api_admin_service_v1_UserDeptBindingItem> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/user-dept-bindings/{userId}',
      path: {
        userId: userId,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDeleteUserDeptBinding({
    userId,
    organizationId,
  }: {
    userId: string;
    organizationId?: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/user-dept-bindings/{userId}',
      path: {
        userId: userId,
      },
      query: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_ListUserRoleBindingsReply OK
   * @throws ApiError
   */
  public static adminServiceListUserRoleBindings(): CancelablePromise<api_admin_service_v1_ListUserRoleBindingsReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/user-role-bindings',
    });
  }
  /**
   * @returns api_admin_service_v1_UserRoleBindingItem OK
   * @throws ApiError
   */
  public static adminServiceGetUserRoleBinding({
    userId,
    organizationId,
  }: {
    userId: string;
    organizationId?: string;
  }): CancelablePromise<api_admin_service_v1_UserRoleBindingItem> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/user-role-bindings/{userId}',
      path: {
        userId: userId,
      },
      query: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_UserRoleBindingItem OK
   * @throws ApiError
   */
  public static adminServiceUpsertUserRoleBinding({
    userId,
    requestBody,
  }: {
    userId: string;
    requestBody: api_admin_service_v1_UserRoleBindingItem;
  }): CancelablePromise<api_admin_service_v1_UserRoleBindingItem> {
    return __request(OpenAPI, {
      method: 'PUT',
      url: '/admin-api/v1/user-role-bindings/{userId}',
      path: {
        userId: userId,
      },
      body: requestBody,
      mediaType: 'application/json',
    });
  }
  /**
   * @returns any OK
   * @throws ApiError
   */
  public static adminServiceDeleteUserRoleBinding({
    userId,
    organizationId,
  }: {
    userId: string;
    organizationId?: string;
  }): CancelablePromise<any> {
    return __request(OpenAPI, {
      method: 'DELETE',
      url: '/admin-api/v1/user-role-bindings/{userId}',
      path: {
        userId: userId,
      },
      query: {
        organizationId: organizationId,
      },
    });
  }
  /**
   * @returns api_admin_service_v1_GetWalkRouteReply OK
   * @throws ApiError
   */
  public static adminServiceGetWalkRoute(): CancelablePromise<api_admin_service_v1_GetWalkRouteReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/walk-routes',
    });
  }
  /**
   * @returns api_admin_service_v1_ListUnregisteredWalkRoutesReply OK
   * @throws ApiError
   */
  public static adminServiceListUnregisteredWalkRoutes(): CancelablePromise<api_admin_service_v1_ListUnregisteredWalkRoutesReply> {
    return __request(OpenAPI, {
      method: 'GET',
      url: '/admin-api/v1/walk-routes/unregistered',
    });
  }
}
