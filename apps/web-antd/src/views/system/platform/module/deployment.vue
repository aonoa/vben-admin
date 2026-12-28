<script setup lang="ts">
import type { ModuleCatalog } from '#/api/system/module-catalog';
import type {
  Deployment,
  DeploymentRequest,
  DeploymentTask,
} from '#/api/system/module-deployment';

import { computed, onBeforeUnmount, ref, watch } from 'vue';

import {
  Alert,
  Button,
  Card,
  Checkbox,
  Empty,
  message,
  Modal,
  Popconfirm,
  Radio,
  Select,
  Tag,
} from 'ant-design-vue';

import {
  deploymentReady,
  getDeployments,
  manageDeployment,
} from '#/api/system/module-deployment';
import { moduleEpoch } from '#/module-host/session';

const props = defineProps<{ catalog: ModuleCatalog; active: boolean }>();
const data = ref<Deployment>();
const busy = ref(false);
const failed = ref(false);
const selected = ref<string>();
const notify = ref(false);
const mode = ref('existing');
const pending = ref<DeploymentRequest>();
const confirmed = ref(false);
const plan = computed(() => (pending.value ? data.value?.plan : undefined));
const options = computed(() =>
  props.catalog.modules.map((item) => ({
    label: `${item.name} · ${item.code}@${item.version}`,
    value: `${item.code}@${item.version}`,
  })),
);
const ready = computed(
  () =>
    !!(
      data.value &&
      pending.value &&
      deploymentReady(data.value, pending.value)
    ),
);
const labels: Record<string, string> = {
  install: '安装',
  uninstall: '卸载',
  start: '启动',
  remove: '回收',
  reuse: '复用',
  skip: '跳过',
  migrate: '校验并迁移',
  queued: '等待接单',
  checking: '等待登记和健康检查',
  running: '执行中',
  succeeded: '已完成',
  failed: '失败',
  unknown: '结果未知',
};
let serial = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

function cancel() {
  pending.value = undefined;
  confirmed.value = false;
}

function reset() {
  serial++;
  clearTimeout(timer);
  cancel();
  data.value = undefined;
  failed.value = false;
  busy.value = false;
  selected.value = undefined;
  mode.value = 'existing';
  notify.value = false;
}

async function load(request?: DeploymentRequest, preview = false) {
  if (busy.value || !props.active) return;
  clearTimeout(timer);
  const current = ++serial;
  busy.value = true;
  try {
    const result = await (request
      ? manageDeployment(request)
      : getDeployments());
    if (current !== serial) return;
    if (result.environment !== props.catalog.environment)
      throw new Error('environment mismatch');
    failed.value = false;
    data.value = result;
    if (!result.provision) mode.value = 'existing';
    if (preview && result.plan) pending.value = request;
    else if (request) {
      cancel();
      message.success('操作已受理，请核对节点和部署任务状态');
    }
  } catch {
    if (current === serial) {
      cancel();
      data.value = undefined;
      failed.value = true;
    }
  } finally {
    if (current === serial) {
      busy.value = false;
      if (!failed.value && props.active && data.value?.node)
        timer = setTimeout(() => {
          if (!pending.value) void load();
        }, 5000);
    }
  }
}

function preview() {
  const [code, version] = selected.value?.split('@') ?? [];
  if (code && version)
    void load(
      {
        code,
        version,
        mode: mode.value,
        notify: notify.value,
        action: 'install',
      },
      true,
    );
}

function reviewRemoval(task: DeploymentTask) {
  void load(
    { code: task.plan?.code, version: task.plan?.version, action: 'uninstall' },
    true,
  );
}

function confirm() {
  if (confirmed.value && ready.value && pending.value) {
    void load({
      ...pending.value,
      digest: plan.value?.digest,
      node: plan.value?.node,
    });
  }
}

function retry(task: DeploymentTask) {
  void load({
    action: 'retry',
    task: task.id,
    digest: task.plan?.digest,
    attempt: task.attempt,
  });
}

function dismiss() {
  cancel();
  void load();
}

