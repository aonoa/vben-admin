<script setup lang="ts">
import type {
  ModuleAuthorization,
  ModuleChange,
  ScopePreview,
} from '#/api/system/module-authorization';

import { computed, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';

import {
  Alert,
  Button,
  Card,
  Checkbox,
  Empty,
  message,
  Modal,
  Select,
  Spin,
  Tag,
} from 'ant-design-vue';

import {
  changeModuleAuthorization,
  getModuleAuthorization,
  grantCommand,
  listManagedModules,
} from '#/api/system/module-authorization';
import { getOrganizationList } from '#/api/system/organization';
import { useOrganizationStore } from '#/store';

import Editor from './editor.vue';

const store = useOrganizationStore();
const organizations = ref<{ label: string; value: string }[]>([]);
const managed = ref<Awaited<ReturnType<typeof listManagedModules>>>();
const organization = ref('');
const selected = ref('');
const current = ref<ModuleAuthorization>();
const permissions = ref<string[]>([]);
const editing = ref<ModuleChange>();
const pending = ref<ModuleChange>();
const preview = ref<ModuleAuthorization>();
const busy = ref(false);
const failed = ref(false);
let generation = 0;
const labels: Record<string, string> = {
  enabled: '已开通',
  closed: '未开通',
  paused: '已暂停',
  conflict: '版本隔离',
  active: '有效',
  expired: '已到期',
  suspended: '已停用',
  self: '仅本人',
  all: '全组织',
  self_dept: '本部门',
  self_dept_and_child: '本部门及下级',
  custom_depts: '指定部门',
  configure: '保存组织开通范围',
  pause: '暂停模块',
  resume: '恢复模块',
  revoke: '永久回收',
  save_role: '保存角色',
  delete_role: '删除角色',
  join: '加入模块',
  assign: '调整成员授权',
  restore: '恢复成员',
  exit: '退出模块',
  suspend: '停用成员',
  delegate: '委派管理',
  undelegate: '撤销委派',
};
const editable = computed(
  () =>
    current.value?.state === 'enabled' &&
    (current.value.administrator || !current.value.platform),
);
const names = computed(
  () =>
    new Map(
      [
        ...(current.value?.users ?? []),
        ...(current.value?.departments ?? []),
        ...(current.value?.operations ?? []),
      ].map((item) => [item.value, item.label]),
    ),
);
const nameOf = (key?: string) => (key ? (names.value.get(key) ?? key) : '');
const roleNames = (ids: string[] = []) =>
  ids
    .map(
      (id) => current.value?.roles.find((item) => item.id === id)?.name ?? id,
    )
    .join('、') || '无独立角色';
function scopeLabel(scope: ScopePreview) {
  const range = scope.all
    ? '全组织'
    : [
        ...(scope.users?.length ? ['本人'] : []),
        ...(scope.departments ?? []).map((key) => nameOf(key)),
      ].join('、');
  return `${nameOf(scope.permission)}：${range}`;
}
function reset() {
  editing.value = undefined;
  pending.value = undefined;
  preview.value = undefined;
  current.value = undefined;
  permissions.value = [];
  failed.value = false;
  return ++generation;
}
async function initialize() {
  const sequence = reset();
  managed.value = undefined;
  organizations.value = [];
  busy.value = true;
  try {
    const data = await listManagedModules();
    if (
      sequence !== generation ||
      data.organizationId !== store.currentOrganizationId
    )
      return;
    const choices = data.platform
      ? await getOrganizationList({ status: 1 })
      : { items: store.organizations };
    if (sequence !== generation) return;
    organizations.value = choices.items.flatMap((item) =>
      item.id ? [{ value: item.id, label: item.name || item.id }] : [],
    );
    managed.value = data;
    organization.value = data.organizationId;
    selected.value = data.items[0]?.value ?? '';
    await load();
  } catch {
    if (sequence === generation) failed.value = true;
  } finally {
    if (sequence === generation) busy.value = false;
  }
}
async function load() {
  const sequence = reset();
  busy.value = false;
  const item = managed.value?.items.find(
    (entry) => entry.value === selected.value,
  );
  if (!item || !organization.value) return;
  busy.value = true;
  try {
    const data = await getModuleAuthorization({
      moduleCode: item.code,
      version: item.version,
      organizationId: organization.value,
    });
    if (sequence !== generation) return;
    current.value = data;
    permissions.value = [...data.permissions];
  } catch {
    if (sequence === generation) failed.value = true;
  } finally {
    if (sequence === generation) busy.value = false;
  }
}
async function review(change: ModuleChange) {
  if (!current.value || busy.value) return;
  const sequence = generation;
  busy.value = true;
  try {
    const command = grantCommand(current.value, change);
    const result = await changeModuleAuthorization(command, true);
    if (sequence !== generation) return;
    pending.value = command;
    preview.value = result;
    editing.value = undefined;
  } catch {
    if (sequence === generation)
      message.warning('无法预览，请核对授权范围或刷新后重试。');
  } finally {
    if (sequence === generation) busy.value = false;
  }
}
async function save() {
  if (!pending.value || busy.value) return;
  const sequence = generation;
  busy.value = true;
  try {
    await changeModuleAuthorization(pending.value, false);
    if (sequence !== generation) return;
    message.success('模块授权已保存');
    await load();
  } catch {
    if (sequence === generation) {
      message.warning('保存未确认，请核对最新配置。');
      await load();
    }
  } finally {
    if (sequence === generation) busy.value = false;
  }
}
watch(
  () => store.currentOrganizationId,
  () => {
    if (store.currentOrganizationId) {
      void initialize();
    } else {
      reset();
      managed.value = undefined;
      organizations.value = [];
    }
  },
  { immediate: true },
);
</script>
<template>
  <Page>
    <Spin :spinning="busy">
      <Card title="模块授权">
        <template #extra><Button @click="initialize">刷新</Button></template>
        <div class="mb-4 flex flex-wrap items-center gap-3">
          <Select
            v-model:value="organization"
            :disabled="!managed?.platform"
            :options="organizations"
            style="width: 240px"
            show-search
            option-filter-prop="label"
            placeholder="选择组织"
            @change="load"
          />
          <Select
            v-model:value="selected"
            :options="managed?.items"
            style="width: 320px"
            placeholder="选择模块版本"
            @change="load"
          />
          <Tag
            v-if="current"
            :color="current.state === 'enabled' ? 'green' : 'default'"
          >
            {{ labels[current.state] }}
          </Tag>
        </div>
        <Alert
          v-if="failed"
          type="error"
          show-icon
          message="无法加载授权，请检查组织、版本及管理权限。"
        />
        <Empty v-else-if="!current && !busy" description="暂无可管理模块" />
        <template v-if="current">
          <Alert
            v-if="!current.published"
            type="info"
            show-icon
            message="候选版本 · 仅预配授权。开通后可管理成员和角色，不会开放业务页面或接口。"
          />
          <Alert
            v-if="current.platform && !current.administrator"
            class="mt-2"
            type="warning"
            show-icon
            message="当前仅可设置组织上限。管理成员和角色请切换到目标组织，并使用该组织的管理权限。"
          />
          <div v-if="current.platform" class="mt-5">
            <div class="mb-2 font-medium">组织可用操作</div>
            <Checkbox.Group
              v-model:value="permissions"
              :options="current.operations"
              :disabled="!['enabled', 'closed'].includes(current.state)"
            />
            <div class="mt-4 flex gap-2">
              <Button
                v-if="['enabled', 'closed'].includes(current.state)"
                type="primary"
                @click="review({ action: 'configure', permissions })"
              >
                {{ current.state === 'closed' ? '开通模块' : '调整上限' }}
              </Button>
              <Button
                v-if="['enabled', 'conflict'].includes(current.state)"
                danger
                @click="review({ action: 'pause' })"
              >
                暂停模块
              </Button>
              <template v-if="current.state === 'paused'">
                <Button type="primary" @click="review({ action: 'resume' })">
                  恢复模块
                </Button>
                <Button danger @click="review({ action: 'revoke' })">
                  永久回收
                </Button>
              </template>
            </div>
          </div>
        </template>
      </Card>
      <template v-if="current && current.state !== 'closed'">
        <Card title="角色与数据范围" class="mt-4">
          <template #extra>
            <Button
              v-if="editable"
              type="primary"
              @click="editing = { action: 'save_role' }"
            >
              新增角色
            </Button>
          </template>
          <Empty v-if="!current.roles.length" description="暂无授权角色" />
          <div
            v-for="role in current.roles"
            :key="role.id"
            class="flex flex-wrap items-center gap-3 border-b py-3"
          >
            <strong>{{ role.name }}</strong>
            <Tag>{{ role.organizationRole ? '组织角色' : '模块角色' }}</Tag>
            <Tag v-if="!role.enabled">已停用</Tag>
            <span>{{ role.permissions?.map(nameOf).join('、') }}</span>
            <span>
              {{ labels[role.scope ?? ''] }}
              {{ role.departments?.map(nameOf).join('、') }}
            </span>
            <div class="ml-auto">
              <Button
                v-if="editable"
                type="link"
                @click="editing = { action: 'save_role', role }"
              >
                编辑
              </Button>
              <Button
                v-if="current.administrator || editable"
                type="link"
                danger
                @click="review({ action: 'delete_role', role })"
              >
                删除
              </Button>
            </div>
          </div>
        </Card>
        <Card title="成员与授权预览" class="mt-4">
          <template #extra>
            <Button
              v-if="editable"
              type="primary"
              @click="editing = { action: 'join' }"
            >
              加入成员
            </Button>
          </template>
          <Empty
            v-if="!current.members.length"
            description="尚未加入成员，角色不会自动开通访问"
          />
          <div
            v-for="member in current.members"
            :key="member.userId"
            class="border-b py-3"
          >
            <div class="flex flex-wrap items-center gap-2">
              <strong>{{ nameOf(member.userId) }}</strong>
              <Tag :color="member.state === 'active' ? 'green' : 'default'">
                {{ labels[member.state ?? ''] }}
              </Tag>
              <Tag v-if="member.delegation" color="blue">受托管理</Tag>
              <span>{{ roleNames(member.roles) }}</span>
              <span class="text-muted-foreground">{{
                member.expires
                  ? `${new Date(member.expires).toLocaleString()} 到期`
                  : '长期有效'
              }}</span>
              <div class="ml-auto">
                <template v-if="member.state === 'active'">
                  <Button
                    v-if="editable"
                    type="link"
                    @click="editing = { action: 'assign', member }"
                  >
                    调整
                  </Button>
                  <Button
                    v-if="current.administrator && editable"
                    type="link"
                    @click="editing = { action: 'delegate', member }"
                  >
                    委派
                  </Button>
                  <Button
                    v-if="editable || current.administrator"
                    type="link"
                    @click="review({ action: 'suspend', member })"
                  >
                    停用
                  </Button>
                </template>
                <Button
                  v-else-if="editable"
                  type="link"
                  @click="editing = { action: 'restore', member }"
                >
                  恢复
                </Button>
                <Button
                  v-if="member.delegation && current.administrator"
                  type="link"
                  @click="review({ action: 'undelegate', member })"
                >
                  撤销委派
                </Button>
                <Button
                  v-if="editable || current.administrator"
                  type="link"
                  danger
                  @click="review({ action: 'exit', member })"
                >
                  退出
                </Button>
              </div>
            </div>
            <span class="text-muted-foreground">{{
              member.preview?.map(scopeLabel).join('；') || '无业务操作'
            }}</span>
          </div>
        </Card>
      </template>
    </Spin>
    <Editor
      v-if="current && editing"
      :initial="editing"
      :current="current"
      :busy="busy"
      @cancel="editing = undefined"
      @preview="review"
    />
    <Modal
      v-if="current && pending && preview"
      open
      :confirm-loading="busy"
      :width="680"
      :title="`确认变更 · ${labels[pending.action ?? '']}`"
      ok-text="确认保存"
      :ok-button-props="{ danger: pending.action === 'revoke' }"
      @cancel="pending = undefined"
      @ok="save"
    >
      <div class="my-3 font-medium">
        {{ organizations.find((item) => item.value === organization)?.label }} ·
        {{ selected }} · {{ labels[current.state] }} →
        {{ labels[preview.state] }}
      </div>
      <Alert
        v-if="pending.action === 'revoke'"
        message="将永久清除本模块成员、角色、委派和授权上限。再次开通需重新授权。"
        show-icon
        type="error"
      />
      <p v-if="pending.member">成员：{{ nameOf(pending.member.userId) }}</p>
      <p v-if="pending.role">角色：{{ pending.role.name }}</p>
      <p>操作上限：{{ preview.permissions.map(nameOf).join('、') || '无' }}</p>
      <p>
        变更后：{{ preview.roles.length }} 个角色，{{ preview.members.length }}
        位成员
      </p>
      <div class="mt-3 max-h-80 overflow-y-auto">
        <div v-for="role in preview.roles" :key="role.id" class="border-b py-2">
          {{ role.name }} ·
          {{ role.enabled ? labels[role.scope ?? ''] : '停用' }}
          {{ role.departments?.map(nameOf).join('、') }} ·
          {{ role.permissions?.map(nameOf).join('、') }}
        </div>
        <div
          v-for="member in preview.members"
          :key="member.userId"
          class="border-b py-2"
        >
          <strong>
            {{ nameOf(member.userId) }} ·
            {{ labels[member.state ?? ''] }}
          </strong>
          <div v-if="member.expires">
            到期：{{ new Date(member.expires).toLocaleString() }}
          </div>
          <div>模块角色：{{ roleNames(member.roles) }}</div>
          <div>
            {{ member.preview?.map(scopeLabel).join('；') || '无业务操作' }}
          </div>
          <div v-if="member.delegation">
            委派：{{ member.delegation.users?.map(nameOf).join('、') }} ·
            {{ member.delegation.permissions?.map(nameOf).join('、') }} ·
            {{
              member.delegation.departments?.map(nameOf).join('、') || '仅本人'
            }}
          </div>
        </div>
      </div>
      <p class="mt-3 text-muted-foreground">
        仅预览配置结果，不代表模块已发布。
      </p>
    </Modal>
  </Page>
</template>
