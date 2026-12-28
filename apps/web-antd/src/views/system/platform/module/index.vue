<script lang="ts" setup>
import type { ModuleCatalog } from '#/api/system/module-catalog';

import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Alert,
  Button,
  Card,
  Checkbox,
  Empty,
  message,
  Modal,
  Spin,
  Tabs,
  Tag,
} from 'ant-design-vue';

import { getModuleCatalog, publishModule } from '#/api/system/module-catalog';
import { fetchEntry } from '#/module-host/remote';
import { moduleEpoch } from '#/module-host/session';
import { rebuildAccessRoutes } from '#/router/guard';

import Deployment from './deployment.vue';

const catalog = ref<ModuleCatalog>();
const activeTab = ref('modules');
const failed = ref(false);
const loading = ref(false);
type Release = ModuleCatalog['modules'][number];
const pending = ref<{
  item: Release;
  plan: Awaited<ReturnType<typeof publishModule>>;
}>();
const busy = ref(false);
const confirmed = ref(false);
let controller: AbortController | undefined;

function action(item: Release) {
  if (item.active) return 'disable';
  return item.historical ? 'rollback' : 'activate';
}

function label(item: Release) {
  if (item.active) return '停用';
  return item.historical ? '回滚' : '激活';
}

function cancelReview() {
  controller?.abort();
  pending.value = undefined;
  confirmed.value = false;
  busy.value = false;
}

async function review(item: Release) {
  cancelReview();
  controller = new AbortController();
  const { signal } = controller;
  busy.value = true;
  try {
    const plan = await publishModule({
      code: item.code,
      version: item.version,
      previous: item.revision,
      action: action(item),
      preview: true,
    });
    signal.throwIfAborted();
    if (!item.active)
      await fetchEntry(item.code, item.version, plan.entryDigest, signal);
    if (!signal.aborted) pending.value = { item, plan };
  } catch {
    if (!signal.aborted)
      message.warning('预检未通过，请核对服务、签名及同源页面制品。');
  } finally {
    if (!signal.aborted) busy.value = false;
  }
}

async function confirm() {
  if (!pending.value || !confirmed.value || busy.value || !controller) return;
  const { signal } = controller;
  const { item, plan } = pending.value;
  busy.value = true;
  try {
    await publishModule({
      code: item.code,
      version: item.version,
      action: action(item),
      previous: item.revision,
      digest: plan.digest,
      routesConfirmed: true,
      preview: false,
    });
    if (signal.aborted) return;
    message.success(`已${label(item)} ${item.code}@${item.version}`);
    cancelReview();
    await reload();
    await rebuildAccessRoutes();
  } catch {
    if (!signal.aborted) {
      cancelReview();
      await reload();
    }
  }
}

watch(moduleEpoch, cancelReview, { flush: 'sync' });
onBeforeUnmount(cancelReview);
const states: Record<string, [string, string]> = {
  conflict: ['版本冲突，已隔离', 'red'],
  declared: ['已声明，未发布', 'blue'],
  digest_mismatch: ['制品摘要不符', 'red'],
  healthy: ['健康', 'green'],
  missing_manifest: ['待补清单', 'orange'],
  offline: ['无健康实例', 'orange'],
  operation_mismatch: ['缺少匹配接口', 'red'],
  unknown: ['健康未知', 'default'],
  version_mismatch: ['版本不符', 'red'],
};

function stateLabel(state: string) {
  return states[state] ?? ['未知', 'default'];
}

async function reload() {
  loading.value = true;
  failed.value = false;
  try {
    catalog.value = await getModuleCatalog();
  } catch {
    catalog.value = undefined;
    failed.value = true;
  } finally {
    loading.value = false;
  }
}

onMounted(reload);
</script>

