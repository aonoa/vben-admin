import type { BasicUserInfo } from '@vben-core/typings';

import { acceptHMRUpdate, defineStore } from 'pinia';

interface AccessState {
  /**
   * 用户信息
   */
  userInfo: BasicUserInfo | null;
  /**
   * 用户角色
   */
  userRoles: string[];
}

function normalizeUserRoles(roles?: BasicUserInfo['roles'] | null) {
  let roleList: Array<NonNullable<BasicUserInfo['roles']>[number]> = [];
  if (Array.isArray(roles)) {
    roleList = roles;
  } else if (roles) {
    roleList = [roles];
  }

  return roleList
    .map((role) => {
      if (typeof role === 'string') {
        return role.trim().toLowerCase();
      }
      return (role?.value ?? role?.roleName ?? role?.role ?? '')
        .trim()
        .toLowerCase();
    })
    .filter((role) => role.length > 0);
}

/**
 * @zh_CN 用户信息相关
 */
export const useUserStore = defineStore('core-user', {
  actions: {
    setUserInfo(userInfo: BasicUserInfo | null) {
      // 设置用户信息
      this.userInfo = userInfo;
      // 设置角色信息
      const roles = normalizeUserRoles(userInfo?.roles);
      this.setUserRoles(roles);
    },
    setUserRoles(roles: string[]) {
      this.userRoles = roles;
    },
  },
  state: (): AccessState => ({
    userInfo: null,
    userRoles: [],
  }),
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useUserStore, hot));
}
