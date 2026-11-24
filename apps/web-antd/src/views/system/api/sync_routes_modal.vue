<script lang="ts" setup>
import type { TableColumnsType } from 'ant-design-vue';

import type { UnregisteredWalkRoute } from '#/api/system/api';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  Alert,
  Button,
  Input,
  message,
  Select,
  Space,
  Table,
} from 'ant-design-vue';

import { AddApi, ListUnregisteredWalkRoutes } from '#/api/system/api';
import { getServiceRegistryList } from '#/api/system/platform';
import { GetResourceList } from '#/api/system/resource';

defineOptions({ name: 'SyncRoutesModal' });

const emit = defineEmits(['success']);

interface RouteRow extends UnregisteredWalkRoute {
  key: string;
}

const rows = ref<RouteRow[]>([]);
const loading = ref(false);
const saving = ref(false);
const selectedKeys = ref<string[]>([]);
const resourceGroupOptions = ref<{ label: string; value: string }[]>([]);
const serviceNameMap = ref(new Map<string, string>());
const bulkResourceGroup = ref('');
const lastError = ref('');

const [Modal, modalApi] = useVbenModal({
  fullscreenButton: false,
  destroyOnClose: true,
  onCancel() {
    modalApi.close();
  },
  onConfirm: submit,
  onOpenChange(isOpen: boolean) {
    if (isOpen) {
      bulkResourceGroup.value = '';
      void loadRoutes();
    }
  },
  title: '同步路由',
});

const selectedRows = computed(() =>
  rows.value.filter((row) => selectedKeys.value.includes(row.key)),
);

const columns: TableColumnsType = [
  { dataIndex: 'method', title: '方法', width: 90 },
  { dataIndex: 'path', title: '路径', ellipsis: true },
  { dataIndex: 'module', title: '所属模块', width: 150 },
  {
    dataIndex: 'moduleDescription',
    title: '模块描述',
    width: 150,
    ellipsis: true,
  },
  { dataIndex: 'description', title: '描述', ellipsis: true },
  { dataIndex: 'resourcesGroup', title: '资源组', width: 220 },
];

async function loadRoutes() {
  loading.value = true;
  lastError.value = '';
  try {
    const [reply, resources, services] = await Promise.all([
      ListUnregisteredWalkRoutes(),
      GetResourceList({ currentPage: 1, pageSize: 500 }),
      getServiceRegistryList(),
    ]);
    rows.value = reply.items.map((item) => ({
      ...item,
      key: `${item.method}\u0000${item.path}`,
    }));
    selectedKeys.value = rows.value.map((row) => row.key);
    const values = new Set(
      (resources?.items ?? [])
        .filter((item) => item.type === 'api' && item.value)
        .map((item) => item.value),
    );
    resourceGroupOptions.value = [...values]
      .toSorted((a, b) => a.localeCompare(b))
      .map((value) => ({ label: value, value }));
    serviceNameMap.value = new Map(
      (services?.items ?? [])
        .filter((item) => item.serviceCode)
        .map((item) => [
          item.serviceCode as string,
          item.serviceName || item.serviceCode || '',
        ]),
    );
  } catch (error) {
    lastError.value = error instanceof Error ? error.message : String(error);
  } finally {
    loading.value = false;
  }
}

function setRowResourceGroup(row: RouteRow, value: string) {
  row.resourcesGroup = value.trim();
}

function applyBulkResourceGroup() {
  const value = bulkResourceGroup.value.trim();
  if (!value) {
    message.warning('请先输入资源组');
    return;
  }
  for (const row of selectedRows.value) {
    row.resourcesGroup = value;
  }
}

async function submit() {
  const rowsToSubmit = selectedRows.value;
  if (rowsToSubmit.length === 0) {
    message.warning('请选择需要登记的路由');
    return;
  }
  const invalid = rowsToSubmit.filter((row) => !row.resourcesGroup);
  if (invalid.length > 0) {
    message.warning(`还有 ${invalid.length} 条路由未填写资源组`);
    return;
  }
  saving.value = true;
  lastError.value = '';
  let successCount = 0;
  try {
    for (const row of rowsToSubmit) {
      try {
        await AddApi({
          path: row.path,
          method: row.method,
          description: row.description || `${row.method} ${row.path}`,
          module: row.module,
          moduleDescription: row.moduleDescription,
          resourcesGroup: row.resourcesGroup,
        });
        successCount += 1;
      } catch (error) {
        lastError.value = `${row.method} ${row.path}: ${
          error instanceof Error ? error.message : String(error)
        }`;
        break;
      }
    }
  } finally {
    saving.value = false;
  }
  if (successCount > 0) {
    message.success(`已登记 ${successCount} 条路由`);
    emit('success');
  }
  if (successCount === rowsToSubmit.length) {
    modalApi.close();
  } else {
    const error = lastError.value;
    await loadRoutes();
    lastError.value = error;
  }
}
</script>

<template>
  <Modal class="w-[1000px]">
    <div class="flex flex-col gap-3">
      <Alert
        show-icon
        type="info"
        message="以下路由来自各服务 walk-routes 汇总，但尚未登记到 API 目录。请为选中路由补充资源组后提交。"
      />
      <Alert v-if="lastError" show-icon type="error" :message="lastError" />
      <Space wrap>
        <Input
          v-model:value="bulkResourceGroup"
          allow-clear
          placeholder="批量填写资源组"
          style="width: 220px"
        />
        <Button @click="applyBulkResourceGroup">应用到选中</Button>
        <Button :loading="loading" @click="loadRoutes">重新扫描</Button>
        <span class="text-muted-foreground">
          已选 {{ selectedKeys.length }} / 共 {{ rows.length }} 条
        </span>
      </Space>
      <Table
        :columns="columns"
        :data-source="rows"
        :loading="loading"
        :pagination="{ pageSize: 10, showSizeChanger: true }"
        :row-selection="{
          selectedRowKeys: selectedKeys,
          onChange: (keys: (number | string)[]) =>
            (selectedKeys = keys.map((key) => String(key))),
        }"
        :scroll="{ x: 1100 }"
        bordered
        row-key="key"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.dataIndex === 'module'">
            {{ serviceNameMap.get(record.module) || record.module || '-' }}
          </template>
          <template v-if="column.dataIndex === 'resourcesGroup'">
            <Select
              :options="resourceGroupOptions"
              :value="record.resourcesGroup"
              allow-clear
              show-search
              style="width: 100%"
              @change="
                (value: unknown) =>
                  setRowResourceGroup(record as RouteRow, String(value ?? ''))
              "
            />
          </template>
        </template>
      </Table>
    </div>
  </Modal>
</template>