<template>
  <Page>
    <Card title="模块中心">
      <template #extra>
        <Button :loading="loading" :disabled="busy" @click="reload">
          刷新
        </Button>
      </template>
      <Spin :spinning="loading">
        <Alert
          v-if="failed"
          type="error"
          message="无法读取模块目录，请确认当前组织和访问权限后重试。"
          show-icon
        />
        <template v-if="catalog">
          <div class="mb-3 flex flex-wrap items-center gap-3">
            <Tag color="blue">{{ catalog.environment || '未配置环境' }}</Tag>
            <span>登记不代表发布，激活不会自动开通组织或授予新权限。</span>
            <span v-if="catalog.observedAt" class="text-muted-foreground">
              实例快照：{{ new Date(catalog.observedAt).toLocaleString() }}
            </span>
          </div>
          <Alert
            v-if="catalog.discoveryState !== 'connected'"
            type="warning"
            show-icon
            :message="
              catalog.discoveryState === 'disabled'
                ? '未配置 Consul，仅展示版本目录。'
                : '暂时无法核对 Consul 实例，不能据此判断服务已离线。'
            "
          />
          <Tabs v-model:active-key="activeTab">
            <Tabs.TabPane
              key="modules"
              :tab="`模块版本 (${catalog.modules.length})`"
            >
              <Empty
                v-if="!catalog.modules.length"
                description="暂无已登记的模块清单"
              />
              <Card
                v-for="item in catalog.modules"
                :key="`${item.code}@${item.version}`"
                class="mb-4"
                size="small"
              >
                <template #title>
                  {{ item.name }} · {{ item.code }}@{{ item.version }}
                  <Tag :color="item.active ? 'green' : 'default'">
                    {{
                      item.active
                        ? '已激活'
                        : item.historical
                          ? '历史版本'
                          : '候选版本'
                    }}
                  </Tag>
                  <Tag v-if="item.conflict" color="red">版本冲突，已隔离</Tag>
                  <Tag v-if="item.frontendVersion">
                    前端 {{ item.frontendVersion }}
                  </Tag>
                </template>
                <template #extra>
                  <Button
                    :danger="item.active"
                    :disabled="
                      busy ||
                      loading ||
                      !item.revision ||
                      (item.conflict && !item.active)
                    "
                    @click="review(item)"
                  >
                    预检{{ label(item) }}
                  </Button>
                </template>
                <div
                  v-for="operation in item.operations"
                  :key="operation.permissionCode"
                  class="mb-4"
                >
                  <div class="mb-2 flex flex-wrap items-center gap-2">
                    <strong>
                      {{ operation.featureName }} / {{ operation.name }}
                    </strong>
                    <code>{{ operation.permissionCode }}</code>
                    <span
                      v-if="operation.pageKey"
                      class="text-muted-foreground"
                    >
                      页面 {{ operation.pageKey }}
                    </span>
                  </div>
                  <div
                    v-for="dep in operation.dependencies"
                    :key="`${dep.kind}:${dep.operation}`"
                    class="flex flex-wrap items-center gap-2 border-t py-2"
                  >
                    <Tag :color="dep.required ? 'blue' : 'default'">
                      {{ dep.required ? '必需' : '可选' }}
                    </Tag>
                    <span>{{
                      dep.kind === 'module'
                        ? '业务模块'
                        : dep.kind === 'public'
                          ? '对外接口'
                          : '内部服务'
                    }}</span>
                    <span>{{ dep.code }} · {{ dep.version }}</span>
                    <code>{{ dep.operation }}</code>
                    <Tag :color="stateLabel(dep.state)[1]">
                      {{ stateLabel(dep.state)[0] }}
                    </Tag>
                    <span
                      v-if="dep.kind !== 'module' && dep.state === 'healthy'"
                    >
                      健康副本 {{ dep.healthy }}
                    </span>
                  </div>
                </div>
                <details class="break-all text-xs">
                  <summary class="cursor-pointer">版本摘要</summary>
                  <div>清单：{{ item.manifestDigest }}</div>
                  <div>制品：{{ item.artifactDigest }}</div>
                </details>
              </Card>
            </Tabs.TabPane>
            <Tabs.TabPane
              key="services"
              :tab="`服务版本 (${catalog.services.length})`"
            >
              <Empty
                v-if="!catalog.services.length"
                description="暂无登记或发现的服务"
              />
              <Card
                v-for="item in catalog.services"
                :key="`${item.code}@${item.version}`"
                size="small"
                class="mb-4"
              >
                <template #title>
                  {{ item.code }}@{{ item.version }}
                  <Tag :color="stateLabel(item.state)[1]">
                    {{ stateLabel(item.state)[0] }}
                  </Tag>
                </template>
                <p v-if="item.consumers.length">
                  被引用：{{ item.consumers.join('、') }}
                </p>
                <p v-if="catalog.discoveryState === 'connected'">
                  匹配且健康的副本：{{ item.healthy }} /
                  {{ item.instances.length }}
                </p>
                <div
                  v-for="instance in item.instances"
                  :key="instance.id"
                  class="flex flex-wrap items-center gap-2 break-all py-1"
                >
                  <code>{{ instance.id }}</code>
                  <Tag :color="instance.healthy ? 'green' : 'orange'">
                    {{ instance.healthy ? '检查通过' : '检查未通过' }}
                  </Tag>
                  <span
                    v-if="instance.artifactDigest !== item.artifactDigest"
                    class="text-xs"
                  >
                    {{ instance.artifactDigest }}
                  </span>
                </div>
                <details
                  v-if="item.manifestDigest"
                  class="mt-2 break-all text-xs"
                >
                  <summary class="cursor-pointer">版本摘要</summary>
                  <div>清单：{{ item.manifestDigest }}</div>
                  <div>制品：{{ item.artifactDigest }}</div>
                </details>
              </Card>
            </Tabs.TabPane>
            <Tabs.TabPane key="deployment" tab="安装与节点">
              <Deployment
                :catalog="catalog"
                :active="activeTab === 'deployment'"
              />
            </Tabs.TabPane>
          </Tabs>
        </template>
      </Spin>
    </Card>
    <Modal
      :open="!!pending"
      title="确认模块发布变更"
      :confirm-loading="busy"
      :closable="!busy"
      :mask-closable="false"
      :ok-button-props="{ disabled: !confirmed }"
      :cancel-button-props="{ disabled: busy }"
      @cancel="cancelReview"
      @ok="confirm"
    >
      <template v-if="pending">
        <p>
          {{ label(pending.item) }} {{ pending.item.code }}@{{
            pending.item.version
          }}
          · 涉及 {{ pending.plan.organizations }} 个已配置组织
        </p>
        <p class="break-all">签名清单摘要：{{ pending.plan.digest }}</p>
        <p v-if="pending.plan.entryDigest" class="break-all">
          已验证页面：{{ pending.plan.entryDigest }}
        </p>
        <p v-for="route in pending.plan.routes" :key="route" class="break-all">
          {{ route }}
        </p>
        <p v-if="pending.plan.permissions.length">
          操作：{{ pending.plan.permissions.join('、') }}
        </p>
        <Checkbox v-model:checked="confirmed">
          已核对路由、制品和兼容性，确认{{
            label(pending.item)
          }}并按当前授权生效
        </Checkbox>
      </template>
    </Modal>
  </Page>
</template>
