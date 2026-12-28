import type { MenuResponse } from '#/module-host/snapshot';

import { useUserStore } from '@vben/stores';

import { requestClient } from '#/api/request';
import { moduleEpoch } from '#/module-host/session';
import { normalizeMenus } from '#/module-host/snapshot';
import { useOrganizationStore } from '#/store/organization';

/**
 * 获取用户所有菜单
 */
export async function getAllMenusApi() {
  const epoch = moduleEpoch.value;
  const store = useOrganizationStore();
  const user = useUserStore();
  const info = user.userInfo;
  const organizationId = store.currentOrganizationId;
  const reply = await requestClient.get<MenuResponse>(
    '/admin-api/v1/menus/current',
  );
  if (
    epoch !== moduleEpoch.value ||
    store.currentOrganizationId !== organizationId ||
    info !== user.userInfo
  )
    throw new Error('stale_session');
  return normalizeMenus(
    reply,
    organizationId,
    String(info?.userId ?? info?.user_id ?? ''),
  );
}