watch(
  [() => props.active, () => props.catalog],
  () => {
    reset();
    if (props.active) void load();
  },
  { immediate: true },
);
watch(moduleEpoch, reset, { flush: 'sync' });
onBeforeUnmount(reset);
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center gap-2">
      <strong>托管节点</strong>
      <template v-if="data?.node">
        <code>{{ data.node }}</code>
        <Tag :color="data.online ? 'green' : 'orange'">
          {{ data.online ? '在线' : '离线，状态未知' }}
        </Tag>
        <Tag>{{ data.paused ? '暂停接单' : '允许接单' }}</Tag>
        <span v-if="data.heartbeat">
          最近心跳：{{ new Date(data.heartbeat).toLocaleString() }}
        </span>
        <Popconfirm
          :title="
            data.paused
              ? '恢复接收已审批步骤？'
              : '暂停接收后续步骤？不会停止已有服务。'
          "
          @confirm="
            load({
              node: data?.node,
              action: data?.paused ? 'resume' : 'pause',
            })
          "
        >
          <Button :disabled="busy || !data.heartbeat">
            {{ data.paused ? '恢复接单' : '暂停接单' }}
          </Button>
        </Popconfirm>
      </template>
      <Button :loading="busy" @click="load()">刷新任务</Button>
    </div>
    <Alert
      v-if="failed"
      type="error"
      message="读取部署状态或执行操作失败，请刷新后重新预检。"
      show-icon
    />
    <template v-if="data">
      <Alert
        v-if="!data.node"
        type="info"
        show-icon
        message="未启用本机托管。可预检依赖，不会接管或停止外部进程。"
      />
      <p v-else>
        Docker 运行中：{{
          data.online ? data.running?.join('、') || '无' : '未知'
        }}。业务健康以服务版本页为准，托管完成后仍需独立发布与授权。
      </p>
      <Card title="安装计划" size="small">
        <div class="flex flex-wrap items-center gap-3">
          <Select
            v-model:value="selected"
            placeholder="选择候选模块版本"
            class="min-w-64"
            :options="options"
            :disabled="busy"
          />
          <span>crm_primary → {{ data.database || '未配置专用库' }}</span>
          <Radio.Group v-model:value="mode" :disabled="busy">
            <Radio value="existing">已有专用库</Radio>
            <Radio value="create" :disabled="!data.provision">自动建库</Radio>
          </Radio.Group>
          <Checkbox v-model:checked="notify" :disabled="busy">
            安装可选通知服务
          </Checkbox>
          <Button type="primary" :disabled="busy || !selected" @click="preview">
            预检安装
          </Button>
        </div>
      </Card>
      <Empty v-if="!data.tasks?.length" description="暂无托管任务" />
      <Card v-for="(task, index) in data.tasks" :key="task.id" size="small">
        <template #title>
          {{ labels[task.plan?.action ?? ''] }} {{ task.plan?.code }}@{{
            task.plan?.version
          }}
          <Tag
            :color="
              task.state === 'succeeded'
                ? 'green'
                : task.state === 'failed'
                  ? 'red'
                  : 'orange'
            "
          >
            {{ labels[task.state ?? ''] }}
          </Tag>
        </template>
        <template v-if="index === 0" #extra>
          <Popconfirm
            v-if="task.state === 'failed'"
            title="重新核对并重试同一任务？"
            @confirm="retry(task)"
          >
            <Button :disabled="busy || !data.online || data.paused">
              重试本批次
            </Button>
          </Popconfirm>
          <Button
            v-if="
              task.plan?.action === 'install' &&
              ['failed', 'succeeded'].includes(task.state ?? '')
            "
            class="ml-2"
            danger
            :disabled="busy"
            @click="reviewRemoval(task)"
          >
            预检卸载
          </Button>
        </template>
        <p class="break-all">
          任务 {{ task.id }} · 批次 {{ task.attempt }} · 节点
          {{ task.plan?.node }} ·
          {{ task.updated && new Date(task.updated).toLocaleString() }}
        </p>
        <Alert v-if="task.reason" type="warning" :message="task.reason" />
        <div
          v-for="(step, position) in task.plan?.steps"
          :key="position"
          class="border-t py-2"
        >
          <Tag>{{ labels[step.action ?? ''] }}</Tag>
          {{ step.code }} · {{ step.version }}
          <span
            v-if="step.action !== 'skip' && step.action !== 'reuse'"
            class="ml-2"
          >
            {{
              position < (task.step ?? 0)
                ? '已完成'
                : position === (task.step ?? 0)
                  ? labels[task.state ?? '']
                  : '待执行'
            }}
          </span>
        </div>
      </Card>
    </template>
  </div>
  <Modal
    :open="!!plan"
    title="核对部署计划"
    :mask-closable="false"
    :closable="!busy"
    :confirm-loading="busy"
    :ok-button-props="{ disabled: !ready || !confirmed }"
    :cancel-button-props="{ disabled: busy }"
    ok-text="批准并执行"
    @cancel="dismiss"
    @ok="confirm"
  >
    <div v-if="plan" class="flex flex-col gap-2 break-all">
      <strong>
        {{ labels[plan.action ?? ''] }} {{ plan.code }}@{{ plan.version }} ·
        {{ plan.environment }} / {{ plan.node || '未配置节点' }}
      </strong>
      <p v-if="plan.action === 'install'">
        {{ plan.mode === 'create' ? '自动建库' : '已有专用库' }}：{{
          plan.database || '未配置'
        }}。不会自动发布或开通组织。
      </p>
      <Alert
        v-else
        type="warning"
        message="仅回收本次托管的容器，保留数据库、授权记录及外部服务。"
      />
      <Alert
        v-for="reason in plan.blockers"
        :key="reason"
        type="error"
        :message="reason"
      />
      <div
        v-for="(step, index) in plan.steps"
        :key="index"
        class="border-t pt-2"
      >
        <Tag>{{ labels[step.action ?? ''] }}</Tag>
        {{ step.code }} · {{ step.version }}
        <div v-for="path in step.paths" :key="path" class="text-xs">
          {{ path }}
        </div>
        <code v-if="step.digest" class="text-xs">{{ step.digest }}</code>
      </div>
      <p v-if="plan.permissions?.length">
        涉及操作：{{ plan.permissions.join('、') }}
      </p>
      <p v-if="plan.image">镜像：{{ plan.image }}</p>
      <p v-if="plan.artifact">签名清单：{{ plan.artifact }}</p>
      <p v-if="plan.digest">计划摘要：{{ plan.digest }}</p>
      <Checkbox v-if="ready" v-model:checked="confirmed">
        已核对节点、影响范围、数据源和制品，确认{{ labels[plan.action ?? ''] }}
      </Checkbox>
    </div>
  </Modal>
</template>
