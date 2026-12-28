<script setup lang="ts">
import type { ModuleRoute } from '#/module-host/snapshot';

import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { preferences, usePreferences } from '@vben/preferences';
import { useAccessStore, useTabbarStore } from '@vben/stores';

import { Alert, Button, Card, Spin } from 'ant-design-vue';

import { getAllMenusApi } from '#/api/core/menu';
import { AdminServiceService } from '#/api/generated';
import { createModuleHost } from '#/module-host/host';
import { fetchEntry, loadRemote } from '#/module-host/remote';
import { moduleEpoch } from '#/module-host/session';
import { rebuildAccessRoutes } from '#/router/guard';
import { useOrganizationStore } from '#/store/organization';

const element = ref<HTMLElement>();
const loading = ref(false);
const failed = ref(false);
const route = useRoute();
const router = useRouter();
const access = useAccessStore();
const organization = useOrganizationStore();
const tabs = useTabbarStore();
const { isDark } = usePreferences();
let generation = 0;
let host: ReturnType<typeof createModuleHost> | undefined;
let current: ModuleRoute | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
let checking = false;

function stop() {
  generation++;
  current = undefined;
  loading.value = false;
  try {
    host?.unmount();
  } finally {
    host = undefined;
  }
}

async function getSnapshot() {
  const { modules } = await getAllMenusApi();
  const snapshot = modules.get(String(route.name));
  return snapshot?.preview.pages.some(
    (page) => page.route_name === route.name && page.path === route.path,
  )
    ? snapshot
    : undefined;
}

async function leave() {
  stop();
  const epoch = moduleEpoch.value;
  tabs.tabs = tabs.tabs.filter((tab) => tab.name !== route.name);
  await tabs.updateCacheTabs();
  if (epoch !== moduleEpoch.value) return;
  await rebuildAccessRoutes();
  if (epoch === moduleEpoch.value)
    await router.replace(preferences.app.defaultHomePath);
}

async function recheck() {
  if (!current || checking) return;
  const turn = generation;
  checking = true;
  try {
    const fresh = await getSnapshot();
    if (turn !== generation) return;
    if (!fresh) await leave();
    else if (JSON.stringify(current) !== JSON.stringify(fresh)) await open();
  } catch {
    if (turn === generation) {
      stop();
      failed.value = true;
    }
  } finally {
    checking = false;
  }
}

async function open() {
  stop();
  if (
    !element.value ||
    !route.path.startsWith('/modules/') ||
    !access.accessToken
  )
    return;
  const turn = generation;
  const name = String(route.name);
  loading.value = true;
  failed.value = false;
  try {
    const snapshot = await getSnapshot();
    if (turn !== generation) return;
    if (!snapshot) {
      await leave();
      return;
    }
    current = snapshot;
    const { preview, access: grants } = snapshot;
    const page = preview.pages.find((item) => item.route_name === name);
    if (!page) throw new Error('missing_page');
    const entry = `${preview.remote_name}/${page.expose.slice(2)}`;
    host = createModuleHost(element.value, {
      loaders: new Map([
        [
          entry,
          async (signal: AbortSignal) => {
            const bytes = await fetchEntry(
              preview.module_code,
              preview.module_version,
              snapshot.digest,
              signal,
            );
            const latest = await getSnapshot();
            signal.throwIfAborted();
            if (JSON.stringify(latest) !== JSON.stringify(snapshot))
              throw new Error('stale_session');
            return loadRemote(bytes, page.expose, signal);
          },
        ],
      ]),
      navigate(target) {
        void router.push({ name: target });
      },
      async request(operation, payload, context, signal) {
        if (
          turn !== generation ||
          context.organizationId !== organization.currentOrganizationId
        )
          throw new Error('stale_session');
        const call = AdminServiceService.adminServiceInvokeModule({
          requestBody: {
            operation,
            publication: snapshot.publication,
            revision: snapshot.revision,
            payload: JSON.stringify(payload ?? {}),
          },
        });
        const cancel = () => call.cancel();
        signal.addEventListener('abort', cancel, { once: true });
        try {
          const result = await call;
          return JSON.parse(result.payload ?? 'null');
        } catch (error) {
          if (!signal.aborted) void recheck();
          throw error;
        } finally {
          signal.removeEventListener('abort', cancel);
        }
      },
    });
    await host.open(
      preview,
      name,
      {
        locale: preferences.app.locale,
        theme: isDark.value ? 'dark' : 'light',
        organizationId: grants.organizationId,
        userId: grants.userId,
      },
      grants,
    );
  } catch {
    if (turn === generation) {
      stop();
      failed.value = true;
    }
  } finally {
    if (turn === generation) loading.value = false;
  }
}

watch(
  [
    moduleEpoch,
    () => organization.currentOrganizationId,
    () => !!access.accessToken,
  ],
  stop,
  { flush: 'sync' },
);
watch(
  () => route.name,
  () => {
    if (route.path.startsWith('/modules/')) void open();
    else stop();
  },
  { flush: 'sync' },
);
onMounted(() => {
  void open();
  timer = setInterval(recheck, 30_000);
  window.addEventListener('focus', recheck);
});
onBeforeUnmount(() => {
  clearInterval(timer);
  window.removeEventListener('focus', recheck);
  stop();
});
</script>
<template>
  <Page>
    <Card>
      <Alert
        v-if="failed"
        type="warning"
        show-icon
        message="业务页面未能加载，请检查授权、版本或制品后重试。"
      >
        <template #action><Button @click="open">重试</Button></template>
      </Alert>
      <Spin :spinning="loading">
        <div ref="element" class="min-h-32"></div>
      </Spin>
    </Card>
  </Page>
</template>
